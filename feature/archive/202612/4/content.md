---
title: '一些技术性总结'
---

<FeatureHead
  title="一些技术性总结"
  authorName="卡儿3058"
/>

## 目录

* [对噪声按概率均分区间](#对噪声按概率均分区间)
* [用噪声做均匀分布](#用噪声做均匀分布)
* [噪声设置之外的机制 - 水体选择器](#噪声设置之外的机制 - 水体选择器)
* [数据包世界生成实践报告 - 2026.11.28 - 01](#数据包世界生成实践报告 - 2026.11.28 - 01)
* [无迭代大数除法思路 - 16位数除以16位数得到16位有效数字](#无迭代大数除法思路 - 16位数除以16位数得到16位有效数字)
* [附：一些噪声信息](#附：一些噪声信息)

　

------

## 对噪声按概率均分区间

### 1.噪声值的分布的MC版可视化

破碎噪声 `scattered_random`

<p align="center">
  <picture>
    <img alt="logo" src="./images/noise-distribution.jpg" width="800">
  </picture>
</p>

按照非保守理论区间，即按[-1,1]为基底估计的噪声分布区间（minecraft内部是按照保守的[-2,2]计算），然后把这个区间正值部分按五段均分，从0到区间边缘的着色为：黑色、棕色、灰色、淡灰色、白色，基底是砂岩。负值部分按绝对值划分，与正值部分相同着色。

可以看出，**minecraft噪声的值的分布不是均匀分布**，是一个较多值趋近于0附近的分布，可以近似为正态分布。

### 2.推导公式

之前的Trae (是接入了GPT的trae，不是GPT) 给出的公式是错的，这里重新推导一遍。

按照概率论的结论，对连续型概率分布的概率密度函数按一定区间取积分，所得的积分结果，即为概率分布落到这一区间的概率。

正态分布的PDF（概率密度函数）为：

$$
\frac{1}{\sigma \sqrt{2\pi}}e^{-\frac{(x-\mu)^2}{2\sigma^2}}
$$

有高斯误差函数，定义为：

$$
\mathrm{erf}(x)=\frac{2}{\sqrt{\pi}}\int_0^x{e^{-t^2}\,\mathrm{d}t}
$$

易得：

$$
m=\int_a^b{\frac{1}{\sigma \sqrt{2\pi}}e^{-\frac{(x-\mu )^2}{2\sigma ^2}}\,\mathrm{d}x}=\frac{1}{2}\left( \mathrm{erf}\left( \frac{\mu -a}{\sigma \sqrt{2}} \right) -\mathrm{erf}\left( \frac{\mu -b}{\sigma \sqrt{2}} \right) \right)
$$

取积分下限a为噪声下限，取积分上限b为变量x。对新得到的函数取反函数，即得：

$$
f\left( x \right) =\mu -\sigma \sqrt{2}\,\mathrm{erf}^{-1}\left( \mathrm{erf}\left( \frac{\mu -a}{\sigma \sqrt{2}} \right) -2x \right)
$$

把噪声上下限 [a,b] 里的总概率分成n份，各份区间的分界点 $x_k \,,\,\, k=(0,1,2,...,n)$ 即为：

$$
x_k=f\left( \frac{k}{n}\cdot m \right)
$$

m是 [a,b] 区间内的总概率质量（归一化因子），乘上m是为了把累积概率总量限制在 [a,b] 内，避免直接按 $\frac{k}{n}$ 累积导致分界点超出 [a,b] 区间。

### 3.在mathematica里计算

```mathematica
a = -921/1000;
b = 921/1000;
u = 0;
o = 3/10;
n = 1286;
erfA = Erf[(u - a)/(o Sqrt[2])];
erfB = Erf[(u - b)/(o Sqrt[2])];
m = (erfA - erfB)/2;
f[x_] := u - o Sqrt[2] InverseErf[erfA - 2 x];

samples = Table[N[f[(k/n) m], 10], {k, 0, n}];
```

若要打印结果以复制出来使用，可在最后面写上 `Print[samples];` 。

### 4.验证结果

对PDF进行积分，应有：

$$
\boxed { \, \int_a^{x_k}{\frac{1}{\sigma \sqrt{2\pi}}e^{-\frac{(x-\mu )^2}{2\sigma ^2}}\,\mathrm{d}x}=\frac{k}{n}\cdot m \,}
$$

代码验证：

```mathematica
erfA = Erf[(u - a)/(o Sqrt[2])];
erfB = Erf[(u - b)/(o Sqrt[2])];
m = (erfA - erfB)/2;
f[x_] := u - o Sqrt[2] InverseErf[erfA - 2 x];

FullSimplify[
 Integrate[(1/(Sqrt[2 Pi] o)) Exp[-((x - u)^2)/(2 o^2)], {x, a, f[(k/n) m]}] - (k/n) m,
 Assumptions -> {o > 0, a < b, 0 <= k <= n}
]
```

输出应为：0

　

------

## 用噪声做均匀分布

前面是离散的采样，这是连续的映射。

对均值为 $\mu$ ，标准差为 $\sigma$ 的噪声进行采样，采样区间为 $[L,U]$ 。若要将噪声值进行映射，使映射结果在 $[a,b]$ 上服从均匀分布，则映射公式为：
$$
f\left( x \right) =a+\left( b-a \right) \frac{\mathrm{erf}\left( \frac{x-\mu}{\sqrt{2}\sigma} \right) -\mathrm{erf}\left( \frac{L-\mu}{\sqrt{2}\sigma} \right)}{\mathrm{erf}\left( \frac{U-\mu}{\sqrt{2}\sigma} \right) -\mathrm{erf}\left( \frac{L-\mu}{\sqrt{2}\sigma} \right)}
$$

有高斯误差函数的近似公式：

$$
\mathrm{erf}\left( x \right) \approx 1-\frac{1}{\left( 1+a_1x+a_2x^2+a_3x^3+a_4x^4 \right) ^4},\ x\geqslant 0
$$

其中 $a_1 = 0.278393,\ a_2 = 0.230389,\ a_3 = 0.000972,\ a_4 = 0.078108$ 

利用其性质 $\mathrm{erf}(x)=-\mathrm{erf}(-x)$ 可以计算整个函数。

可以利用这个公式在密度函数里计算高斯误差函数。

由此得，把破碎噪声 `scattered_random` 的 $[-0.92,\,0.92]$ 区间等概率映射到 $[-64,\,320]$ 的函数为：

$$
M\left( x \right) =128+\frac{192\,\mathrm{erf}\left( \frac{5\sqrt{2}}{3}x \right)}{\mathrm{erf}\left( \frac{23\sqrt{2}}{15} \right)}
$$

　

------

## 噪声设置之外的机制 - 水体选择器

MC的含水层，噪声设置和密度函数里能配置的只是一部分，它还有一个硬编码的部分叫 “水体选择器”：

水体选择器-水：当y轴高度不高于海平面且 `final_density` (最终密度) 函数值为负时，强制放置默认流体，含水层噪声只能让其一部分为空气。

水体选择器-岩浆：密度函数 `lava` 函数仅在y≤-10时才会应用，且在y≤-54时强制把默认流体替换为岩浆。且 `lava` 函数是按64x40x64的格子采样一次。

即使在噪声设置里把整个含水层删了，也无法关闭流体选择器。

　

------

## 数据包世界生成实践报告 - 2026.11.28 - 01

为什么你修改了原版的深度函数( `depth` )后，预期应该是深谷的地方却被沙子石头分割成了很多隔层？而且还是16格为单位一块一块的，怎么看都很丑。

原因：

#### 1.原版的地表和含水层都使用了 `preliminary_surface_level` 函数预判一次地表该在哪

它是以内部写死的方式读了深度。原版是这样写的：

```json
...
{
"type": "minecraft:mul",
"left": {
  "type": "minecraft:add",
  "left": {
    "type": "minecraft:gradient",
    "axis": "y",
    "from_coordinate": -64,
    "from_value": 1.5,
    "to_coordinate": 320,
    "to_value": -1.5
  },
  "right": "minecraft:overworld_large_biomes/offset"
},
"right": "minecraft:overworld_large_biomes/factor"
}
...
```

中间这部分和原版深度函数正好一致。把这部分以引用的方式替换成自定义深度函数即可。

#### 2.地表还会对此函数进行一次元胞插值

原版设定的元胞的大小正好是16\*16\*1，所以是规规整整的16格大小的方格。

所以就是深度不一致+元胞插值，导致深谷被切分，还是一块一块的。

#### 3.同一份硬编码有两处：`density` 和 `upper_bound`。

`preliminary_surface_level.json` 里嵌了两份“深度公式”：

```json
"density": {
  "mul": [
    { "quarter_negative": { "mul": [
        { "add": [ { "gradient": ... }, "minecraft:overworld/offset" ] },
        "minecraft:overworld/factor"
    ] } },
    4.0
  ]
}
```

```json
"upper_bound": {
  "add": [
    { "mul": [ { "sub": [ { "div": [0.2734375, "minecraft:overworld/factor"] },
                          "minecraft:overworld/offset" ] }, -128.0 ] },
    128.0
  ]
}
```

第二处（`upper_bound`）同样是硬编码的，而且只用了 `offset` 和 `factor`，不包含 y 梯度。它决定 `find_top_surface` 从多高开始往下找地表。

只替换 `density`、不替换 `upper_bound` 时，两者会不一致：如果波幅较大（地表位移超过几十格），`upper_bound` 会算偏；而且它外面还夹着 `clamp(-40, 320)`，一旦偏出这个区间，`find_top_surface` 就会找不到真正的表面，直接返回边界值。表现可能是局部地表判定整体偏高或偏低，而不是方格。

解决方法：把 `upper_bound` 也改成与深度一致的形式：把其中的 `offset` 换成“等效偏移”（你加进 `depth` 的量），或者干脆整个 `upper_bound` 用 `remap` 写一遍。

#### 4.还有两个量化点：`cell_height: 8` 和 `interpolated 16×1`

- `find_top_surface` 的 `cell_height` 是 8，所以算出来的地表高度在垂直方向本来就是 8 格一跳；
- `chunk_surface_level` 再套一层 `interpolated(..., 16, 1)`，水平 16 格。

修好一致性之后，这两个量化值不会表现为方格，但在陡坡上会表现为“材料层厚度一跳一跳的台阶”。如果想要更细，可以把 `chunk_surface_level` 覆写成 `interpolated(..., 8, 1)` 或 `4, 1`（代价是材料系统采样量 ×4/×16），或者把 `find_top_surface` 的 `cell_height` 调到 4。

　

------

## 无迭代大数除法思路 - 16位数除以16位数得到16位有效数字

16位数a，除以16位数b，若a小于b，则 a *= 10

一切大数都使用万进制int数组表示： $123456789\rightarrow \left[ 1,2345,6789 \right]$ 

为方便表述，把**商的前八位**表示为 $D_{1-8}$ ，把**商的后八位**表示为 $D_{9-16}$ 。

　

### 1. 商的前八位 $D_{1-8}$ 

$$
\lfloor \frac{1}{10}\lfloor \frac{a}{\lfloor b/10^8 \rfloor} \rfloor \rfloor
$$

处理细节：b直接扔掉后面八位变成一个能存在单个int里的八位数，然后把a拆成第1位、2\~9位和10\~17位三部分。
$$
\frac{a\rightarrow \,\, 1^{\times 10^{16}}+12345678^{\times 10^8}+12345678}{b}
$$
被除数对除数有分配律：
$$
\frac{u_1+u_2+u_3}{v}=\frac{u_1}{v}+\frac{u_2}{v}+\frac{u_3}{v}
$$
使用带余长除法：

```mcfunction
scoreboard players operation #sstempa int = #temp_left.1 int
execute store result score #temp_d.1 int run scoreboard players operation #sstempa int *= 10 const
scoreboard players operation #temp_d.1 int /= #temp_right.1 int
scoreboard players operation #sstempa int %= #temp_right.1 int
execute store result score #temp_d.2 int run scoreboard players operation #sstempa int *= 10 const
scoreboard players operation #temp_d.2 int /= #temp_right.1 int
scoreboard players operation #sstempa int %= #temp_right.1 int
execute store result score #temp_d.3 int run scoreboard players operation #sstempa int *= 10 const
scoreboard players operation #temp_d.3 int /= #temp_right.1 int
```

三部分分别保留16位小数、保留8位小数和直接取整，相加得 $D_{1-8}$ ，定义其为 c 。

#### 边界情况

在触发了a *= 10的情况下，得到的 c 可能会溢出，最大可达100000009。

处理方法：直接把值钳制到 [0, 10^8^-1]

　

### 2. 商的后八位 $D_{9-16}$ 

残差R：由上述估值方法可得， $\lfloor b \times c /10^7 \rfloor$ 就是近似的a。因此残差为：
$$
R=a-\lfloor \frac{b\times c}{10^7} \rfloor
$$
由于上述的截断操作，残差可能为负。事实上，残差的范围是：[-899,999,990,  999,999,999]

一旦残差为负，则无法计算下去了，需要进行修正。修正方法就是把c不断减1，直到对应的残差非负。

显然bc是一个大数乘法，多次执行的消耗很高。因此，可通过计算得到 c 的偏移量为：
$$
-\lfloor \frac{R}{\lfloor b/10^7 \rfloor} \rfloor
$$
这个数字的范围是：[0,9]。若发现它超出了这个范围，请检查你的计算。

注意到这里有一个除以10^7^。我是通过把b乘10然后扔掉最后面两个数来计算。

然后 $D_{9-16}$ 就是：
$$
\lfloor \frac{R\times 10^{15}}{b} \rfloor
$$
注意到这里的除数b仍然是一个大数。不过由于R最大是9位数，我们可以先计算它的倒数。注意，R为0则直接设结果为0。

如上述方法炮制，把它拆成前八位和后八位：
$$
\frac{b\rightarrow \,\, 12345678^{\times 10^8}+12345678}{R}
$$
仿照上述方法的处理操作，取这个除法结果的9位有效数字，然后取倒数，可得 $D_{9-16}$ 的近似值，误差最大为10。

### 3.应用

应用于我的[数学库](https://github.com/kaer-3058/large_number)，还原double精度的浮点除法。

　

------

## 附：一些噪声信息

测试版本：26.3

噪声换个id就是不同种子，因此不是非得改噪声参数才能做到形状不一样。

#### 破碎噪声 `scattered_random`

```json
{
  "base_octave": 0,
  "amplitude_modifiers": [
    1,
    1,
    0.5
  ],
  "octave_count": 3,
  "normalize": "legacy"
}
```

均值：0

标准差 σ：0.3

代码内部用于密度函数优化的保守区间（6σ）：±1.84

实际采样中：

±2σ ≈ ±0.614

±2.5σ ≈ ±0.768

±3σ ≈ ±0.921（99.7% 覆盖）

理论绝对极值（所有 Perlin 同时达到约 1.036）大约在 ±2.40，但实际几乎不可能达到。

#### 平滑噪声 `minecraft:surface`

```json
{
  "base_amplitude": 0.9381732587751008,
  "base_octave": -6,
  "octave_count": 3
}
```

均值：0

标准差 σ：0.517

理论上下限：±2.345433

实际上下限：±1.39

#### 冰山表面噪声 `iceberg_surface`

```json
{
  "base_amplitude": 0.9381732587751008,
  "base_octave": -6,
  "octave_count": 3
} 
```

均值：0

标准差：0.525

理论上下限：±2.345433

实际上下限：约 ±1.38（区间 ±1.35 ~ ±1.40）

#### 反转加权零碎噪声 `reverse_shatter`

```json
{
  "base_octave": 0,
  "amplitude_modifiers": [
    0.25,
    0.5,
    1.0
  ],
  "octave_count": 3,
  "normalize": "legacy"
}
```

均值：0

标准差：约 0.285

理论上下限：±1.25

实际上下限：约 ±0.72 ~ ±0.78

