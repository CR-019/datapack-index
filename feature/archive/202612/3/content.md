---
title: '光影的引入'
---

<FeatureHead
  title="光影的引入"
  authorName="轩宇1725"
/>

## 综述

本文通过对 Minecraft 光影的引入进行概述，介绍了光影的基本概念、工作流程以及在游戏中的应用。并详细讲解了一个简单例子的实现。

## 前言

光影可以说是我们学习着色器的最终目标之一，经过前面几篇的基础知识和进阶知识铺垫，我们终于可以开始讨论光影这一话题了。

> 截止本文发布前可能还有剩余的基础篇没有发出，对于光照、材质等基本理论的介绍会放在基础篇里，敬请期待。

光影是 Minecraft 社区一个非常早期的俗称。光影包通过复杂的渲染技术来让画面变得更加真实或美观。因此，更准确地说，我们讨论的话题是如何在 Minecraft 制作实时真实感渲染的着色器。

![alt text](image-1.png)

_真实感原版光影（图片来自 GitHub @JNNGL）_

不同于核心着色器的渲染，光影更加关心场景间不同物体的光照交互，涉及到光线的传播、反射、折射等物理现象的模拟。因此，只设计局部着色逻辑的核心着色器无法完成这一工作，必须结合后处理着色器来完成。但另一方面，后处理着色器往往无法拿到足够多的信息来做真实感渲染，因此我们需要在核心着色器阶段尽可能多地将信息存储到帧缓冲中，以便后处理阶段使用。这就是为什么在 1.17 更新前，我们只能做一些诸如水面模糊、水面反射等简单的功能。

![alt text](image-2.png)

_1.16 时期的原版光影（图片来自 GitHub @bradleyq）_

1.17 在 2021 年 6 月 8 日发布，但最早的光影甚至在 2013 年之前就已经存在了。早期的光影主要通过模组实现，因为在 1.7.2 之前，原版 Minecraft 完全没有提供任何着色器的接口，甚至在 1.6.1 之前没有资源包的概念，玩家只能通过修改已有的纹理（即纹理包 texture pack, 常错译作材质包，我们的话题中要特别区分这些概念）来修改画面。

2015 年，OptiFine 模组在整合了 karyonix 的 GLSL Shaders Mod 后，提供了一个完整的着色器接口。在这之前, OptiFine 已经是一个非常流行的客户端优化模组，整合了 GLSL Shaders Mod 后，OptiFine 也成为了光影的主要载体。甚至可以说，“光影”这个词就是由 OptiFine 的 shaderpack 功能而流行起来的。

如今，我们理论上已经可以通过原版资源包来实现真实感渲染，而确实也有一些作者已经发布了它们制作的光影包。但由于原版的后处理着色器接口仍然存在一些限制，这些光影大部分都不得不做取舍，而且大多数有不可忽略的性能问题。

![alt text](image.png)

> 图像来自 JNNGL

光影篇将介绍各种不同的传参和渲染方法，引导读者一步步实现自己的原版光影。但要仍要强调：**原版着色器并不是一个稳定的接口，原版光影并不是我们学习着色器的全部目的** ，我们希望读者在学习原版光影的过程中，能够理解着色器的工作原理，并在未来的模组开发中，能够更好地使用着色器来实现自己的创意。同时，也可以利用教程中提到的的各种技巧来实现一些小功能，用于地图的创作中。

最后，由于原版着色器目前并不是专门为光影制作而设计的，不少技术方案需要通过绕路来实现，而具体要如何绕路在不同版本的策略可能完全不同，因此我们还是聚焦于具体版本来讲解。

## 光影研究的问题

通过《核心着色器的工作流程》和《后处理着色器的工作流程》两篇文章，我们已经对着色器的工作流程有了一个大致的了解。我们知道，核心着色器阶段主要是对每个物体进行着色，而后处理着色器阶段则是对整个画面进行处理。

显然，Minecraft 的着色器系统并没有允许我们直接获得可解读的场景信息，我们无法直接知道场景中有多少物体，也不知道这些物体是什么材质。虽然后处理能看到整个屏幕，但我们只能知道每个位置的颜色、深度，而只通过这个信息我们并不能知道这个位置的物体是什么材质，甚至无法知道场景的光源在什么位置。

因此，我们的首要问题就是如何将更多的信息放在后处理能看到的屏幕上，同时如何利用后处理能看到的屏幕建立场景信息。

解决信息问题后，我们要面对的就是渲染的问题，幸运的是，关于真实感渲染的技术已经被讨论的很全面了，毕竟这是一个从上世纪就被广泛讨论的问题，我们有相当多的理论来指导计算机渲染真实感画面。

## 渲染

虽然光影的效果各有不同，但我们最终研究的问题是一束光如何与物体交互并进入摄像机，因此需要建立光照和材质两套系统。更直接地，我们需要计算每个能看到的片元（即后处理的主画面）属于什么材质，光线从何种角度射入此表面，又从何种角度被观察。

我们在之前的《进阶篇 - 基于物理的渲染（PBR）》中介绍过渲染方程：

$$ L_o(p, \omega_o) = L_e(p, \omega_o) + \int_{\Omega} f_r(p, \omega_i, \omega_o) L_i(p, \omega_i) (\omega_i \cdot n) d\omega_i $$

出射光 $L_o$ 由自发光项 $L_e$，BRDF 项 $f_r$，入射光项 $L_i$ 与余弦项 $(\omega_i \cdot n)$ 组成。为了方便描述，我们也可以将可见度 $V$ 从入射光项拆出，用 $I$ 表示光传播到这一处时的强度，并将方程简写为

$$L_o = L_e + \int_{\Omega} f_r I V (\omega_i \cdot n) \, \mathrm{d}\omega_i$$

可以看出渲染方程就是在描述我们刚刚讨论的话题：光线如何在反射后进入摄像机。

## 第一个例子

作为第一个例子，我们考虑一个简单的场景：

**用一个展示实体代表光源，使用 BRDF 为 Blinn-Phong BRDF，只渲染屏幕空间内的片元，不考虑其他东西，只让场景在光源附近亮起来**

这个例子是一个极度简化的例子，我们不考虑天空光照、半透明表面、光照衰减等效果。

我们下面用游戏版本 26.3 来实现它。

### 光源

为了标记出光源，我们的基本思路是通过核心着色器传参。

我们可以为展示实体制作一个模型，使用特别的纹理作为标记。不过，为了方便，我们直接用可调颜色的文本展示实体来当做光源

```mcfunction
summon text_display ~ ~ ~ {background:0x87654321,text:" "}
```

为了只让我们的光照系统发挥作用，我们直接劫持原版的光照图生成，令其生成纯白画面。也可以直接修改渲染对象的光照混合过程，令光照图不参与计算，不过这里劫持光照图主要是为了以后的修改做准备。

```glsl
// lightmap.fsh

...

void main() {
    fragColor = vec4(1.0);
}
```

另外我们也要移除方块的环境光遮蔽，在之前的教程提到过，这需要移除方块的顶点属性 `Color`

```glsl
// terrain.vsh

void main(){

    ...

    #ifndef OIT_ALPHA_ONLY
    // 原 vertexColor = Color * sample_lightmap(Sampler2, UV2);
    vertexColor = sample_lightmap(Sampler2, UV2);
    #else
    // 原 vertexColor = Color;
    vertexColor = vec4(1.0);
    #endif

    ...

}

```

我们当然可以在后处理阶段处理每个像素时都将每个片元遍历一遍已确认它是不是光源，但这显然浪费了过多的性能，更加可行的办法是当核心着色器抓到这个片元时，就将它放在屏幕的特定位置，同时将它的颜色改为坐标和光源的信息。这样一来，渲染后处理每个像素时，就只需要读这个特定位置的颜色（即仅采样一次）便可获得光源的信息了。这也是核心着色器传参最常用的方式之一。

需要注意的是，由于 26.3 的编译器更改以及对Vulkan的兼容，我们需要显式地为所有输入输出写上 `layout(location = N)`,并且用 `gl_VertexIndex` 而非 `gl_VertexID` 来获取顶点编号。

```glsl
// text.vsh

...

#include <minecraft:globals.glsl>

flat layout(location = 4) out int flag;
noperspective layout(location = 5) out vec4 vClip;

void main() {

    ...

    // 原 gl_Position = ProjMat * ModelViewMat * vec4(Position, 1.0);
    vec4 pos = ProjMat * ModelViewMat * vec4(Position, 1.0);
    gl_Position = pos;

    // 获取 RGBA 值，判断是否是光源
    // 命令里的 background:0x87654321 是 ARGB，所以顶点色是 (0x65, 0x43, 0x21, 0x87)
    ivec4 rgba = ivec4(Color * 255.0 + 0.5);
    flag = (rgba == ivec4(0x65, 0x43, 0x21, 0x87)) ? 1 : 0;

    // 每个顶点直接把它原来的裁剪坐标传出去，搬家后在片元里插值得到位置
    vClip = pos;

    // 将对象移到左下角，这里为了便于观察设置为 100*100 大小，实际用 1*1 即可
    if (flag == 1) {
        int id = gl_VertexIndex & 3;
        gl_Position = gridQuadClip(id, ivec2(0), vec2(100.0));
    }

    ...

}
```

这里使用的工具函数如下，用于将一个四顶点的对象移到特定位置。

```glsl
// 将一个四顶点的对象移到屏幕上的特定格子。
// 26.3 文本背景的绕序为：0 左下 → 1 右下 → 2 右上 → 3 左上
// 每个版本的绕序可能不一样，需要稍微修改此函数才能正常使用，否则绕序相反可能会导致像素不可见。
// z 值用稍微远离近平面的值。
vec4 gridQuadClip(int vid, ivec2 cell, vec2 size) {
    int i = vid & 3;
    vec2 corner = vec2(float((i ^ (i >> 1)) & 1), float(i >> 1));
    vec2 pixel = (vec2(cell) + corner) * size;
    vec2 ndc = pixel * (2.0 / ScreenSize) - 1.0;
    return vec4(ndc, 1.0 - 1e-4, 1.0);
}
```

片元着色器修改如下

```glsl
// text.fsh

...

#include <minecraft:globals.glsl>
flat layout(location = 4) in int flag;
noperspective layout(location = 5) in vec4 vClip;

void main() {
    if (flag == 1) {
        if (vClip.w <= 0.0) discard;

        vec3 ndc = vClip.xyz / vClip.w;
        vec2 screen = ndc.xy * 0.5 + 0.5;
        // 26.3 在支持 GL_ARB_clip_control 时使用 0..1 的 NDC.z，
        // 此时设备深度就是 ndc.z，不必再做 *0.5+0.5。这个宏由编译器按设备注入。
#ifdef RENDERPEARL_DEPTH_IS_ZERO_TO_ONE
        float depth = ndc.z;
#else
        float depth = ndc.z * 0.5 + 0.5;
#endif

        // 整块按插值写出位置：色块中间对应展示实体中心，四角对应四个顶点。
        fragColor = vec4(screen, depth, 1.0);
        return;
    }

    // 原版逻辑
    ...

}
```

这里色块会带有渐变，但实际运行时用 1*1 的色块时，颜色就是展示实体背景中心的信息：

- R、G：该位置的屏幕坐标，范围 0 到 1
- B：该位置的设备深度
- A：1

这里没有做开关控制，默认左下角的像素就是光源信息，读者可以自行添加一个控制像素，只有控制像素的颜色为特定值时，才将左下角的像素看做光源信息。如果不做开关且没有召唤光源时，强行解读错误的信息就会导致光照异常。

![alt text](2026-12-05_11.11.39.png)

### 投影逆矩阵

为了在后处理三维重建，我们先传一个透视投影的逆矩阵到后处理阶段，将它平铺贴在刚刚的光影信息旁边。

可以直接用刚刚的文本展示实体背景做载体，我们将它改为 1*17 铺在左下角，按 `gl_FragCoord` 写入不同的颜色即可。这里将矩阵的每个分量对应到一个像素上，享有24位的字长。我们先写一个 include 着色器提供必要的工具函数：

```glsl
// include/datamarker.glsl

// 左下角一行 17 像素：
// (0, 0)          上文的光源：R、G 为屏幕坐标，B 为设备深度，A 为 1
// (1, 0)..(16, 0) inverse(ProjMat) 的 16 个元素，列主序，每个 float 的高 24 位打进 RGB
const int MARKER_WIDTH = 17;
const int MARKER_HEIGHT = 1;
const ivec2 LIGHT_TEXEL = ivec2(0, 0);
const int INV_PROJ_START = 1;

vec3 packFloat24(float v) {
    uint bits = floatBitsToUint(v) >> 8u;
    return vec3(
        float(bits & 255u),
        float((bits >> 8u) & 255u),
        float((bits >> 16u) & 255u)
    ) / 255.0;
}

float unpackFloat24(vec3 c) {
    uvec3 u = uvec3(round(c * 255.0));
    uint bits = u.x | (u.y << 8u) | (u.z << 16u);
    return uintBitsToFloat(bits << 8u);
}

vec4 packInvProjElement(mat4 invProj, int index) {
    return vec4(packFloat24(invProj[index / 4][index % 4]), 1.0);
}

mat4 decodeInverseProjection(sampler2D dataSampler) {
    mat4 invProj;
    for (int i = 0; i < 16; i++) {
        vec3 color = texelFetch(dataSampler, ivec2(INV_PROJ_START + i, 0), 0).rgb;
        invProj[i / 4][i % 4] = unpackFloat24(color);
    }
    return invProj;
}
```

```glsl
// text.vsh

...

#include <minecraft:globals.glsl>
#include <minecraft:datamarker.glsl>

flat layout(location = 4) out int flag;
noperspective layout(location = 5) out vec4 vClip;
flat layout(location = 6) out mat4 invProj;

void main() {

    ...

    vClip = pos;
    // 在顶点着色器里先算好投影矩阵的逆，整帧共用，用 flat 传给片元
    invProj = inverse(ProjMat);

    // 左下角 17×1：1 个像素写光源，旁边 16 个像素写逆矩阵
    if (flag == 1) {
        int id = gl_VertexIndex & 3;
        gl_Position = gridQuadClip(id, ivec2(0), vec2(float(MARKER_WIDTH), float(MARKER_HEIGHT)));
    }

    ...

}
```

```glsl
// text.fsh

...

void main() {
    if (flag == 1) {
        ivec2 pixel = ivec2(gl_FragCoord.xy); // 获取像素的坐标
        if (pixel == ivec2(0, 0)) { // 光源的分支
            vec3 ndc = vClip.xyz / vClip.w;
            fragColor = vec4(ndc.xy * 0.5 + 0.5, ndc.z, 1.0);
        } else if (pixel.y == 0 && pixel.x >= 1 && pixel.x <= 16) { // 矩阵的分支
            fragColor = packInvProjElement(invProj, pixel.x - 1);
        } else {
            discard;
        }
        return;
    }

    // 原版逻辑
    ...
}
```

### 三维重建

现在到后处理阶段，由于这个例子十分简单，我们只需要在 `end_of_frame` 里通过一个 pass 就可以完成渲染。

```glsl
// post/blinn_phong.fsh

#include <minecraft:datamarker.glsl>

uniform sampler2D InSampler;
uniform sampler2D DepthSampler;

layout(std140) uniform SamplerInfo {
    vec2 OutSize;
    vec2 InSize;
    vec2 DepthSize;
};

layout(location = 0) in vec2 texCoord;
layout(location = 0) out vec4 fragColor;

vec3 unprojectView(mat4 invProj, vec2 uv, float depth) {
    vec3 ndc = vec3(uv * 2.0 - 1.0, depth);
    vec4 view = invProj * vec4(ndc, 1.0);
    return view.xyz / view.w;
}

mat4 invProj = decodeInverseProjection(InSampler);
float depth = texelFetch(DepthSampler, ivec2(gl_FragCoord.xy), 0).r;
vec3 viewPos = unprojectView(invProj, texCoord, depth);

vec4 light = texelFetch(InSampler, ivec2(0, 0), 0);
vec3 lightViewPos = unprojectView(invProj, light.rg, light.b);

vec3 normal = normalize(cross(dFdx(viewPos), dFdy(viewPos)));
if (dot(normal, -viewPos) < 0.0) normal = -normal;
```

### Blinn-Phong

到这一步，所有需要绕弯子的部分都解决了，那么对于画面上的每个片元，我们只需要知道它的位置、法线、材质就可以进行渲染了。因此我们再给出三个函数

```glsl
const float A = 0.1;
const float I = 3.0;
const float s = 32.0;

vec3 getPosition() {
    float depth = texelFetch(DepthSampler, ivec2(gl_FragCoord.xy), 0).r;
    return unprojectView(decodeInverseProjection(InSampler), texCoord, depth);
}

vec3 getNormal() {
    vec3 viewPos = getPosition();
    vec3 normal = normalize(cross(dFdx(viewPos), dFdy(viewPos)));
    if (dot(normal, -viewPos) < 0.0) normal = -normal;
    return normal;
}

struct Material {
    vec3 albedo;
};

// 因为我们还没有复杂的材质系统，只有基础色贴图，这里用预设的材质
Material getMaterial() {
    Material m;
    m.albedo = texture(InSampler, texCoord).rgb;
    return m;
}

struct Light {
    vec3 position;
    float intensity;
};

Light getLight() {
    mat4 invProj = decodeInverseProjection(InSampler);
    vec4 packedLight = texelFetch(InSampler, ivec2(0, 0), 0);
    Light light;
    light.position = unprojectView(invProj, packedLight.rg, packedLight.b);
    light.intensity = I;
    return light;
}
```

Blinn-Phong 的 BRDF 主要由两项组成：漫反射项和高光项，用公式可以表示为

$$f_r = A + \frac{k_d}{\pi} + k_s (\boldsymbol{n} \cdot \boldsymbol{h})^s$$

其中 $k_d$ 是漫反射率，对应我们的基础色。$k_s$ 是高光反射率，在这里可以同样取基础色。$s$ 是高光指数，数值越大，高光越集中。$\boldsymbol{n}$ 是法线，$\boldsymbol{h} = \frac{\boldsymbol{l}+\boldsymbol{v}}{\|\boldsymbol{l}+\boldsymbol{v}\|}$ 是视线方向与光照方向的中间向量，称为半程向量。

在建立框架之后，渲染反而是最简单的一环，下面是着色的代码：

```glsl
void main() {
    vec4 color = texture(InSampler, texCoord);
    ivec2 pixel = ivec2(gl_FragCoord.xy);
    float depth = texelFetch(DepthSampler, pixel, 0).r;

    if ((pixel.y == 0 && pixel.x <= 16) || depth <= 1e-6) {
        fragColor = color;
        return;
    }

    vec3 position = getPosition();
    vec3 normal = getNormal();
    Material material = getMaterial();
    Light light = getLight();

    vec3 V = normalize(-position);
    vec3 L = normalize(light.position - position);
    vec3 H = normalize(L + V);
    float ndotl = max(dot(normal, L), 0.0);
    vec3 fr = material.albedo / 3.14159265 + material.albedo * pow(max(dot(normal, H), 0.0), s);
    fragColor = vec4(material.albedo * A + fr * light.intensity * ndotl, color.a);
}
```

```json
// post_effect/end_of_frame.json

{
    "targets": {
        "swap": {}
    },
    "passes": [
        {
            "vertex_shader": "minecraft:core/screenquad",
            "fragment_shader": "minecraft:post/blinn_phong",
            "inputs": [
                {
                    "sampler_name": "In",
                    "target": "minecraft:main",
                    "bilinear": false
                },
                {
                    "sampler_name": "Depth",
                    "target": "minecraft:main",
                    "use_depth_buffer": true,
                    "bilinear": false
                }
            ],
            "output": "swap"
        },
        {
            "vertex_shader": "minecraft:core/screenquad",
            "fragment_shader": "minecraft:post/blit",
            "inputs": [
                {
                    "sampler_name": "In",
                    "target": "swap"
                }
            ],
            "uniforms": {
                "BlitConfig": [
                    {
                        "name": "ColorModulate",
                        "type": "vec4",
                        "value": [1.0, 1.0, 1.0, 1.0]
                    }
                ]
            },
            "output": "minecraft:main"
        }
    ]
}
```

![alt text](2026-12-05_14.17.12.png)

---

在这篇文章中，我们完成了一个最简单的光照场景，下一篇文章，我们会通过规范化各种数据传递的接口来将这个最简单的例子工程化。