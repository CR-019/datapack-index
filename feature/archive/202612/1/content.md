---
title: 'Minecraft 中的 CHIP-8 街机：设计与实现'
---

<FeaturedHead
  title="Minecraft 中的 CHIP-8 街机：设计与实现"
  authorName="CAIMEOX"
  resourceLink="https://github.com/CAIMEOX/datapack"
/>

## Abstract

用 Lean 和 Oria 编译器，我们在原版数据包里造了一台双座 CHIP-8 街机，直接解释运行 1977 年的原始 .ch8 卡带。本文将讨论一些我们实现中遇到的复杂工程问题：如何用 NBT 宏与查表在没有位运算的记分板上实现精灵 XOR 与碰撞检测，如何把 2,048 个像素压进 32 个 text_display 并做增量刷新，在 20 TPS 的多人世界里跑出 60 Hz 时钟与双座输入，以及如何借用模组工具链对纯原版数据包做端到端自动化测试与配额分析。

## 一段历史

1977 年，Joseph Weisbecker 在[《BYTE》杂志](https://isaac.lsu.edu/byte/issues/197708_Byte_Magazine_Vol_02-08_Working_with_APL.pdf#page=33)介绍了 RCA 的单板计算机 [COSMAC VIP](https://bitsavers.trailing-edge.com/components/rca/cosmac/COSMAC_VIP_Instruction_Manual_1978.pdf)。那时候连给家用电脑写汇编都很费劲，爱好者对着手册附录，用十六进制小键盘把机器码一字节一字节敲进内存，用录音磁带存档，接上家里的电视机就能当显示器。Weisbecker 干脆在 CDP1802 处理器上写了一层极小的解释器，把画精灵、等按键、计时这些游戏里最常用的操作封装成两字节指令，这就是 CHIP-8。

它留给游戏作者的画布克制到极点：64×32 单色像素、16 个 8 位寄存器（`V0` 到 `VF`）、4 KiB 内存、一个十六键面板，以及一套[用异或（XOR）驱动的图形系统](https://github.com/mattmikolay/chip-8/wiki/CHIP%E2%80%908-Technical-Reference#graphics)。精灵每行 8 位，画到屏幕上时与原有像素逐位异或。把同一个精灵在同一位置再画一遍，它就能干干净净地把自己擦掉；如果绘制过程中有任何亮点被擦灭，CPU 会把 `VF` 置 1，游戏顺手就能拿来做碰撞检测。

复古游戏迷人的地方就在这种克制里。现代引擎里一张贴图动辄几兆字节，而 1970 年代末到 1990 年代的开发者在 3,584 字节的卡带空间里塞进了《Pong》《Space Invaders》《Tetris》和《Dino Run》。David Winter 的《Space Invaders 0.91》全套机器码只有 1,301 字节；后来社区用 Octo 写的《Cave Explorer》为了省空间，甚至会在运行时直接改写自己 RAM 里的指令，再跳过去执行（作者在[实现笔记](https://johnearnest.github.io/Octo/docs/CaveExplorer.html)里讲过这个手法）。只要解释器足够忠实，这些跨越几十年的二进制卡带就能原封不动地活过来。

## Minecraft 中的街机

带着这个想法，我用自己写的 Lean 到 Minecraft 编译器 [Oria](../oria/docs/design.md)，在原版 Minecraft Java 26.3 里造了一台双座 CHIP-8 街机。整套解释器和机柜直接编译成一个标准数据包，服务端和客户端都不需要装 Mod。

![Minecraft 原版客户端中，从一号座看到的 Space Invaders 街机](../examples/Chip8/docs/space-invaders.png)

屏幕里跑着的正是那份 1,301 字节的《Space Invaders 0.91》原版卡带！Minecraft 服务器在这里充当硬件宿主，逐条解释客机指令，而不是预先编译。坐进座位按下空格开火，炮弹怎样飞行、打中哪一排敌人、何时重画画面，全部由卡带的原始机器码决定。旁边的玩家凑过来就能看同一块屏幕，切到《Pong 2》还可以坐上二号座一起对战。内置目录打包了 7 款游戏（Pong、Pong 2、Space Invaders、Tetris、Cave Explorer、Mini Lights Out、Dino Run）和 3 张诊断卡（Corax+、Flags、Keypad），把网上下载的 `.ch8` 卡带放进 `examples/Chip8/roms/` 重新构建也能直接玩（安装和加卡步骤见 [Chip8 的 README](../examples/Chip8/README.md)）。

看上去只是一台小小的像素街机，但真往原版 Minecraft 数据包里塞时，我们就会遇到各种困难：记分板只有 32 位整数的四则运算，没有按位运算；NBT 是树形文档，没有真正的随机访问内存；世界时钟锁在 20 TPS，客机计时器却要跑 60 Hz；单个 tick 还有 65,536 条命令的执行配额上限。要是纯靠手写 `.mcfunction` 去伺候几千行状态机、宏展开和临时记分板，维护很快就会失控。

本文我们将带大家构建一个完整的 CHIP-8 解释器与街机系统，展示开发语言换成 Lean 和 Oria 之后，本来在 `.mcfunction` 中极其繁琐的设计将会如何大幅简化。

## 虚拟机模型与执行循环

我们回顾整个街机必须支持的功能。如果你小时候玩过游戏机，那么应该对游戏卡带不陌生：玩游戏前把卡带对准卡槽，插入后拨动电源开关，游戏机屏幕亮起并出现画面。

在 Minecraft 世界里搭一台街机也是同样的过程：玩家坐在座位上选择卡带，系统将 ROM 装入客机 RAM；每 tick 采集座位输入，由虚拟机解释执行指令并更新 256 字节帧缓冲，最后只把发生变化的屏幕行推送到世界里的文字显示实体。

![CHIP-8 街机整体数据流](chip8-images/architecture.svg)

在落实到 Minecraft 数据结构之前，先明确一台 CHIP-8 虚拟机本身由哪些部件构成。它包含一块 4 KiB 内存（低 512 字节存放内置字库，卡带程序从地址 `0x200` 开始装入）、16 个 8 位通用寄存器 `V0` 到 `VF`（其中 `VF` 兼作算术进位与绘图碰撞标志）、一个 16 位地址寄存器 `I`、指向下一条指令的程序计数器 `PC`、最多 16 层的子程序调用栈、两个以 60 Hz 递减的计时器 `DT`（延时）与 `ST`（蜂鸣），以及 16 个按键状态和一块 64×32 单色帧缓冲。

### 指令编码与主循环

CHIP-8 的每条指令固定占 2 个字节（写成 4 位十六进制数），高字节在前。最高 4 位决定指令族，剩下的 12 位按指令族的不同，分别表示寄存器编号 `x`、`y`，4 位高度 `n`，8 位立即数 `kk`，或者 12 位内存地址 `nnn`：

![CHIP-8 16-bit instruction layout](chip8-images/opcode-layout.svg)

几个最常见的例子刚好就在《Space Invaders 0.91》开头：

- `12 25`（`1nnn`）：无条件跳转到地址 `0x225`
- `60 00`（`6xkk`）：把立即数 `0x00` 写入寄存器 `V0`
- `A3 DD`（`Annn`）：把地址寄存器 `I` 设为 `0x3DD`
- `D0 18`（`Dxyn`）：从 `I` 指向的内存读取 8 行精灵，画在坐标 `(V0, V1)` 处

和绝大多数经典 CPU 一样，解释器围绕着经典的 Fetch → Decode → Execute → Update 循环运转：

![Fetch-Decode-Execute-Update interpreter cycle](chip8-images/fetch-cycle.svg)

卡带装入内存后，复位会把程序计数器 `PC` 放到入口 `0x200`。跟着这个循环走完《Space Invaders 0.91》的前六条指令，就能看到一台 CHIP-8 是怎样动起来的：

| PC | 字节 | Decode 与 Execute | Update 后的 PC |
|---|---|---|---|
| `0x200` | `12 25` | 越过开头藏着的英文标题文本 | 跳到 `0x225` |
| `0x225` | `60 00` | 把 `V0` 设为 `0` | `0x227`（`+2`） |
| `0x227`、`0x229` | `61 00`、`62 08` | 把 `V1` 设为 `0`、`V2` 设为 `8` | `0x22B` |
| `0x22B` | `A3 DD` | 让 `I` 指向 `0x3DD` 处的第一组精灵 | `0x22D` |
| `0x22D` | `D0 18` | 在 `(0, 0)` 画 8 行精灵 | `0x22F` |

明确了机器状态和执行循环之后，再来看如何把这套模型映射到 Minecraft 数据包里。

### NBT 状态表示

在 Minecraft 中持久化这台正在运行的虚拟机，最直接的载体是命令存储（storage）。[VM.lean](https://github.com/caimeox/datapack/blob/a9977f5ecd61559637e710c1173abeab5f564146/Chip8/Chip8/VM.lean#L18) 把上述全部状态放入一个 Lean 结构体 `Chip8.VM.Image`：4,096 项的 `ram`、16 项的 `reg`、256 项的 `frame`、返回栈 `stack`，以及 `pc`、`idx`、`dt`/`st`、按键缓冲和每张卡的兼容选项。

给这个结构体加上 `deriving Nbt.Repr` 后，Oria 自动生成 NBT 编解码和带类型的字段路径，再用 `Nbt.Global.init "state" (.key "cpu") {}` 把它绑定到 `chip8:state` 下的 `cpu` 字段。手写数据包时最容易写错的嵌套 NBT 路径字符串，在这里变成了受 Lean 类型检查的字段访问；同时虚拟机状态在游戏里保持完全透明，管理员在聊天栏敲一句 `/data get storage chip8:state cpu.pc`，就能直接看到下一条要执行的客机地址，排查卡带故障时读 `cpu.fault` 和 `cpu.ram` 就能拿到现场。至于当前卡带号、蜂鸣器间隔这类只存单个整数且高频读写的状态，则用 `Score.scalar` 放在记分板上。

### 运行期取指与命令宏

既然内置卡带在构建期就已经可见，一个自然的念头是在编译期把 ROM 按每两字节切好，预解码成指令数组甚至直接翻译成函数，省掉运行时的 Fetch 和 Decode，岂不妙哉？但当我开始尝试使用这个思路，便很快就撞上了两堵墙。

第一堵墙就是前文启动表里的第一条指令 `12 25`。《Space Invaders 0.91》把英文标题藏在了程序开头，跳过标题后的目标 `0x225` 是个奇数地址。如果按偶地址把整张 ROM 预切分成 2 字节指令，跳过去之后后面所有指令全都会错位一字节。第二堵墙是自修改代码。卡带占用的 `0x200` 到 `0xFFF` 在运行时是可写 RAM，前面提到的《Cave Explorer》就会在运行期改写一条设置 `I` 的指令，再用新地址去取字形。这不像是现代的 CPU 指令集，可能指令区有写禁止的屏障，在计算资源紧缺的上世纪，程序员更多在产生各种鬼点子让系统更具表现力。

所以这台 VM 老老实实保留了运行时取指，每条指令在 Fetch 和 Decode 阶段按当前 `pc` 从 `cpu.ram` 读两个字节，再拆出指令族和操作数（[VM.lean](https://github.com/caimeox/datapack/blob/a9977f5ecd61559637e710c1173abeab5f564146/Chip8/Chip8/VM.lean#L376)）：

```lean
let hi ← cpu.ram[pc]
let lo ← cpu.ram[pc + 1]
let kind ← hi / 16
let x ← hi % 16
let address := x * 256 + lo
```

写起来像普通数组下标，编译到 Minecraft 26.3 数据包时 Oria 会帮你完成很多事情。原版 `/data get` 的路径下标必须是字面量，运行时下标只能靠函数宏展开。Oria 会自动把 `cpu.ram[pc]` 降级成对下面这条宏函数的调用，再由调用方把命令的 `success` 和 `result` 收到记分板里，从而区分「读取越界」和「合法读 0」：

```mcfunction
$return run data get storage chip8:state "cpu"."ram"[$(p0)] 1
```

Oria 负责生成宏文件和搬运参数，无需自己手写，给我们带来了很大的便利性。但物理开销仍不可忽略，在必要的时候我们应该进行对应的性能分析。

### `data modify` 的同值失败语义

接着看前文启动表里的第二条指令：`0x225` 处的 `60 00`。

复位刚刚把所有寄存器清零，`60 00` 又往 `V0` 里写了 `0`。在原版 Minecraft 里，如果 `data modify` 写入的新值与原值完全相同，命令会返回失败（`success = 0`）。手写数据包很容易在这里踩出莫名其妙的静默 Bug；而在 Oria 的效果系统里，可能失败的 NBT 写入会被类型明确标出来，默认作为异常分支处理，如果不显式处置，CPU 跑到第二条指令就会因为「把 0 写成 0」而中断。

因此 VM 把对已知合法字段的写入统一包成 `(Nbt.set cpu field (.i32 value)).ignore`（[VM.lean](https://github.com/caimeox/datapack/blob/a9977f5ecd61559637e710c1173abeab5f564146/Chip8/Chip8/VM.lean#L56)）。既然在底层放行了同值写入，越界和非法状态就由 VM 自己先检查清楚：取指前确认 `0 ≤ PC ≤ 4094`，`Fx33`、`Fx55`/`Fx65` 和绘图前检查操作数范围，调用与返回检查 16 层栈边界。一旦越界或遇到不支持的指令（例如历史上的 `0nnn` 本机例程或 SUPER-CHIP 高清扩展），VM 就往 `cpu.fault` 写一个非零错误码并冻结 `PC`，机柜随即将游戏暂停并提醒玩家。

### 历史方言与 `VF` 别名

熟悉 **Lisp** 语言的读者都知道，世上并不存在唯一的「标准 Lisp」。从早期的 McCarthy 论文出发，这个家族演化出了 Common Lisp、Scheme、Clojure、Emacs Lisp 等众多方言。它们共享同样的 S-表达式与核心原语，但在变量作用域（词法还是动态）、`nil` 与布尔值的语义、乃至宏系统上各有取舍——你很难指望一个死守单一规则的解释器，不加区分地直接跑通所有方言的代码。

CHIP-8 在 1990 年代被移植到 HP 48 计算器后，也衍生出了 CHIP-48 和 SUPER-CHIP 等方言，几条常用指令在不同实现上分了家。如果按死一套规则，总有几张经典卡带跑不起来，所以[卡带装载器](https://github.com/caimeox/datapack/blob/a9977f5ecd61559637e710c1173abeab5f564146/Chip8/Chip8/Cartridges.lean#L88)会在构建期把低内存字体与每张卡的 ROM 字节拼成 4,096 字节的完整镜像（同时按文件名哈希为本地 `.ch8` 卡带分配稳定的菜单编号），选卡时再把对应配置写进 CPU，这算是我们为了兼容性打的补丁：

| 配置 | 移位指令取数 | `Fx55 / Fx65` 后 `I` 的变化 | `Bnnn` 跳转基址 | 代表卡带 |
|---|---|---|---|---|
| `chip8` | `Vy` | `I + x + 1` | `nnn + V0` | Dino Run、Pong |
| `chip48` | `Vx` | `I + x` | `nnn + Vx` | Tetris |
| `schip` | `Vx` | 保持不变 | `nnn + Vx` | Space Invaders |

Dino Run 还额外打开了 `logicReset`（逻辑运算后把 `VF` 清零）和 `vblank`（每个 60 Hz 子帧最多画一次精灵）。除此之外还有个容易写错的细节：`VF` 既是标志位，也是第 16 个通用寄存器，游戏可以拿它当算术输入甚至目标。比如 `81F4` 在 `V1 = 250`、`VF = 10` 时应算出 `V1 = 4`、`VF = 1`；若目标寄存器恰好也是 `VF`，最后留下的必须是标志位。[算术单元](https://github.com/caimeox/datapack/blob/a9977f5ecd61559637e710c1173abeab5f564146/Chip8/Chip8/VM.lean#L187)先读完两个操作数，写回截断结果后再写 `VF`，正好能通过 Timendus 的 [Flags 测试卡](https://github.com/Timendus/chip8-test-suite/blob/v4.2/README.md#flags-test)。处理这些变体确实稍显繁琐，但并不困难，

## 精灵绘制与位运算模拟

CHIP-8 的指令集里，最核心也最费算力的是绘图指令 `Dxyn`。在准备这节的图表时，我真的费了不少心思。

### 精灵表示与 `Dxyn` 语义

在 CHIP-8 里，一只精灵（sprite）就是 RAM 中从地址 `I` 开始连续存放的 `n` 个字节（`n` 取 1 到 15）。每个字节的 8 个比特对应水平一行的 8 个像素，最高位在最左边，`1` 表示翻转该像素，`0` 表示不动。拿[内置字库](../examples/Chip8/assets/font.hex)里数字 `0` 的 5 个字节 `F0 90 90 90 F0` 为例，把比特排开就是一幅 8×5 的点阵图：

![Sprite memory bytes mapped to an 8x5 bitmap](chip8-images/sprite-memory.svg)

执行 `Dxyn` 时，CPU 从 `Vx` 和 `Vy` 读出起点坐标，先按屏幕尺寸 64×32 取模回绕，再从 `I` 往下连续画 `n` 行（超出右边缘或下边缘的部分直接裁掉）。需要注意这里的画操作其实是逐比特异或 (XOR)，而不是直接覆盖。为了节省空间，帧缓冲 `frame` 按行把每 8 个像素压成一个字节，整块屏幕占 256 字节（每行 8 字节）。于是画一行精灵时，VM 必须处理两件事。

第一件事是跨字节切分。精灵的横坐标 `x` 未必正好是 8 的倍数。如果从 `x = 6` 开始画一行 `0xF0`（`1111 0000`），这 8 位像素就会横跨相邻的两个屏幕字节：高 2 位落在 `byte col` 的最右端（`0x03`），剩下的低 6 位溢到 `byte col + 1` 的最左端（`0xC0`）：

![Cross-byte sprite alignment at x = 6](chip8-images/sprite-split.svg)

第二件事是逐位异或与碰撞检测。把切出来的精灵掩码 `bits` 与屏幕原有的字节 `old` 逐位异或，得到新字节 `next`。只要有任意一位原本是 `1`、又遇上了精灵里的 `1`（如下面 `0xA0` 与 `0xC0` 的第 7 位），这个亮点就会被翻成 `0` 擦灭，同时 CPU 必须把 `VF` 置 1 报告碰撞：

![Bitwise XOR and carry-based collision detection](chip8-images/sprite-xor.svg)

### 查表、恒等式与碰撞判定

看清 `Dxyn` 的步骤后，尴尬的地方来了：Minecraft 记分板只有 32 位整数的加减乘除和取模，没有原生的移位指令，也没有按位 XOR、AND、OR。偏偏除了 `Dxyn`，逻辑指令 `8xy1`/`2`/`3` 和随机数掩码 `Cxkk` 全靠位运算。

先解跨字节切分，读者不难注意到其实这里要求我们设计移位指令。右移 $n$ 位等价于除以 $2^{n}$，左移 $8 - n$ 位再截断低 8 位等价于乘以 $2^{8 - n}$ 后对 256 取模。以上面 `x = 6` 画 `0xF0`（240）为例：`240 >> 6 = 240 / 2^6 = 3`（`0x03`），`240 << 2 = (240 * 2^2) % 256 = 192`（`0xC0`）。但记分板同样没有乘方运算，而偏移量 `n = x % 8` 在运行期才能确定，现场连乘或写 8 路分支都很啰嗦。因此 [VM.draw](https://github.com/caimeox/datapack/blob/a9977f5ecd61559637e710c1173abeab5f564146/Chip8/Chip8/VM.lean#L165) 预先存了一张只有 9 项的二次幂表 `scales`（$2^0$ 到 $2^8$），在绘图循环开始前一次查出除数和乘数，每行只需做常规的整数乘除和取模，就能把精灵拆成 `left` 和 `right` 两半。

下一个问题是按位异或。遇到这种难以直接实现的函数，最直接的思路就是查表。我们可以做一张完整的字节异或表，但 256×256 需要 65,536 项，光存进 NBT 就不小了。所以我们换成半字节（4 位）查表，整张 `nibbles` 表只需要 256 项。因为 Oria 寄生在 Lean 里，构建期计算和游戏运行时逻辑就在同一个文件里：直接在 `Image` 定义中写一句 `(Array.range 256).map fun i => Int32.ofNat ((i / 16) ^^^ (i % 16))`（[VM.lean](https://github.com/caimeox/datapack/blob/a9977f5ecd61559637e710c1173abeab5f564146/Chip8/Chip8/VM.lean#L46)），编译器就会在构建期把整张表算好并嵌入初始 NBT，不用另外维护外部 Python 代码生成脚本。运行时算两个字节的异或，把各自拆成高四位和低四位，查两次同一张表再拼回去：

```lean
private def xorByte (a b : Val Int32) := show Prog _ Int32 from do
  let ah ← a / 16
  let bh ← b / 16
  let al ← a % 16
  let bl ← b % 16
  let high ← cpu.nibbles[ah * 16 + bh]
  let low ← cpu.nibbles[al * 16 + bl]
  return high * 16 + low
```

拿到 `u = a XOR b` 之后，AND 和 OR 一张额外查表都不需要。在二进制加法里，每一位的和恰好等于不带进位的异或加上两倍的进位，也就是 $a + b = (a \oplus b) + 2(a \land b)$。把式子移项，就能用整数加减除直接算出按位与和按位或：

$$
a \land b = \frac{a + b - u}{2}, \qquad a \lor b = \frac{a + b + u}{2}
$$

碰撞检测用上了同一条性质。回头看上面那个碰撞例子：`old = 160`，`bits = 192`，`next = 96`，此时 `old + bits = 352 ≠ 96`。只要两个数在任意一位上同时为 1，二进制加法就会产生进位，它们的和一定严格大于异或值；反过来，如果没有任何重叠像素（比如 `old = 0x20`、`bits = 0xC0`），`32 + 192 = 224` 恰好等于 `next`。因此 [drawByte](https://github.com/caimeox/datapack/blob/a9977f5ecd61559637e710c1173abeab5f564146/Chip8/Chip8/VM.lean#L148) 不需要再做一次 AND，一条整数比较 `if old + bits != next then putReg 15 1` 就能把碰撞检测做完。

把切分、异或、碰撞和脏行标记合在一起，就是 [VM.draw](https://github.com/caimeox/datapack/blob/a9977f5ecd61559637e710c1173abeab5f564146/Chip8/Chip8/VM.lean#L164) 里的核心绘图循环：

```lean
let sprite ← cpu.ram[base + line]
if sprite != 0 then
  let left ← sprite / divisor
  let right ← (sprite * multiplier) % 256
  let cell := row * 8 + column
  if left != 0 then drawByte cell left
  if right != 0 && column < 7 then drawByte (cell + 1) right
  if left != 0 || (right != 0 && column < 7) then markDirty row
```

在 Oria 里，这段带局部递归 `let rec drawRows` 和多层条件判断的循环跟普通函数式代码没什么两样，寄存器分配、临时变量生命周期和跨函数跳转全交给编译器处理。比如前面 Space Invaders 在 `0x22D` 执行 `D0 18` 时，从 `0x3DD` 读出的 8 个字节是 `00 00 7F 00 3F 00 7F 00`，5 个零字节直接跳过，真正落到帧缓冲上的只有第 2、4、6 行。

## 显示渲染与增量刷新

64×32 一共有 2,048 个像素。如果在 Minecraft 世界里放 2,048 个方块或显示实体，每帧光遍历实体、修改方块状态或同步 NBT 数据就会把服务端和客户端一起拖死。

我们的做法是按行打包：整块屏幕 (64x32) 只有 32 个固定朝向的 `text_display` 实体，每个实体管一行 64 像素。如果每行要逐像素拼 64 个文本片段，运行期依然太慢，所以 [View.lean](https://github.com/caimeox/datapack/blob/a9977f5ecd61559637e710c1173abeab5f564146/Chip8/Chip8/View.lean#L57) 再一次借了 Lean 编译期计算的便利，把「字节到像素文本」的映射提前展开好：

```lean
private def palette (colors : Cartridges.Palette) : Array Span := (Array.range 256).map fun byte =>
  {extra := (Array.range 8).map fun bit =>
    {text := "█", color := if byte.testBit (7 - bit) then colors.foreground else colors.background}}
```

构建期用 `Array.range 256` 为 `0..255` 的每个字节预生成一段 8 字符的 JSON 文本，8 个位置都用原版 `minecraft:uniform` 字体的实心块 `█`，按位填入前景色或背景色。运行时渲染一整行，只要按该行的 8 个帧缓冲字节从 `palette` 表里复制 8 段预制文本，再用一次 `Nbt.store` 整体写给对应 `text_display` 的 `text` 字段。

召唤 32 个行实体也是在 Lean 里通过 `spawnRows 32` 编译期展开，相邻两行相距 `0.05` 格，横纵缩放分别设为 `0.4` 和 `0.2`，以此补偿 `uniform` 字体里 `█` 字形的宽高比，玩家用原版客户端的内置字体就能看到方正的像素，不需要资源包（[spawnRow](https://github.com/caimeox/datapack/blob/a9977f5ecd61559637e710c1173abeab5f564146/Chip8/Chip8/View.lean#L177)）。

为了把实体写回压到最少，渲染管线在 VM 和 `text_display` 之间加了两道过滤（[View.lean](https://github.com/caimeox/datapack/blob/a9977f5ecd61559637e710c1173abeab5f564146/Chip8/Chip8/View.lean#L256)），我们可以使用一些增量计算的技巧，例如说脏标记：

![两级脏行过滤、256 项预制调色表与 32 行文字显示实体渲染管线](chip8-images/render-pipeline.svg)

第一道是脏行计数 `dirtyCount`：只有 `VM.draw` 真的改了帧缓冲，或者清屏、换色时，才会标记对应行并增加计数；这一 tick 没有任何绘图发生时，`View.flush` 看到 `dirtyCount == 0` 直接返回，连实体选择器都不跑。第二道是已显示镜像 `shown`：CHIP-8 游戏常常在同一 tick 的三个子帧里先把精灵擦掉、移动一格再画回去，有时整行最终的 8 个字节跟上一 tick 完全一致，`publish` 会把 `frame` 和 `shown` 逐字节对比，确实不同才拼装文本并更新实体。

还有一个细节是切换游戏配色。虽然 CHIP-8 只有 2 种可用颜色，但不同的游戏也有不同的配色选择：Cave Explorer 和 Mini Lights Out 用赭底琥珀色，Dino Run 用薄荷底深绿色，默认则是黑底磷光绿。哪怕新旧两张卡此刻的 `frame` 全是 `0`，屏幕背景色也已经变了，如果只靠比对 `frame` 和 `shown`，空白屏就不会重画。

前面在 VM 里必须用 `.ignore` 屏蔽掉的 `data modify` 同值失败特性，到这里反过来帮了大忙。[updatePalette](https://github.com/caimeox/datapack/blob/a9977f5ecd61559637e710c1173abeab5f564146/Chip8/Chip8/View.lean#L78) 直接把新调色表写进 `screen.palette` 并读取 `.isSuccess`：只有调色表真的发生变化，写入才会返回成功，紧接着触发 `invalidateRows`，把 256 个 `shown` 全部填成 `-1` 并标脏全部 32 行，强制下一帧用新背景色重绘整屏。

## 时钟调度、输入与多人同步

把解释器和显示器拼好之后，真正做成一台多人服务器里随时能玩的街机，还得解决时钟、输入和玩家掉线这三件事。

### 虚拟子帧与绘图预算

正常的 Minecraft 服务器运行在 20 TPS，一个 tick 约 50 毫秒。为了让 `DT` （延时） 和 `ST` （蜂鸣，Sound Timer：早期虚拟游戏机用来发出单一固定音调蜂鸣声 Beep! 的简单声音输出机制） 维持每秒 60 次的递减节奏，[VM.runTick](https://github.com/caimeox/datapack/blob/a9977f5ecd61559637e710c1173abeab5f564146/Chip8/Chip8/VM.lean#L463) 把每个活动 tick 拆成三个虚拟子帧：每个子帧先让非零的计时器减 1，再执行最多 16 条 CHIP-8 指令（整 tick 上限 48 条）。遇上 `Fx0A` 等待按键时，CPU 停止取指，但子帧里的计时器照常递减；暂停机柜或周围 8 格内没有玩家时，整个 VM 停止推进。

![Partitioning one 20 Hz host tick into three 60 Hz subframes](chip8-images/subframe-schedule.svg)

光限制指令条数还不够。连续执行四条 15 行的 `Dxyn` 虽然只算 4 条指令，消耗的MC 命令配额却远高于几十条算术指令。因此 `runTick` 另外设了一道每 tick 48 个精灵行的预算：如果前三次绘图已经花掉 45 行，第四次需要 15 行，[startDraw]([../examples/Chip8/Chip8/VM.lean#L342](https://github.com/caimeox/datapack/blob/a9977f5ecd61559637e710c1173abeab5f564146/Chip8/Chip8/VM.lean#L342)) 会直接返回，把 `PC` 停在这条绘图指令上，等下一 tick 预算刷新后再完整画完，既不会触发 65,536 的配额截断，也不会画出一半残缺的精灵。

![Per-tick 48 sprite-row draw budget and clean PC deferral](chip8-images/draw-budget.svg)

至于蜂鸣器，只要三个子帧里有任何一刻 `ST > 0` 就会拉高 `cpu.sound`，机柜再以最多每 3 tick 一次的频率播放 `block.note_block.bit` 音效，避免持续鸣响时音频叠爆。

### 双座输入与菜单

机柜外壳用 `block_display` 拼成，屏幕前的 `interaction` 实体接收右键。玩家右键触发一个进度条件，机柜在 tick 中撤销进度并弹出菜单。这里用到了 Oria 的非函数资源构建能力（`Datapack.json`）配合 OriaJson：玩家输入谓词、进度条件和 `multi_action` 内联对话框都在 Lean 里用带类型的数据结构生成，和按钮对应的 `trigger chip.action set N` 动作编号共享同一套常量定义，改卡带目录时菜单不会和命令逻辑脱节。菜单提示使用原版 `keybind` 文本，改过键位的玩家看到的是自己的按键名。

两张座位是屏幕南侧 2.6 格处的隐形盔甲架。玩家坐上后视角朝向屏幕，移动键依然可以被原版玩家输入谓词读取。每 tick 开始时，[Cabinet.lean](https://github.com/caimeox/datapack/blob/a9977f5ecd61559637e710c1173abeab5f564146/Chip8/Chip8/Cabinet.lean#L248) 清空 `cpu.keys`，再通过 `Execute.forEach` 从两张座位切到 `.on .passengers`，调用 [Input.lean](https://github.com/caimeox/datapack/blob/a9977f5ecd61559637e710c1173abeab5f564146/Chip8/Chip8/Input.lean#L108) 把两位乘客按住的动作合并进同一张 16 键表：

```lean
private def bind (predicate : ResourceId) (key : Val Int32) : Prog inputGrade Unit := do
  Execute.forEach [.when (.predicate (.named predicate))] do
    (Nbt.set VM.cpu (VM.Image.Nbt.keys.at (key)) (.i32 1)).ignore
```

在《Pong 2》里，一号座的前后移动写客机键 `1`/`4`，二号座写 `C`/`D`，两人同时按住不会互相覆盖；在《Space Invaders》里，左右移动和跳跃分别映射到 `4`、`6`、`5`，因此可以边横向躲子弹边按空格连发。像《Mini Lights Out》和 Keypad 这种需要全部 16 个十六进制键的卡带，则切到对话框里的 4×4 面板，支持跨 tick 按住和单独释放。

CHIP-8 的按键检测分两种：`Ex9E` 和 `ExA1` 只看此刻键是否按住，`Fx0A` 却要求等待一次「按下并松开」，而且等待开始前就已经一直按着的键不能算数。[sampleKeys](https://github.com/caimeox/datapack/blob/a9977f5ecd61559637e710c1173abeab5f564146/Chip8/Chip8/VM.lean#L107) 实现一个简单的信号捕捉，它会保存上一 tick 的 `previousKeys`，专门捕捉从 `0` 变 `1` 的上升沿；一旦捉到第一个新按下的键并记进 `waitKey`，后面就算玩家又按住别的键，也只等这一个键松开才把键值写入目标寄存器并推进 `PC`（参考 Timendus 的 [Keypad 验收规则](https://github.com/Timendus/chip8-test-suite/blob/v4.2/README.md#keypad-test)）。

### 断线重连与旧载具清理

做到多人联机时，冒出来一个很 Mojang 的 Minecraft 特性：当一名玩家单独骑乘某个载具（这里是作为座位的盔甲架）退出服务器时，Minecraft 会把这只盔甲架连同玩家存档一起收走。

想象一下这个场景：二号座玩家掉线了，机柜检测到座位缺失，补招了一只新的二号座盔甲架，另一名玩家坐了上去。过了一会儿，刚才掉线的玩家重新登录，原版服务端会把存档里那只旧盔甲架原封不动地吐回世界里。此时屏幕前就会重叠着两只都带 `chip8.seat2` 标签的盔甲架，输入采样全乱套。

解法再一次借了 `data modify` 的同值失败机制。[View.lean](https://github.com/caimeox/datapack/blob/a9977f5ecd61559637e710c1173abeab5f564146/Chip8/Chip8/View.lean#L139) 每次生成座位都会把当前合法盔甲架的 `UUID` 存进 `chip8:ui`。每 tick 采样之前，`discardIfStale` 先把合法 UUID 拷进临时槽 `seatUuidProbe`，再用当前实体的 `UUID` 覆写它：

```lean
(Data.modify seatStorage (.key "seatUuidProbe") .set (.from seatStorage (some uuid))).ignore
let outdated ← (Data.modify seatStorage (.key "seatUuidProbe") .set
  (.from (.entity .self) (some (.key "UUID")))).isSuccess
if outdated then ejectStale
```

如果两个 UUID 相同，第二次写入返回失败，`outdated` 为假；只要不一致，写入成功，`outdated` 为真，直接把旧载具上的乘客请下来并清掉旧盔甲架。这个检查同时跑在锚点周围的座位和所有在线玩家的当前载具上，所以哪怕机柜在玩家离线期间被拆走或搬去了另一个维度，重连时也不会留下幽灵座位。至于 `/reload` 或世界实体意外损坏，客机 RAM、PC 和帧缓冲都留在 storage 里，重载后机柜自动暂停并清掉座位归属，管理员在原位置附近执行 `/function chip8:repair` 就能按存档里的锚点坐标把外壳和 32 行屏幕重新搭起来。

## 验证与配额分析

写一个能点亮屏幕的玩具模拟器很容易，但要确认所有指令、标志位别名、输入边沿和多人边界都正常工作，单纯试玩远远不够，而且搞不好 Oria 会有什么误编译 bug （幸运的是，并没有）。但总之我们为项目建了三层原版自动化测试。

### Mod 的思路

这里有个工程上很划算的取舍：datapack 保持纯原版，并不意味着开发和验收也只能靠手动进游戏敲命令。正式发布的 `Chip8.game.zip` 不依赖任何客户端或服务端 Mod，但开发期完全可以拿 Fabric Loom、服务端 GameTest 驱动这些模组生态工具当测试台：它们只负责自动建档、挂入数据包、模拟按键、读取 `chip8:state` 存储和自动截图，游戏逻辑、输入采样和渲染本身仍然百分之百跑在原版数据包里。

这是我们高效开发 datapack 的关键：比起在游戏里手动按几百次按钮、靠眼睛盯屏幕找错位，把测试外壳交给 Java 和 Fabric 工具链完全合理。「同时按住移动和开火」和「一号座与二号座各自独立输入」以及「`text_display` 缩放后的实际像素宽高比」这类端到端问题都能放进自动化测试里一次跑完，改完编译器或视图代码后回归成本低得多。

在指令级，因为整个数据包由模块化的 `Datapack.Builder` 拼装出来，[测试包](https://github.com/caimeox/datapack/blob/a9977f5ecd61559637e710c1173abeab5f564146/Chip8/Chip8Tests/Pack.lean)可以直接复用同一份 `VM` 代码，只额外注册 `load`、`step`、`clock`、`sample` 四个诊断入口，让 [VmAcceptance.java](https://github.com/CAIMEOX/datapack/blob/main/Chip8/integration/Acceptance.java) 逐条推进客机。六张卡带的固定回放一共执行 27,887 条客机指令，在 67 个检查点上与独立的 Octo 解释器比对 PC、I、16 个寄存器、返回栈、两个计时器、帧缓冲摘要和 `0x200..0xFFF` 的 RAM 摘要。Corax+（第 307 条）和 Flags（第 956 条）还要逐像素核对最终画面。

在服务端集成层，[CabinetAcceptance.java](https://github.com/CAIMEOX/datapack/blob/main/Chip8/integration/CabinetAcceptance.java) 直接把正式发布的 ZIP 装进原版 26.3 服务端，模拟真实玩家输入包，再从 32 个 `text_display` 实体里把 2,048 个像素的颜色和字符全读出来逐点校验，覆盖双座输入、离线重连清旧座、空白屏换色重画，以及 Cave Explorer 移动、Mini Lights Out 计步和 Dino Run 起跳。最后一层用 Fabric Loom 启动真实客户端，从两个座位截图直接测量像素宽高比，验证边移动边开火和松开单键的行为。

这套测试顺带检验了 Oria 编译器本身。同一份 Lean 源码可以不改一行代码，分别用默认 128 寄存器和极端 6 寄存器（普通中间值全部溢出到 NBT 栈槽）编译，跑完同一套原版 26.3 回放后的配额数据如下（服务器单 tick 上限 65,536）：

| Minecraft 26.3 工作负载 | Oria 128 寄存器 | Oria 6 寄存器（溢出到栈） |
|---|---:|---:|
| 生成的 `.mcfunction` 命令行数 | 2,390 | 3,696 |
| 机柜验收测到的最高单 tick 命令配额 | 17,683 | 42,020 |
| 活动机柜，恰有一行像素变化 | 3,961 | 9,018 |
| 活动机柜，像素保持不变 | 3,105 | 7,093 |
| 暂停，玩家仍在机柜旁 | 313 | 643 |

这个配额在游戏中一般不会遇到什么延迟，并且不同游戏卡带都能正常工作。

## 写在最后

早些时候有朋友聊起，如今 Minecraft 数据包的性能大概已经超过了旧时代的街机。当时只是一句闲谈，现在我们算是有了一个直接的「证明」。甚至不需要把游戏重写成数据包，而是我们真的在 mcfunction 上构建了一套解释器，1977 年的原始卡带最终能够在 20 TPS 的原版服务器里按字节跑起来。

如果你想亲自在游戏里坐下来打一局《Space Invaders》，或者把自己的 `.ch8` 卡带塞进去试试，构建和安装步骤都在 [Chip8/README.md](https://github.com/CAIMEOX/datapack/blob/main/Chip8/README.md) 里。
