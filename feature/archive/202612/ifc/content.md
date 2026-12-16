---
title: '封二 - 2026年12月'
pageClass: h2-no-border
---

<script setup>
import { useData } from 'vitepress'
const { isDark } = useData()
// 讨论编号待创建或编辑提供，暂不复用其他期编号。
const discussionNumber = ''
</script>

# 封二

<ColorLine :height="4" />

<!-- 编辑中：命令快闪收到当期材料后再补。 -->

## 命令快闪 Command Flashlight

编辑中。

<ColorLine :height="2" />

## 我问你答 Quizs

::: tip
本期不刊登新题。以下为 2026 年 11 月刊四道题的参考答案与解析。
:::

### 上期参考答案

> 以下命令按 Minecraft Java 版 26.3 编写，代码块不带聊天栏用的行首 `/`。

#### 1. 生成由 5 只僵尸组成的“僵尸堆”

```mcfunction
summon minecraft:zombie ~ ~ ~ {Passengers:[{id:"minecraft:zombie",Passengers:[{id:"minecraft:zombie",Passengers:[{id:"minecraft:zombie",Passengers:[{id:"minecraft:zombie"}]}]}]}]}
```

外层命令召唤最下面的僵尸。每一层 `Passengers` 再挂一只僵尸，形成连续的乘骑关系，因此是 1 只底层僵尸加 4 只乘客，共 5 只。把四只僵尸写在同一个 `Passengers` 列表中，会让它们都骑在同一只僵尸身上，不符合题意。

#### 2. 生成走路姿势、右手持红石火把且锁定右手的盔甲架

```mcfunction
summon minecraft:armor_stand ~ ~ ~ {ShowArms:1b,Pose:{LeftLeg:[25.0f,0.0f,0.0f],RightLeg:[-25.0f,0.0f,0.0f],LeftArm:[-25.0f,0.0f,-10.0f],RightArm:[25.0f,0.0f,10.0f]},equipment:{mainhand:{id:"minecraft:redstone_torch",count:1}},DisabledSlots:65793}
```

`ShowArms` 显示手臂；`Pose` 分别设置左右腿和左右臂的旋转角度，让四肢呈现静态的迈步姿势，这不会自动播放走路动画。盔甲架默认不是左撇子，因此 `equipment.mainhand` 对应右手；Java 26.3 使用 `equipment` 结构。

`DisabledSlots` 是槽位位掩码。主手的交互、取出和放入标志位分别为 1、256、65536，相加为 65793，可锁住右手装备。它不会让整个盔甲架免疫攻击；题目只要求右手部位不能互动，所以不额外设置 `Invulnerable`。

#### 3. 生成仅允许指定 UUID 玩家拾取、不会自然消失的命名钻石

```mcfunction
summon minecraft:item ~ ~ ~ {Item:{id:"minecraft:diamond",count:1,components:{"minecraft:custom_name":{text:"只有合适的玩家才能捡起这个钻石",italic:false}}},Owner:[I;123456789,123456789,123456789,123456789],Age:-32768s,PickupDelay:0s}
```

`minecraft:custom_name` 设置钻石名称。`Owner` 才是限制拾取者的玩家 UUID，不能把这组数字写到掉落物自身的 `UUID` 字段。`Age:-32768s` 使用不会自然老化的特殊值，避免掉落物因寿命到期消失；`PickupDelay:0s` 让所有权匹配的玩家可立即拾取。

这里的“不自行消失”指不会因掉落物寿命到期而消失；火、岩浆、虚空等环境仍可能破坏它。`Owner` 限制玩家拾取，不是防漏斗收集或防管理员命令的完整权限系统。

#### 4. 将玩家 9～35 号槽位依次复制到箱子 0～26 号槽位

以下命令由目标玩家执行；坐标 `(0,56,0)` 的箱子必须在当前维度且已加载。按题目中的编号，玩家第 9～35 号物品栏槽位对应 `item` 命令的 `inventory.0`～`inventory.26`：

```mcfunction
item replace block 0 56 0 container.0 from entity @s inventory.0
item replace block 0 56 0 container.1 from entity @s inventory.1
item replace block 0 56 0 container.2 from entity @s inventory.2
item replace block 0 56 0 container.3 from entity @s inventory.3
item replace block 0 56 0 container.4 from entity @s inventory.4
item replace block 0 56 0 container.5 from entity @s inventory.5
item replace block 0 56 0 container.6 from entity @s inventory.6
item replace block 0 56 0 container.7 from entity @s inventory.7
item replace block 0 56 0 container.8 from entity @s inventory.8
item replace block 0 56 0 container.9 from entity @s inventory.9
item replace block 0 56 0 container.10 from entity @s inventory.10
item replace block 0 56 0 container.11 from entity @s inventory.11
item replace block 0 56 0 container.12 from entity @s inventory.12
item replace block 0 56 0 container.13 from entity @s inventory.13
item replace block 0 56 0 container.14 from entity @s inventory.14
item replace block 0 56 0 container.15 from entity @s inventory.15
item replace block 0 56 0 container.16 from entity @s inventory.16
item replace block 0 56 0 container.17 from entity @s inventory.17
item replace block 0 56 0 container.18 from entity @s inventory.18
item replace block 0 56 0 container.19 from entity @s inventory.19
item replace block 0 56 0 container.20 from entity @s inventory.20
item replace block 0 56 0 container.21 from entity @s inventory.21
item replace block 0 56 0 container.22 from entity @s inventory.22
item replace block 0 56 0 container.23 from entity @s inventory.23
item replace block 0 56 0 container.24 from entity @s inventory.24
item replace block 0 56 0 container.25 from entity @s inventory.25
item replace block 0 56 0 container.26 from entity @s inventory.26
```

`inventory.0`～`inventory.26` 是 `item` 命令对主物品栏中这 27 格使用的局部编号；快捷栏使用 `hotbar.0`～`hotbar.8`，所以不能把题目里的 9～35 直接填进 `inventory` 槽位。每条命令一一复制对应槽位，保留物品组件和数量；空槽也会让对应箱子槽位变为空，不会把非空物品挤在一起。玩家原物品保留在背包中。

命令语法已通过 Java 26.3 原版命令解析器校验；盔甲架姿势外观和实体行为未在实际游戏世界中测试。版本依据：[Minecraft Java 26.3 官方更新说明](https://www.minecraft.net/en-us/article/minecraft-java-edition-26-3) 与 [26.3 官方服务端文件](https://piston-data.mojang.com/v1/objects/33680f5f2ac32864d6d7cf5e56a705fdb3e05f4c/server.jar)。

<ClientOnly>
  <GiscusComment
    v-if="discussionNumber"
    repo="CR-019/datapack-index"
    repoId="R_kgDONRhuqw"
    category="闲聊 Chats"
    categoryId="DIC_kwDONRhuq84CkchW"
    mapping="number"
    :term="discussionNumber"
    :strict="false"
    :reactionsEnabled="true"
    emitMetadata="0"
    inputPosition="top"
    :theme="isDark ? 'dark' : 'light'"
    lang="zh-CN"
    loading="lazy"
    class="giscus-wrapper"
  />
</ClientOnly>

<style>
.giscus-wrapper {
  margin: 3rem auto;
  max-width: 800px;
  padding-top: 2rem;
  border-top: 1px solid var(--vp-c-divider);
}
</style>
