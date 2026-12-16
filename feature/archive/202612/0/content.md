---
title: '“青春猪头数据包不会梦到自己的元数据”——读取存档内数据包名称和描述的方法'
---

<FeatureHead
  title="“青春猪头数据包不会梦到自己的元数据”——读取存档内数据包名称和描述的方法"
  authorName="徐木弦"
  :extraAuthors="['皮革剑', '卡纸']"
  abstractText="使用数据包设计 Meta 类游戏玩法时，首先面临的是用数据包获取自身元数据的问题。本文提出一种纯原版方案：通过 `datapack list enabled` 命令与命令方块的 `LastOutput` 捕获命令输出，用链命令方块回调化解同一游戏刻内命令执行晚于 `#load`、`#tick` 的异步时序问题；再解析出按实际加载顺序排列的数据包名称与描述，写入 `storage`，供后续逻辑使用。该方法已在 METADATA 项目中实现，使数据包可在游戏内读取并调整数据包的加载顺序。"
  resourceLink="https://www.bilibili.com/video/BV13suAzKE3F"
  cover="./image/METADATA.png"
/>

## 摘要

使用数据包设计 Meta 类游戏玩法时，首先面临的是用数据包获取自身元数据的问题。本文提出一种纯原版方案：通过 `datapack list enabled` 命令与命令方块的 `LastOutput` 捕获命令输出，用链命令方块回调化解同一游戏刻内命令执行晚于 `#load`、`#tick` 的异步时序问题；再解析出按实际加载顺序排列的数据包名称与描述，写入 `storage`，供后续逻辑使用。该方法已在 METADATA 项目中实现，使数据包可在游戏内读取并调整数据包的加载顺序。

## 1. 引言

在设计数据包的时候，创作者通常更关注游戏内的玩法机制与视听表现，却很少考虑到作为程序模块的数据包本身。长期以来，数据包只能将目光投向世界内部，对自身的元数据处于一种“盲视”状态。而当一个数据包开始能够感知“我是谁”、“我的同伴有哪些”以及“我们正处于怎样的加载状态”时，它便完成了一次从“执行者”到“观察者”、甚至是“管理者”的视角跃迁。

对于一个数据包而言，有两项元信息比较重要：数据包名称和描述。数据包名称，即数据包文件夹（或压缩文件）的名称；描述存储于 `pack.mcmeta` 的字段 <obj t = 'pack'/> → <str /><obj /><list t = 'description'/>。存档文件夹内的 `level.dat` 有一个字段 <obj t = 'Datapacks'/>，其中 <list t = 'Disabled'/> 存储了未启用的数据包，<list t = 'Enabled'/> 则是有顺序的已启用的数据包。不过，数据包并没有直接访问 `level.dat` 的能力，而且 <obj t = 'Datapacks'/> 也不存储任何描述信息。

出于对 Meta 类游戏的设计需求，笔者推进了一个名叫“METADATA”的数据包项目，旨在游戏中制作一个数据包管理页面，通过调整存档内的数据包实现一定的玩法。该项目解决了按实际加载顺序读取数据包及其名称、描述的问题，本文将重点介绍该项目所使用的方法。

![METADATA](./image/METADATA.png)
**图 1：METADATA**

## 2. 思路流程

事实上，Minecraft 本身就提供了管理数据包的命令 <cmd c = 'datapack'/>，它能够读取、启用、禁用数据包，还能修改数据包的加载顺序。仅考虑读取，使用的命令显然是

```mcfunction
datapack list [available|enabled]
```

它会返回诸如此类的信息：

```
已启用2个数据包：[vanilla（内置）], [file/METADATA（世界）]
共有1个数据包可用：[file/未启用的数据包（世界）]
```

如果将光标移动至列出的数据包，游戏还能以悬停事件显示该数据包的描述。因此 <cmd c = 'datapack list'/> 能完美满足本项目的需求，下文将以已启用的数据包为例说明整套思路。

### 2.1 处理命令方块

一般获取命令返回内容的方法是将命令放在命令方块内执行，然后读取 <str /><obj /><list t = 'LastOutput'/> 的内容。METADATA 创建了一个技术性维度 <ns t = 'metadata:technical'/>，在 $(0,0,0)$ 处放置了一个常驻的保持开启的循环型命令方块。现在执行以下流程：

1. 在命令方块内写入命令
1. 读取上一个输出
1. 复位命令方块

以一般的心智模型推导得到可能的写法为：

```mcfunction
data modify block 0 0 0 Command set value "datapack list enabled"
data modify storage metadata:io cache.last_output set from block 0 0 0 LastOutput
data modify block 0 0 0 Command set value ""
```

然而，这套写法实际执行下来，目标命令存储很大可能无法得到上一个输出的数据。这是因为 **在游戏刻时序表上命令方块执行命令这一流程总是位于** <ns t = '#load'/>**和**<ns t = '#tick'/> **调用函数及其下游函数这一流程之后**。当函数执行到 <cmd c = 'data modify storage metadata:io'/> 时，命令确实已经被写入命令方块，但是同一游戏刻内命令方块还未执行命令，所以 <cmd c = 'data'/> 无法读取到任何信息。这是一个典型的异步问题，可行的解决办法如下：

1. 命令写入命令方块后，等候 1 gt 再执行后续命令。
1. 在原本的命令方块后添加一个连锁型命令方块，其中执行回调函数，在回调函数里读取上一个输出、复位。

方法 1 对任何情况都适用，但它涉及到跨刻。

![游戏刻流程](./image/游戏刻流程.png)
**图 2：游戏刻流程**

方法 2 巧妙的地方在于，它构造的回调函数让后续的程序都作为“命令方块执行命令”的下游，整套流程可以在同一个游戏刻内完成。不过，这个方法生效的前提是：**写入命令的操作在命令方块执行命令之前完成。游戏在刻内按维度依次遍历：每个维度内先执行命令方块中的命令，再触发依赖该维度的进度触发器、令魔咒效果生效；待全部维度遍历完毕，才处理不依赖维度的进度触发器与魔咒效果。因此，除命令方块恰好位于更晚遍历的维度这一特例外，由这些触发器、效果及其下游发起的写入操作都晚于命令方块执行命令，方法 2 并不适用。**

METADATA 采用的是方法 2，因为在命令方块内写入命令这个操作被 <ns t = '#load'/> 调用了。如此设计的原因将在第 4 节说明。

### 2.2 处理输出

<str /><obj /><list t = 'LastOutput'/> 是一段文本组件，其中的内容大致如下所示：

<div class="nbttree">

<node type="compound" name=""/>根标签。
- <node type="list" name="extra"/>内容如下
  - <node type="compound" name=""/>内容如下
    - <node type="list" name="with"/>内容如下
      - <node type="int" name=""/>`2`
      - <node type="compound" name=""/>内容如下
        - <node type="list" name="extra"/>内容如下
          <details><summary>vanilla数据包</summary>

          - <node type="compound" name=""/>内容如下
            - <node type="list" name="with"/>内容如下
              - <node type="compound" name=""/>内容如下
                - <node type="list" name="with"/>内容如下
                  - <node type="string" name=""/>`"vanilla"`
                  - <node type="compound" name=""/>内容如下
                    - <node type="string" name="translate"/>`"pack.source.builtin"`
                - <node type="string" name="color"/>`"gray"`
                - <node type="string" name="translate"/>`"pack.nameAndSource"`
            - <node type="string" name="color"/>`"green"`
            - <node type="string" name="insertion"/>`"vanilla"`
            - <node type="compound" name="hover_event"/>内容如下
              - <node type="string" name="action"/>`"show_text"`
              - <node type="compound" name="value"/>内容如下
                - <node type="list" name="extra"/>内容如下
                  - <node type="compound" name=""/>内容如下
                    - <node type="string" name="translate"/>`"dataPack.vanilla.name"`
                  - <node type="string" name=""/>`"\n"`
                  - <node type="compound" name=""/>内容如下
                    - <node type="string" name="translate"/>`"dataPack.vanilla.description"`
                - <node type="string" name="text"/>`""`
            - <node type="string" name="translate"/>`"chat.square_brackets"`

          </details>

          <details><summary>分隔符</summary>

          - <node type="compound" name=""/>内容如下
            - <node type="string" name="color"/>`"gray"`
            - <node type="string" name="text"/>`", "`

          </details>

          <details><summary>METADATA数据包</summary>

          - <node type="compound" name=""/>内容如下
            - <node type="list" name="with"/>内容如下
              - <node type="compound" name=""/>内容如下
                - <node type="list" name="with"/>内容如下
                  - <node type="compound" name=""/>内容如下
                    - <node type="string" name="translate"/>`"pack.source.world"`
                - <node type="string" name="color"/>`"gray"`
                - <node type="string" name="translate"/>`"pack.nameAndSource"`
            - <node type="string" name="color"/>`"green"`
            - <node type="string" name="insertion"/>`"file/METADATA"`
            - <node type="compound" name="hover_event"/>内容如下
              - <node type="string" name="action"/>`"show_text"`
              - <node type="compound" name="value"/>内容如下
                - <node type="list" name="extra"/>内容如下
                  - <node type="string" name=""/>`"METADATA"`
                  - <node type="string" name=""/>`"\n"`
                  - <node type="string" name=""/>`"这是METADATA数据包的描述"`
                - <node type="string" name="text"/>`""`
            - <node type="string" name="translate"/>`"chat.square_brackets"`

          </details>
        - <node type="string" name="text"/>`""`
    - <node type="string" name="translate"/>`"commands.datapack.list.enabled.success"`
- <node type="string" name="text"/>`"[16:13:25] "`

</div>

可见，所有已启用的数据包全部在列表 <list t = 'LastOutput.extra[0].with[1].extra'/> 内，且当元素的索引为偶数（从 0 开始）时，该元素表示一个数据包；奇数则为分割符（逗号）。在元素内继续查找，<list t = 'hover_event.value.extra'/> **列表的第 0 个元素即为该数据包的名称，第 2 个元素即为该数据包的描述，一般而言描述是一段文本组件。**

自此，查找数据包名称和描述的思路已经完善，接下来只需在 mcf 中遍历列表即可。

## 3. 代码实现

首先编写读取模块的入口函数：

::: details data\metadata\function\core\read\.mcfunction

```mcfunction
execute store result score #enabled_datapacks metadata.var run datapack list enabled
data modify storage metadata:io datapacks set value []
execute in metadata:technical run function metadata:core/read/get_datapack
```
:::

然后在命令方块内写入命令:

::: details data\metadata\function\core\read\get_datapack.mcfunction

```mcfunction
data modify block 0 0 0 Command set value "datapack list enabled"
data modify block 0 1 0 Command set value "function metadata:core/read/callback"
```
:::

<ns t = 'metadata:core/read/callback'/> 是回调函数，内容为：

::: details data\metadata\function\core\read\callback.mcfunction

```mcfunction
# 预处理输出
data modify storage metadata:io cache.last_output set from block 0 0 0 LastOutput.extra[0].with[1].extra
data remove storage metadata:io cache.last_output[0]
data remove storage metadata:io cache.last_output[0]

# 正式数据处理
scoreboard players set #datapack_order metadata.var 0
function metadata:core/read/loop_get_datapack_info

# 世界方块复位
data modify block 0 0 0 Command set value ""
data modify block 0 1 0 Command set value ""
```
:::

<ns t = 'metadata:core/read/loop_get_datapack_info'/> 是遍历列表所用的函数，这里采用了读一项、去一项的策略，以排除奇数项元素，将数据包按顺序放入列表 <list t = 'datapacks'/>。函数内容为：

::: details data\metadata\function\core\read\loop_get_datapack_info.mcfunction

```mcfunction
data modify storage metadata:io datapacks append value {}

# 读取数据包名称
data modify storage metadata:io datapacks[-1].name set from storage metadata:io cache.last_output[0].hover_event.value.extra[0]

# 读取数据包描述
data modify storage metadata:io datapacks[-1].description set from storage metadata:io cache.last_output[0].hover_event.value.extra[2]

# 写入索引值
execute store result storage metadata:io datapacks[-1].order int 1.0 run scoreboard players get #datapack_order metadata.var

# 去除已读项
data remove storage metadata:io cache.last_output[0]

# 去除分隔符
data remove storage metadata:io cache.last_output[0]

# 递归
scoreboard players add #datapack_order metadata.var 1
execute if score #datapack_order metadata.var <= #enabled_datapacks metadata.var run function metadata:core/read/loop_get_datapack_info
```
:::

## 4. 讨论

前文说到，命令方块内写入命令这个操作被 <ns t = '#load'/> 调用了。这是因为 METADATA 设计了调整数据包加载顺序的功能，使用的命令依旧是 <cmd c = 'datapack'/>。对于需要调整顺序的数据包（向前 / 向后挪动），先禁用：

```mcfunction
datapack disable "file/数据包"
```

再启用并向前挪动：

```mcfunction
datapack enable "file/数据包" before "file/另一个数据包"
```

向后挪动的情况是：

```mcfunction
datapack enable "file/数据包" after "file/另一个数据包"
```

<cmd c = 'datapack disable'/> 和 <cmd c = 'datapack enable'/> 各自都会触发一次数据包重载。但 <ns t = '#load'/> 不是由“重载”直接调用的，而是由 `ServerFunctionManager` 的布尔标志 `postReload` 在下一个游戏刻消费一次。两次重载都只是把 `postReload` 置为 `true`，所以函数结束后下一个游戏刻合并执行 1 次 <ns t = '#load'/>。此时将写入命令的操作放入 <ns t = '#load'/>，**游戏可以随着数据包重载更新一次命令存储内的数据包信息**，以上即为 METADATA 的基本设计思路。

此外，移动加载顺序的操作也值得本文讨论。列表 <list t = 'datapacks'/> 的内容被设计为：

```mcdoc
dispatch minecraft:storage["metadata:io"] to struct data{
  datapacks?: [datapack],
}

struct datapack{
  description?: Text,
  name?: string,
  order?: int
}
```

根据程序，这个列表内的数据包严格按照加载顺序排列，即靠前的项先加载、靠后的项后加载。因此处于列表后端的数据包会覆盖处于列表前端的数据包的内容，这一性质与通常的心智模型相左。如果想要让一个数据包的内容有更高优先级，那么应使用 <cmd c = 'datapack enable ... after ...'/>。

列表 <list t = 'datapacks'/> 中每一项都带了一个索引值 <int t = 'order'/>，那么每项的前一项和后一项能很方便被找到，进而将数据包名称整理出来传递进 <cmd c = 'datapack'/>，而后依次执行：数据包重载、写入命令方块、读取上一个输出、更新列表 <list t = 'datapacks'/>。数据包重载在程序上是一个被动行为，不需要主动调用，因此它后面的任务在“移动加载顺序”这个模块内都不需要手动执行。

## 作者声明

徐木弦：立项、数据包编写、绘图、文章撰写。

皮革剑：基本原理、算法。

卡纸：代码细节、算法。

笔者声明，他们没有已知的可能影响本文所报告工作的竞争性经济利益或个人关系。

AI 使用说明：本文部分内容由 DeepSeek 和 Gemini 润色，部分观点由 DeepSeek 验证。

## 参考文献

[皮革剑. 【25w20a】基于对话框的数据包管理器 [Z/OL]. (2025-07-14)[2026-12-07].](https://www.bilibili.com/video/BV13suAzKE3F)