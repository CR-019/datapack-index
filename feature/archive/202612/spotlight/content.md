---
title: '香草快讯 - Mojang Spotlight - 2026年12月'
---
<script setup>
import ns from '/.vitepress/vue/nbt/namespace.vue'
</script>
<SpotlightHead
  title="香草快讯 - Mojang Spotlight - 2026年12月"
  authorName="Alumopper"
  cover="../_asset/spotlight.png"
  :type="1"
/>

这里是 ***香草*** 快讯，全Minecraft最 ***Vanilla*** 的技术性快照新闻，由本社记者 *香草狐* 为你报道最新快照消息~

本月，Mojang发布了26.4的最后两个快照，随后经过3个预发布版和2个候选版，26.4「Deep Freeze」正式发布。本月最主要的亮点就是发射器行为的数据驱动化。

目前，数据包版本来到了**128.2**，资源包版本来到了**104.0**。

先说结论，本轮更新实用性较高，破坏性较小，总体属于**大杯中**水平。

## 发射器行为

新增了<ns t="minecraft:dispense_behavior" />注册表和同名物品组件。注册表中的每个文件都是一个列表，发射器会按顺序尝试其中的行为，通常一旦成功就会停下来。每个行为用`type`指定类型，部分类型还需要额外的字段。

比如，在`data/vanilla/dispense_behavior/place_or_drop.json`中写入：

```json
[
    { "type": "minecraft:place_block" },
    { "type": "minecraft:drop_item" }
]
```

然后给自己一组特别的圆石：

```mcfunction
give @s minecraft:cobblestone[minecraft:dispense_behavior="vanilla:place_or_drop"] 64
```

把它们塞进发射器。第一次激活时，发射器会尝试在面前放置圆石。再激活一次，面前已经有一块圆石了，放置失败，于是轮到第二个行为，把圆石作为掉落物丢出来。

物品组件也可以直接内联整个行为列表。下面选取几个比较有趣的行为：

* `minecraft:grow_plant`：催熟面前的植物。
* `minecraft:transform_block`：用`transformer`字段指定的方块转换器转换面前的方块。
* `minecraft:spawn_mob`：在面前生成物品的`minecraft:entity_data`组件指定的实体。
* `minecraft:place_boat`和`minecraft:place_minecart`：放置船或矿车。现在船和矿车物品默认都带有`minecraft:entity_data`组件了，填入不符合要求的实体类型会导致放置失败。

## 命令

二维坐标终于也能用局部坐标了！`forceload`的区块位置、`spreadplayers`的中心和`worldborder center`的位置现在都接受`^左 ^前`的写法。

比如，想把世界边界中心设在自己正前方16格：

```mcfunction
worldborder center ^ ^16
```

## 物品

* `minecraft:tooltip_display`组件新增了`split_lines`字段，默认为`true`。设为`false`可以关闭新的分行和自动换行处理。
* 使用物品与实体交互时，现在会正确应用物品的使用冷却。

## 资源包

* 资源包现在无法覆盖以`menu.custom_options`或`menu.custom_screen_info`开头的语言键。
* 配方书新增了`recipe_book/slot_highlight_back.png`和`recipe_book/slot_highlight_front.png`两张界面精灵图。
* 视频设置中的改进雾效现在有了独立开关，核心着色器`core/terrain.fsh`也做了相应修改。

## 其他

* `upscale`密度函数的升采样顺序由Z、X、Y改为X、Z、Y。
* 新增方块标签`#minecraft:wall_side_shape_override`。墙在确定侧边形状时，会对标签内的方块使用其基础形状代替碰撞形状。
* 服务器启动期间，从控制台发出的命令现在会被拒绝。

更多详细内容请查阅更新日志~

* [26.4-snapshot-9、10](https://www.minecraft.net/en-us/article/minecraft-26-4-snapshot-9)
* [26.4-pre-1](https://feedback.minecraft.net/hc/en-us/articles/50642841188365-Minecraft-Java-Edition-26-4-Pre-release-1)
* [26.4-pre-2](https://feedback.minecraft.net/hc/en-us/articles/50724936903053-Minecraft-Java-Edition-26-4-Pre-release-2)
* [26.4-pre-3](https://feedback.minecraft.net/hc/en-us/articles/50819767817869-Minecraft-Java-Edition-26-4-Pre-release-3)
* [26.4候选版及快照列表](https://feedback.minecraft.net/hc/en-us/sections/360002267532-Snapshot-Information-and-Changelogs)
* [26.4.1-rc-1](https://feedback.minecraft.net/hc/en-us/articles/51053298222477-Minecraft-Java-Edition-26-4-1-Release-Candidate-1)
