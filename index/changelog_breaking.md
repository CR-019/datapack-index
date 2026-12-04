<script setup>
import int from '../.vitepress/vue/nbt/int.vue'
import byte from '../.vitepress/vue/nbt/byte.vue'
import str from '../.vitepress/vue/nbt/string.vue'
import short from '../.vitepress/vue/nbt/short.vue'
import float from '../.vitepress/vue/nbt/float.vue'
import double from '../.vitepress/vue/nbt/double.vue'
import long from '../.vitepress/vue/nbt/long.vue'
import ns from '../.vitepress/vue/nbt/namespace.vue'
import list from '../.vitepress/vue/nbt/list.vue'
import obj from '../.vitepress/vue/nbt/object.vue'
import homolist from '../.vitepress/vue/nbt/homolist.vue'
import bool from '../.vitepress/vue/nbt/boolean.vue'
</script>

# 破坏性技术更新日志

:::danger 又名“升级你的数据包后什么东西会坏掉”
:::

## 前言
本条目列出所有原版Minecraft各版本更新时所有的破坏性改动，也就是那些如果不加处理会导致数据包或资源包在升级版本后无法正常运行的更新。

请注意大部分条目经过简化，目的仅为提醒读者这项变更的存在。请查阅Wiki以获取详细说明。

改动日志以正式版本为分类条目，降序排列。

::: info
若您在使用Spyglass（大憨批），可以在更新`pack.mcmeta`或`spyglass.json`调整版本后使用`Spyglass: Analyze Project`命令使Spyglass一次性检查项目中的所有文件
:::

## 正文

### 26.4
#### 数据包：
- 世界
  - 蜂蜜块现在视为拥有完整的[支撑结构](https://zh.minecraft.wiki/w/%E5%88%A4%E5%AE%9A%E7%AE%B1#%E6%96%B9%E5%9D%97%E6%94%AF%E6%92%91%E5%BD%A2%E7%8A%B6)。
  - 亡灵生物现在默认免疫<ns t='#is_freezing'/>的伤害类型，但僵尸和骷髅可以在细雪中转换为寒冷变种。
  - 着火的生物现在免疫冰冻。
  - 现在，冒险模式中，玩家无法点燃TNT或使用弹射物破坏方块；非实体发射的弹射物也无法破坏方块。
  - 现在，生物群系的分割会精确到方块，而不是4×4的网格。也因此<cmd c='fillbiome'/>现在可以精确到方块。
- 伤害类型
  - <ns t='generic_kill'/>（即<cmd c='kill'/>的伤害类型）现在默认被加入了<ns t='#bypasses_cooldown'/>。该伤害现在默认无视受伤后伤害免疫。
- NBT
  - 现在从<float t='float'/>类型的字段转换到<int t='int'/>时总会向下取整。
  - 僵尸类生物的<int t='DrownedConversionTime'/>和<int t='InWaterTime'/>标签现在可能不存在。
- 文本组件和数据组件
  - 现在物品的<ns t='lore'/>会自动换行。如果要保持之前的行为，需要额外在<ns t='tooltip_display'/>组件中定义<bool t='split_lines'/>为`false`。
  - 然而，由于[MC-313561](./misc/bugs.html?bug=313561)，在文本组件的<obj t='hover_event'/>的<obj t='show_item'/>中，显示的物品工具栏会无视<bool t='split_lines'/>，总是换行。
- 声音事件
  - 移除了空声音事件<ns t='intentionally_empty'/>。如需要空声音可以尝试以`{sound_id:"",range:0}`代替。
- 杂项
  - 移除了<ns t='item_snowball'/>粒子。
  - 现在服务器会在实体位置同步包发送实体头部的朝向。
- 标签
  1. 重命名或拆分了以下实体类型标签并修改了其内容
    - <ns t='freeze_immune_entity_types'/> -> <ns t='immune_to_freezing'/>。
    - <ns t='ignores_poison_and_regen'/> 拆分为 <ns t='immune_to_poison'/>和<ns t='immune_to_regeneration'/>。
- 世界生成
  1. 多噪声参数列表
    - 现在如果不同的生物群系有相同的偏移值，则其参数列表中的噪声参数不能全部重叠。
  2. 已放置的地物
    - 现在游戏会验证生物群系中已放置的地物在XZ平面内的可能位置。禁止把地物放置到3×3区块以外的位置。
    - <ns t='cuboid'/>放置修饰器的<nbt :i='["i","o"]' t="xz_size"/>和<nbt :i='["i","o"]' t="y_size"/>的数值不会再被游戏隐性增加1。
    - <ns t='fixed_placement'/>放置修饰器的<list t='positions'/>现在禁止为空。
  3. 噪声设置
    - 移除了<nbt :i='["str","o"]' t="default_block"/>字段。现在总是默认为<ns t='air'/>。使用材料规则代替。
  4. 材料规则
    - 现在游戏在应用材料规则前会完全计算完陶瓦岩柱。
#### Brigadier
  - 大幅更改了命令解析器的格式与组成形式。如果没有漏洞，应该不会对命令造成影响。
#### 资源包：
- 着色器
  - Vulkan现在是默认的图形API。
  - 现在主世界天空盒下半部分也会对太阳、月亮和星星等天体应用遮罩
  1. OIT现在使用基于深度分箱的累积代替基于小波的数学运算。
    - 重命名`OIT_COEFF_ATTACHMENT_COUNT`为`OIT_TRANSMITTANCE_TARGET_COUNT`。
    - 移除了`OIT_WAVELET_RANK`和`OIT_COEFF_COUNT`定义。
    - 移除了`OIT_COEFF_COUNT`，以`OIT_NUMBER_OF_DEPTH_BINS`替代。

### 26.3
#### 数据包：
- 通用
  - 数据包的验证变的更加严格了。现在，只要有任意无法解析的JSON文件就会导致整个数据包加载失败，而不是像之前一样静默失败。
  - 所有涉及到方块状态的定义，其原本的<str t="Name"/>和<obj t="Properties"/>字段被重命名为<str t="id"/>和<obj t="properties"/>。
- 命令
  - <cmd c="publish"/>：移除了`gamemode`参数。
  1. 以下命令的返回值被更改为实际受影响的人数而非选择器选择的人数。
    - <cmd c="team"/>，<cmd c="tag"/>，<cmd c="recipe"/>，<cmd c="enchant"/>，<cmd c="effect"/>，<cmd c="clear"/>，以及<cmd c="scoreboard"/>的`player enable`子命令。
  - <cmd c="time"/>，<cmd c="item"/>，<cmd c="fillbiome"/>命令现在如果没有造成任何实际更改会执行失败。
- 数据组件
  - 组件<ns t="swing_animation"/>被分为<ns t="attack_animation"/>和<ns t="interact_animation"/>，分别对应攻击和交互的动画。
  - 移除了<ns t="map_color"/>组件，因为不同的探险家地图现在是不同的物品。
- 文本组件
  - 现在NBT组件最多被解析`64000`次。
- 世界
  1. 探险家地图
    - 删除了原本的探险家地图物品。现在指向不同结构的探险家地图使用不同的物品ID。
    - 探险家地图无法再缩放。
  2. 告示牌与悬挂告示牌
    - 添加了新字段 <bool t="allow_op_features"/>，默认为`false`。为`false`时游戏不会再解析其上的动态文本组件和点击事件。之前就存在的告示牌在升级版本后会自动设置此字段为`true`。
  3. 酿造台
    - <short t="BrewTime"/>和<short t="Fuel"/>类型从<short />**short**更改为<int />**int**。
  4. 熔炉，烟熏炉，和高炉
    - <short t="cooking_time_spent"/>，<short t="cooking_total_time"/>，<short t="lit_time_remaining"/>，和<short t="lit_total_time"/>从<short/>**short**改为<int />**int**。
  5. 饰纹陶罐
    - 现在其方块实体的<obj t="sherds"/>字段从<nbt type="homolist" />**列表**变更为<obj />**复合标签**。内部分别有<nbt :i="['str','o']" t="back"/>，<nbt :i="['str','o']" t="left"/>，<nbt :i="['str','o']" t="right"/>，和<nbt :i="['str','o']" t="front"/>字段定义其各个方向的陶片。
- 物品修饰器
  - 在物品修饰器定义文件中，不允许再使用列表定义多个串联的修饰器，而是需要显式地使用<ns t="sequence"/>修饰器。
  - <str t="function"/>字段被重命名为<str t="type"/>。
  - 移除了<ns t="reference"/>修饰器。需要引用物品修饰器可直接填入要引用的ID。
  - <ns t="set_loot_table"/>修饰器移除了<str t="type"/>字段，并重命名<str t="name"/>为<str t="loot_table_id"/>。
  - <ns t="exploration_map"/>修饰器中的<str t="destination"/>字段现在是必须的，且现在可以使用列表ID而不再只允许标签。这意味着想要获得之前的行为需要额外添加`#`。
- 谓词
  - 在任何使用谓词的地方，不允许再使用谓词列表，只能使用<ns t="all_of"/>谓词。
  - <str t="condition"/>字段被重命名为<str t="type"/>。
  - <ns t="damage_source_properties"/>谓词中，原检测伤害类型标签的<homolist t="tags"/>字段中的<str t="id"/>字段，现在同时接受ID和以`#`开头的标签ID。这意味着，若想要维持之前的行为，需要给所有标签ID加上`#`。
  - 移除了<ns t="reference"/>谓词。需要引用谓词可直接填入要引用的ID。
  - 移除了<ns t="block_state_property"/>谓词，使用<ns t="match_block"/>谓词代替。
- 数值提供器
  - 现在分为了上下文整数提供器和上下文浮点数提供器，分别使用<ns t="context_int_provider"/>和<ns t="context_float_provider"/>注册表。
  - 部分提供器类型，比如<ns t="score"/>或<ns t="binomial"/>，现在只有在整数或浮点数提供器中的一方有定义。想要在另一方使用需要使用<ns t="from_int"/>或<ns t="from_float"/>提供器转换。
  - 在整数提供器中使用<ns t="storage"/>提供器提供<int />**int**以外的数据类型，或是在浮点数提供器使用<ns t="storage"/>提供器提供<float />**float**以外的数据类型现在是未定义行为。
- 进度
  - 现在需要显示（有<obj t="display"/>标签）的根进度必须提供<str t="background"/>，非根进度禁止提供<str t="background"/>。
  - 所有触发器中原有的<nbt :i="['homolist','o']" t="player"/>字段更改为<nbt :i="['str','o']" t="player"/>。接受一个谓词ID，或是一个内联谓词定义。不再接受谓词列表或实体谓词。
  - <ns t="brewed_potion"/>触发器的<str t="potion"/>字段现在检查药水是否匹配<ns t="potion_contents"/>数据组件谓词。
  - <ns t="player_generates_container_loot"/>触发器的<str t="loot_table"/>字段被重命名为<ns t="loot_tables"/>。
  - <ns t="crafter_recipe_crafted"/>，<ns t="recipe_crafted"/>，和<ns t="recipe_unlocked"/>触发器的<str t="recipe_id"/>字段被重命名为<nbt :i="['str','homolist']" t="recipes"/>。
  - <ns t="slide_down_block"/>触发器的<str text="block"/>字段被重命名为<nbt :i="['str','homolist']" t="blocks"/>。
- 战利品表
  1. 重命名<homolist t="conditions"/>为<nbt :i="['str','o']" t="condition"/>，<homolist t="functions"/>为<nbt :i="['str','o','homolist']" t="modifier"/>。
    - 如上“谓词”部分所述，<nbt :i="['str','o']" t="condition"/>不再允许使用谓词列表。想要检查多个谓词必须使用<ns t="all_of"/>。
  - <ns t="tag"/>抽取类型中的<str t="name"/>重命名为<nbt :i="['str','homolist']" t="items"/>。
- 配方
  - 熔炉，烟熏炉，高炉，和篝火配方的<int t="cookingtime"/>不再根据工作方块的不同而变化。现在默认的<int t="cookingtime"/>被统一为200。不同方块的速度差异现在由数据组件和数值提供器决定。
- 魔咒
  - 现在当亡灵生物的装备因保护其免受阳光伤害而消耗耐久度时，装备上的魔咒可以正常发挥作用。
  - 由于方块状态提供器的更改，<ns t="replace_block"/>和<ns t="replace_disk"/>魔咒效果受到了影响。见下**世界生成/方块状态提供器**部分。
- 世界生成
  - 原本**已配置的地物**<ns t="worldgen/configured_feature"/>和**已配置的雕刻器**<ns t="worldgen/configured_carver"/>注册表被重命名为**地物**<ns t="worldgen/feature"/>和**雕刻器**<ns t="worldgen/carver"/>。
  - 方块状态提供器
     1. 大部分方块提供器类型ID被重命名：
       - <ns t="simple_state_provider"/> -> <ns t="simple"/>。同时如上所述，其中的<str t="Name"/>和<obj t="Properties"/>字段被重命名为<str t="id"/>和<obj t="properties"/>
       - <ns t="rotated_block_provider"/> -> <ns t="rotated"/>。
       - <ns t="weighted_state_provider"/> -> <ns t="weighted"/>
       - <ns t="randomized_int_state_provider"/> -> <ns t="randomized_int"/>
       - <ns t="noise_provider"/> -> <ns t="noise"/>
       - <ns t="dual_noise_provider"/> -> <ns t="dual_noise"/>
       - <ns t="noise_threshold_provider"/> -> <ns t="noise_threshold"/>
       - <ns t="rule_based_state_provider"/> -> <ns t="rule_based"/>
  - 雕刻器
     - 移除了<obj t="config"/>字段。原本<obj t="config"/>的内容整体向上一层移动到根标签中。
     - 移除了<obj t="debug_settings"/>字段。
     - 移除了<nbt :i="['str','homolist']" t="replaceable"/>字段。现在雕刻器会覆盖任何方块。
     - 移除了<obj t="lava_level"/>字段。液体现在总是由噪声设置控制。
     - 在洞穴和峡谷雕刻器中，<nbt :i="['f','o']" t="yScale"/>字段被分别重命名为<nbt :i="['f','o']" t="room_vertical_radius_multiplier"/>和<nbt :i="['f','o']" t="y_scale"/>。
  - 地物
    - 移除了<obj t="config"/>字段。原本config的内容整体向上一层移动到根标签中。
    - 地物类型<ns t="desert_well"/>被移除。现在沙漠水井使用<ns t="template"/>类型。
    - 以下地物类型被移除：<ns t="coral_mushroom"/>，<ns t="kelp"/>，<ns t="seagrass"/>，<ns t="sea_pickle"/>，<ns t="nether_forest_vegetation"/>，<ns t="twisting_vines"/>，和<ns t="weeping_vines"/>。
    - 地物类型<ns t="basalt_columns"/>重命名为<ns t="stepped_column_cluster"/>，字段<nbt :i="['i','o']" t="reach"/>重命名为<nbt :i="['i','o']" t="column_reach"/>。
    - 地物类型<ns t="basalt_pillar"/>重命名为<ns t="single_block_pillar"/>，且现在需要额外的字段，可定义更自由的内容。
    - 地物类型<ns t="glowstone_blob"/>重命名为<ns t="random_neighbor_spread"/>，且现在需要额外的字段，可定义更自由的内容。。
  - 已放置的地物
    - <ns t="random_offset"/>被移除，以<ns t="offset"/>取代。
  - 噪声设置
    - 整体变更了噪声设置的定义格式，[详见wiki](https://zh.minecraft.wiki/w/%E5%99%AA%E5%A3%B0)。
  - 噪声
    - 现在使用<float />**float**而不是<double />**double**计算。
    - 整体变更了噪声的定义格式，[详见wiki](https://zh.minecraft.wiki/w/噪声设置)。
  - 密度函数
    - 现在使用<float />**float**而不是<double />**double**计算。
    - 大幅修改了多个密度函数，[详见wiki](https://zh.minecraft.wiki/w/密度函数)。
  - 生物群系
    - 移除了<obj t="spawners"/>，<obj t="​spawn_costs"/>，和<float t="​creature_spawn_probability"/>字段。它们现在由环境属性决定。
- 环境属性
  - <ns t="gameplay/bed_rule"/>的<bool t="explodes"/>字段被重命名为<bool t="destroy_on_use"/>。
- 标签
  - 移除了以下标签
    - `block/overworld_carver_replaceables`，`block/nether_carver_replaceables`。因为雕刻器现在可以覆盖任何方块。
    - `item/brewing_fuel`。因为添加了新的物品组件<ns t="brewing_fuel"/>。
  - 重命名以下结构标签
    - `#on_woodland_explorer_maps` → `#on_woodland_mansion_maps`
    - `#on_ocean_explorer_maps` → `#on_ocean_monument_maps`
    - `#on_jungle_explorer_maps` → `#on_jungle_pyramid_maps`
    - `#on_swamp_explorer_maps` → `#on_swamp_hut_maps`
    - `#on_trial_explorer_maps` → `#on_buried_trial_chambers_maps`
- 杂项
  - 盔甲纹饰材料定义格式
    - <str t="asset_name"/>字段被删除，以<str t="palette"/>代替。现在使用调色板而非纹理。
    - 移除了<obj t="override_armor_assets"/>字段，因为功能被资源包的盔甲纹理代替。
  - 村民交易定义格式
    - <nbt :i="['o','homolist']" t="given_item_modifiers"/>重命名为<nbt :i="['o','homolist']" t="given_item_modifier"/>。

#### 资源包：
- 纹理
  - 更改了焦骸的纹理。
  - 更改了地图和探险家地图的纹理。
  - 由于漏洞[MC-309623](./misc/bugs.html?bug=309623)，盔甲纹饰无法再使用动态纹理。
- 着色器
  - 移除了`core/text_background.fsh`和`​core/text_background.vsh`核心着色器。
  - 移除了`OIT_FORCE_ZERO_DEPTH`定义项。
  - 现在纹理采样逻辑从`core/terrain.fsh`独立到`include/texture_sampling.glsl`。
  - 移除了不再使用的透明后处理管线`post_effect/transparency.json`和`shaders/post/transparency.fsh`。
  - 引入了大量关于OIT的定义。[查看受到影响的着色器](https://zh.minecraft.wiki/w/Java%E7%89%8826.3#%E5%B8%B8%E8%A7%84_2:~:text=%E6%89%80%E6%9C%89%E7%9D%80%E8%89%B2%E5%99%A8%E3%80%82-,%E5%8F%97%E5%BD%B1%E5%93%8D%E7%9A%84%E7%9D%80%E8%89%B2%E5%99%A8,-%EF%BC%9A)。
  - `terrain.vsh`和`terrain.fsh`着色器被重构以支持multi-draw。
  - 重命名
    - `core/rendertype_clouds.vsh` -> `core/clouds.vsh`
    - `core/rendertype_clouds.fsh` -> `core/clouds.fsh`
    - `ore/rendertype_world_border.vsh` -> `core/world_border.vsh`
    - `core/rendertype_world_border.fsh` -> `core/world_border.fsh`
- 物品模型映射
  - 移除了<ns t="map_color"/>着色来源，因为不同探险家地图现在是独立的物品（见上）。
- 模型
  - 移除了<bool t="shade"/>字段。若要保持旧版`"shade": false`的行为，需要定义`"shade_direction_override": "up"`。

### 26.2
#### 数据包：
- 世界
  - 床不再是方块实体。
  - 疣猪兽现在会在和平难度下消失。
  - 猪灵现在可以在和平难度下生成。
  - 幼年体的犰狳、疣猪兽和僵尸僵尸疣猪兽、美西螈，骆驼、鸡、牛和哞菇、海豚、猫和豹猫、狐狸、蜜蜂、山羊、快乐恶魂、熊猫、猪、北极熊、绵羊、鱿鱼、狼、炽足兽、猪灵、所有僵尸变种、和鹦鹉螺的碰撞箱，视线高度和乘客高度有所变更。请[以Wiki为准](https://zh.minecraft.wiki/w/Java版26.2#更改)。
- 粒子
  - 现在，当粒子过多时，游戏不会丢弃新的粒子，而是会随机选择渲染粒子。
- 命令
  - <cmd c="advancement"/>命令的文本输出有所变化。
  - <cmd c="team"/>中的队伍颜色参数现在严格需要小写下划线的形式（`dark_blue`而不能是`DarkBlue`）。
- 游戏内容
  - 在极限模式世界中以旁观模式重生不再会关闭游戏规则`spectators_generate_chunks`。
- 标签
  - 重命名方块标签`#concrete_powder` -> `#concrete_powders`。
  - 将方块标签`#mineable/pickaxe`和`​#happy_ghast_avoids`中的滴水石锥替换为`#speleothems`。
  - 实体类型标签`#cannot_be_pushed_onto_boats`中加入了硫方怪。
- NBT
  - 生物的<int t="HurtByTimestamp"/>变更为<int t="ticks_since_last_hurt_by_mob"/>。记录距离上次受伤时长而不是时间戳。
  - <ns t="charged_projectiles"/>数据组件现在只接受最多1024个物品堆叠。
- 谓词
  - 实体谓词<ns t="entity_properties"/>中的所有字段均被拓展为类似数据组件的形式。
    - 这意味着顶层字段名现在是命名空间ID的形式（<obj t="effects"/> -> <ns t="minecraft:effects"/>，可省略minecraft）。
    - 实体子谓词<obj t="type_sepcific"/>被移动到顶层（`"type_sepcific":{"minecraft:lightning":{...}}` -> `"minecraft:type_specific/lightning":{...}`）。
    - 重命名<str t="type"/> -> <ns t="minecraft:entity_type"/>。
- 世界生成
  - 已配置的地物
    - 破坏性地重命名并/或修改了以下地物。请以Wiki为准
      - <ns t="pointed_dripstone"/> -> <ns t="speleothem"/>
      - <ns t="dripstone_cluster"/> -> <ns t="speleothem_cluster"/>
      - <ns t="large_dripstone"/>
      - <ns t="tree"/>
      - <ns t="multiface_growth"/>
  - 处理器列表
    - <ns t="block_rot"/>现在会评估上一个方块处理器链处理后的方块状态，而不是总是使用结构的原始方块。
  - 密度函数
    - 移除了<ns t="weird_scaled_sampler"/>，由新加入的<ns t="interval_select"/>取代。

#### 资源包：
- 模型
  - 告示牌和悬挂式告示牌现在使用方块模型，而不是内置的实体模型。
- 物品模型映射
  - 移除了特殊模型类型<ns t="bed"/>，<ns t="standing_sign"/>，和<ns t="hanging_sign"/>。
- 纹理
  - <ns t="minecraft:signs"/>和<ns t="minecraft:beds"/>纹理集已被移除。
  - 变更了幼年疣猪兽，幼年僵尸疣猪兽，和幼年白色狐狸的纹理。
- 着色器
  - Minecraft即将完成从OpenGL到Vulkan的迁移。当前版本中同时支持两者，允许玩家自由切换。默认仍使用OpenGL，但它会在不久的将来被完全废弃。
  - 核心着色器`rendertype_text`，`rendertype_text_see_through`，`rendertype_text_intensity`，`rendertype_text_intensity_see_through`，`rendertype_text_background`和`rendertype_text_background_see_through`被`text`和`text_background`替代。

### 26.1
#### 数据包：
- 时间线
  - 增加了必选字段<str t="clock"/>，规定本时间线以哪个世界时钟为准。想要获得原本的行为，应该将<str t="clock"/>定义为<ns t="minecraft:overworld"/>。
- 命令
  - <cmd c="time"/>命令使用的诸如`day`，`night`等选项代表的时间点不再是硬编码的，而是可以在世界时钟中调整。这意味着诸如`time set day`命令的行为可能会被数据包改变。
  - 移除了槽位`villager.*`。现在村民与猪灵的物品栏都可以使用`mob.inventory.*`来访问。
- 配方
  - 部分特殊配方类型都被移除，并以新的，更灵活的配方类型替换。包括<ns t="crafting_special_armordye"/>，<ns t="crafting_special_tippedarrow"/>，<ns t="crafting_special_mapcloning"/>。请[查阅wiki](https://zh.minecraft.wiki/w/?curid=29253)获取详细信息。
  - 以下配方类型的格式被更改为更灵活的形式。包括<ns t="crafting_transmute"/>，<ns t="crafting_special_bannerduplicate"/>，<ns t="crafting_special_bookcloning"/>，<ns t="crafting_decorated_pot"/>，<ns t="crafting_special_firework_rocket"/>，<ns t="crafting_special_firework_star_fade"/>，<ns t="crafting_special_firework_star"/>，<ns t="crafting_special_mapextending"/>，和<ns t="crafting_special_shielddecoration"/>。请[查阅wiki](https://zh.minecraft.wiki/w/?curid=29253)获取详细信息。
  - 同时，部分切石机配方被重命名。
- 文本组件
  - 现在使用`nbt`动态类型时，若<bool t="interpret"/>为`false`，解析的结果不再是扁平的字符串，而是经过颜色高亮的复杂文本。
  - 使用新的字段<bool t="plain"/>可以移除颜色高亮，但解析的结果不是如之前版本一样的扁平字符串。
- 世界
  - 部分幼年生物的碰撞箱发生了变化。包括牛、绵羊、豹猫、哞菇、鱿鱼、发光鱿鱼、僵尸、尸壳、溺尸、猪灵、僵尸猪灵、村民、僵尸村民、猫、鸡、马、狼、猪、兔子、美西螈、骷髅马。
  - 自然生成的僵尸现在有可能拥有比20点更高的生命值。
  - 骆驼尸壳未使用的幼年个体被移除。
  - 村民交易的刷新现在取决于随机序列。
  - 告示牌和旗帜的`rotation`方块属性的默认值从`0`改为`8`。
  - 移除了玩家的NBT标签<bool t="ignore_fall_damage_from_current_explosion"/>。
- 环境属性
  - <ns t="gameplay/turtle_egg_hatch_chance"/>的默认值变更为`0.002`。
- 世界生成
  - 维度类型
    - 加入了字段<str t="gameplay/default_clock"/>指定用于`/time`的默认世界时钟。
    - 加入了字段<bool t="has_ender_dragon_fight"/>控制此维度是否有末影龙战斗。
    - <float t="ambient_light"/>不再能完全控制维度的环境光照。环境光照的视觉部分现在由环境属性的<ns t="visual/ambient_light_color"/>控制
  - 已配置的地物
    - 下列地物类型被重命名
      - <ns t="forest_rock"/> -> <ns t="block_blob"/>, <ns t="ice_spike"/> -> <ns t="spike"/>
    - 移除了<ns t="flower"/>, <ns t="flower_no_bonemeal"/>, 和<ns t="random_patch"/>地物类型。
    - <ns t="tree"/>地物的字段<bool t="force_dirt"/>和<nbt :i="['str','o']" t="dirt_provider"/>合并为<nbt :i="['str','o','ns']" t="below_trunk_provider"/>。
- 魔咒
  - <ns t="post_piercing_attack"/>组件默认不再检查玩家的饥饿度等级。
- 标签
  - 部分标签被重命名：
    - `#dry_vegetation_may_place_on` → `#supports_dry_vegetation`
    - `#bamboo_plantable_on` → `#supports_bamboo`
    - `#small_dripleaf_placeable` → `#supports_small_dripleaf`
    - `#big_dripleaf_placeable` → `#supports_big_dripleaf`
    - `#mushroom_grow_block` → `#overrides_mushroom_light_requirement`
    - `#snow_layer_can_survive_on` → `#support_override_snow_layer`
    - `#snow_layer_cannot_survive_on` → `#cannot_support_snow_layer`
  - `#dyeable`物品标签已被移除。
  - `#dirt`方块标签现在仅包含泥土、砂土和缠根泥土。
  - 向方块标签`#flower_pots`中加入了金蒲公英盆栽。
  - 向方块标签`#small_flowers`、物品标签`#piglin_loved`和`​#small_flowers`中加入了金蒲公英。
- 音效格式
  - 狼音效变种定义格式将之前所有字段移动到`adult_sounds`内，并加入了`baby_sounds`表示幼年狼的音效。
- 测试环境定义格式
  - 将`time_of_day`替换为`clock_time`。新增必选字段`clock`以提供一个世界时钟的ID。
- 存储
  - 游戏世界的文件夹存档格式与`level.dat`的格式发生了重大改变，这意味着新版本的地图将无法在旧版本加载。`level.dat`内不再存储一份玩家数据，而是仅存储玩家的UUID以引用玩家数据文件。请查阅[wiki: Java版存档格式](https://zh.minecraft.wiki/w/?curid=9268)和[wiki：存档基础数据存储格式](https://zh.minecraft.wiki/w/?curid=124403)获取详细信息。

#### 资源包：
- 纹理与模型
  - 大量的幼年生物的纹理与模型更改。包括驴、骡、海龟、蜜蜂、狐狸、犰狳、北极熊、羊驼、熊猫、疣猪兽、僵尸疣猪兽、嗅探兽、牛、绵羊、豹猫、哞菇、鱿鱼、发光鱿鱼、僵尸、尸壳、溺尸、猪灵、僵尸猪灵、村民、僵尸村民、猫、鸡、马、狼、猪、山羊、兔子、美西螈、骆驼、海豚、炽足兽、僵尸马、骷髅马、和行商羊驼。
  - 幼年狼或猪身上的狼铠或鞍不再渲染。
  - 移除了`demo_background.png`，改为使用精灵图`popup/background.png`。
  - 有极其多的纹理被重命名或移动。请见[Wiki的本表格](https://zh.minecraft.wiki/w/Java%E7%89%8826.1#%E6%95%B0%E6%8D%AE%E7%94%9F%E6%88%90%E5%99%A8:~:text=%E7%9A%84%E8%BE%93%E5%87%BA%E6%96%87%E4%BB%B6%E3%80%82-,%E5%AE%9E%E4%BD%93%E7%BA%B9%E7%90%86,-%E9%87%8D%E5%91%BD%E5%90%8D%E4%BA%86)。
- 声音
  - 部分幼年生物现在使用与成年生物独立的音效。包括猫、鸡、马、猪、狼。
- 着色器
  - 绊线的纹理现在使用`alpha cutout`渲染，不再是透明的。
  - `lightmap.fsh`被大幅修改。
  - `core/rendertype_item_entity_translucent_cull`被移除，由`core/entity`取代。
  - `core/rendertype_entity_alpha`和`core/rendertype_entity_decal`被移除，改为`core/entity`实现的DISSOLVE标志。
  - 移除了`core/rendertype_translucent_moving_block`，以支持`core/block`。
  - UI和世界中的物品渲染现在由`core/entity`拆分到新着色器`core/item`。
- 物品模型映射
  - 部分模型类型现在拥有了新增的<obj t="transformation"/>字段，类似展示实体，可以对模型做变换。因此，部分特殊类型的变换现在不再是硬编码的，而是需要在物品模型映射中指定。
    - 包括`bed`, `banner`, `conduit`, `copper_colem_statue`, `head`, `player_head`, `shulker_box`, `shield`, `trident`, `standing_sign`, `hanging_sign`
  - `bed`模型现在只渲染一半的床，可以使用`part`字段控制显示哪一半。为了显示完整的床需要将两个模型拼接起来。
  - `shulker_box`模型移除了`orientation`字段。

### 1.21.11
#### 数据包：
- 命令
  - <cmd c="worldborder"/>的时间参数现在默认使用游戏刻作为单位。
  - 现在世界边界由游戏刻而不是现实时间控制。
  - 所有的游戏规则现在使用命名空间ID。所有的原ID被重命名为snake_case。部分游戏规则的含义发生反转。部分游戏规则的值域现在有额外限制。请[查阅Wiki](https://zh.minecraft.wiki/w/?curid=19184#%E6%B8%B8%E6%88%8F%E8%A7%84%E5%88%99%E5%88%97%E8%A1%A8)。
- NBT
  - 移除了`AngerTime`，以`anger_end_time`取代，表示生物从哪刻起不再愤怒。
  - `AngryAT`重命名为`angry_at`。
- 数据组件
  - `consumable`组件的`animation`字段中，原有的`spear`动画重命名为`trident`。加入了新的`spear`动画。
  - `intangible_projectile`组件现在有工具栏提示。
- 标签
  - 重命名物品标签`#enchantable/sword` → `#enchantable/sweeping`。
  - 以下生物群系标签被新的环境属性取代，故移除
    - `#snow_golem_melts`，`#increased_fire_burnout`，`#plays_underwater_music`，`#has_closer_water_fog`。
- 物品修饰器
  - `filter`修饰器中，将`modifier`替换为`on_pass`和`on_fail`两个字段，分别在测试成功和失败时执行。
- 世界生成
  - 维度类型和生物群系中的以下字段被移动到新的环境属性选项中
    - `ultrawarm`，`bed_works`，`respawn_anchor_works`，`cloud_height`，`piglin_safe`，`has_raids`，`natural`，`fog_color`，`water_fog_color`，`sky_color`，`particle`，`ambient_sound`，`music`，`music_volume`。
  - 维度类型的`effects`被移除，由`skybox`和`cardinal_light`取代。
  - 维度类型的`fixed_time`被重置为`has_fixed_time`，新字段为布尔值，默认为`false`。基于时间的效果现在由环境属性指定。
- 杂项
  - 测试环境定义格式中，`game_rules`的`bool_rule`和`int_rule`字段已被`rules`取代。
  - 对话框不同的主体元素（`Body`）之间的间距略有增加

#### 资源包：
- 模型和纹理
  - 静止的水和熔岩的纹理现在硬编码为`minecraft:block/water_still`和`minecraft:block/lava_still`
  - 新增了`items`纹理集，包含所有物品的纹理。同一个物品模型所使用的纹理必须全都来自于`items`或全都来自于`blocks`。
- 着色器
  - 加入了`ChunkSection`，被`terrain.vsh`使用，替代了`DynamicTransforms`。

### 1.21.9
#### 数据包：
- 世界
  - 出生点区块不再被强加载。
  - 移除了`spawnChunkRadius`游戏规则，因为不再有出生点区块的概念。
  - 每个世界的世界边界现在各自独立。
  - 飞行中的末影珍珠以及活跃的传送门现在会加载区块。
  - 方块“铁链”的ID重命名：`minecraft:hain` -> `minecraft:iron_chain`
- 命令
  - `/test pos [<var>]`现在搜索半径由200格更改为250格。`/test clearall [<radius>]`的默认值更改为250格。
  - <cmd c="summon"/>在和平难度下尝试召唤无法在和平难度生成的敌对生物会执行失败。
  - <cmd c="setworldspawn"/>和<cmd c="spawnpoint"/>的`<angle>`参数被替换为可选参数`<rotation>`，可以在设置玩家重生时面朝的垂直角度。
  - <cmd c="setworldspawn"/>现在不止可以在主世界中执行。服务端会在世界出生点执行命令，即使出生点不在主世界。
- 文本组件
  - 现在尝试使用`run_command`执行<cmd c="say"/>、<cmd c="me"/>、<cmd c="msg"/>、<cmd c="tell"/>、<cmd c="w"/>、<cmd c="teammsg"/>和<cmd c="tm"/>这类署名命令会弹出提示窗，允许玩家复制命令手动执行。
- 数据组件
  - `block_attacks`组件，受到为0的伤害现在不会触发抵挡行为，不会进入冷却，也不会因抵挡而受到击退。
  - `profile`组件现在有静态和动态两种行为
    - 静态：当此组件具有`properties`、同时具有`name`和`id`字段亦或上述两字段均无时。
      - 将会永久按照生成时的档案。展示的皮肤会在组件创建时冻结。
    - 动态：`name`和`id`字段只有其一时。
      - 将会动态解析为最近的数据。会展示目标当前的皮肤。
    - 旧版世界中的头颅会优先转换为动态形式。
- NBT
  - 玩家的`respawn`中的`angle`重命名为`yaw`。
#### 资源包：
  - 着色器
    - 移除了`core/blit_screen.vsh`、`​post/blit.vsh`、`​post/blur.vsh`、`​post/invert.vsh`、`​post/sobel.vsh`和`​post/screenquad.vsh`，并由`core/screenquad.vsh`替代。
    - 移除了`core/position_color_lightmap.vsh/fsh`和`core/position_color_tex_lightmap.vsh/fsh`。
    - 用于后处理效果、亮度图生成和全屏位块传输的顶点着色器不再传递`Position`属性，而须通过`gl_VertexID`分配顶点坐标。
    - 修改了`core/terrain.vsh`中函数`minecraft_sample_lightmap`中UV计算的部分。
    - 所有着色器的版本已经从`150`提升至`330`
#### pack.mcmeta
- 格式
  - 现在版本号包含一个主要版本号和一个次要版本号。
  - 弃用了`supported_formats`。
  - 加入了必选字段`min_format`和`max_format`规定支持的版本。
    - 格式为`[主版本号，次版本号]`。若只填入一个整数则等价于`[主版本号, 0]`。
  - `pack_format`现在是可选的。


::: warning 本文1.21.6以前的部分内容翻译自[misode的“技术性更新日志”页面](https://misode.github.io/changelog)
:::

### 1.21.6
#### 数据包：
- 文本组件
  - 现在使用`run_command`执行命令时，若执行的命令需要1级或更高的权限，将会展示弹窗提示玩家二次确认。
- NBT
  - 药水效果云的`Particle`被重命名为`custom_particle`。使用`entity_effect`和`tinted_leaves`粒子时，颜色不再从药水中继承。
- 标签
  - 重命名以下方块标签
    - `#plays_ambient_desert_block_sounds` → `#triggers_ambient_desert_sand_block_sounds`
- 数据组件
  - `painting/variant`组件不再接受内联。
#### 资源包：
- 纹理
  - 移除了`mob_effects`纹理集。其中的纹理移动至`gui`纹理集中。
- 模型
  - 现在在物品模型映射中，若物品在GUI中的大小大过一个格子，需要添加`"oversized_in_gui": true`，否在会在格子边缘被裁断。
- 声音
  - 重命名`block.sand.wind`为`block.dry_grass.ambient`。
- 着色器
  - 所有的内置uniform都改为统一变量块而不再是松散的。后处理着色器现在接受统一变量块。
- 杂项
  - 玩家头颅物品模型不再从`profile`数据组件中读取纹理。加入了新的player_head模型类别以渲染`profile`的纹理。

### 1.21.5
#### 数据包：
- SNBT格式
  - 整数现在可以以`0`开始。
  - 不再允许使用科学计数法（如`1e1000`）表示数字。
- NBT
  - `ArmorItems`，`HandItems`，和`body_armor_item`被合并为了`equipment`，包含所有槽位的物品。
  - `ArmorDropChances`，`HandDropChances`，以及`body_armor_drop_chance`被合并为了`drop_chances`。
    - 这是一个复合标签，内含各个槽位的掉落概率。
  - `Pos`，`Motion`，和`Rotation`列表现在必须有正确数量的元素。
  - 重命名`FallDistance`为`fall_distance`且类型更改为`double`。
  - 矿车类实体的`CustomDisplayTile`被移除。`DisplayState`总是可以设置展示的方块。`DisplayOffset`不再需要有自定义的展示方块才能生效。
  - 物品展示框，荧光物品展示框，和栓绳结的`TileX`，`TileY`，和`TileZ`被合并为`block_pos`。
  - 恼鬼的`LifeTicks`重命名为`life_ticks`，`BoundX`，`BoundY`，和`BoundZ`被合并为`bound_pos`。
  - 海龟的`HasEgg`重命名为`has_egg`，`HomePosX`，`HomePosY`，和`HomePosZ`被合并为`home_pos`，`TravelPos<X|Y|Z>`被移除。
  - 海豚的`TreasurePosX`，`TreasurePosY`，和`TreasurePosZ`被移除。
  - 幻翼的`Size`重命名为`size`，`AX`，`AY`，和`AZ`被合并为`anchor_pos`。
  - 多个实体的`SleepingX`，`SleepingY`，和`SleepingZ`被合并为`sleeping_pos`。
  - 玩家实体NBT
    - `enteredNetherPosition`重命名为`entered_nether_pos`，且现在为3个`double`组成的列表。
    - `SpawnX`，`SpawnY`，`SpawnZ`，`SpawnAngle`，`SpawnDimension`，和`SpawnForced`标签合并为`respawn`。
- 命令
  - `/setblock`和`/fill`命令现在不会更改方块实体数据，除非特别地使用`{...}`指定。
    - 想要清空方块实体的数据，必须指明`{}`。
    - 只要在命令执行前后有方块的状态或数据变更，就视为执行成功。
- 标签
  - 重命名以下方块标签
    - `#dead_bush_may_place_on` → `#dry_vegetation_may_place_on`
- 文本组件
  - 文本组件现在在所有命令中使用SNBT格式。在JSON文件中使用JSON格式。
  - `hoverEvent`和`clickEvent`，以及它们的子项被重命名。
- 谓词
  - 实体谓词新增了`components`用于匹配实体组件。下列`type_specific`实体子谓词已被移除并挪入`components`中
    - `axolotl`, `fox`, `mooshroom`, `rabbit`, `horse`, `llama`, `villager`, `parrot`, `salmon`, `tropical_fish`, `painting`, `cat`, `frog`, `wolf`, `pig`, 以及`sheep`的`color`项。
- 数据组件
  - 重命名`weapon`组件的`damage_per_attack`为`item_damage_per_attack`。
  - `hide_additional_tooltip`和`hide_tooltip`组件被移除。多个组件中的`show_in_tooltip`项也被移除。现在统一由新组件`tooltip_display`管理。
- 配方
  - `smithing_trim`配方类型的`base`，`template`，和`addition`现在是必选的。
  - `crafting_transmute`配方类型的`base`现在是必选的。
- 进度
  - `background`现在使用命名空间ID而不再使用带`.png`路径的绝对路径。
- 世界生成
  - `patch_pumpkin`和`patch_sugar_cane`的生成顺序被调换。
- 杂项
  - 槽位`horse.saddle`重命名为`saddle`且任何生物都拥有。
  - 盔甲纹饰定义不再有`item`。现在这由配方决定。
  - `tinted_leaves`粒子现在需要`color`提供颜色。
  - 猪变种定义格式的`texture`重命名为`assets_id`。
  - 狼变种定义格式`angry_texture`， `tame_texture，` `wild_texture`合并为`assets`。
  - 各生物变种格式的`biome`重命名为`spawn_conditions`，且可以根据更多条件决定生成。
  - 实体`potion`独立为`splash_potion`和`lingering_potion`两个实体。

#### 资源包：
- 纹理
  - 以下纹理的命名空间ID变更
    - `entity/pig/pig_saddle.png` → `entity/equipment/pig_saddle/saddle.png`
    - `entity/strider/strider_saddle.png` → `entity/equipment/strider_saddle/saddle.png`
    - `.../cow` → `.../temperate_cow`
    - `.../pig` → `.../temperate_pig`
    - `entity/chicken.png` → `entity/chicken/temperate_chicken.png`
  - 以下纹理的大小变化
    - `temperate_cow`
    - `temperate_pig`
    - `red_mooshroom`
    - `brown_mooshroom`
  - 以下纹理被从原本的纹理文件中分离为单独的文件
    - `entity/camel/camel.png` → `entity/equipment/camel_saddle/saddle.png`
    - `entity/horse/horse_<variant>.png` → `entity/equipment/horse_saddle/saddle.png`
    - `entity/horse/donkey.png` → `entity/equipment/donkey_saddle/saddle.png`
    - `entity/horse/mule.png` → `entity/equipment/mule_saddle/saddle.png`
    - `entity/horse/horse_skeleton.png` → `entity/equipment/skeleton_horse_saddle/saddle.png`
    - `entity/horse/horse_zombie.png` → `entity/equipment/zombie_horse_saddle/saddle.png`
- 模型
  - 牛和蘑菇牛的模型多了个鼻子。
- 声音
  - 移除了`entity.wolf.howl`。
  - 原本的狼的音效被移动到了classic文件夹下。
- 着色器
  - 核心和后处理着色器不再使用任何JSON文件定义。
  - 删除了着色器中的`program`，以`vertex_shader`和`fragment_shader`替代。`<namespace>:<path>`会被解析为`assets/<namespace>/shaders/<path>.<vsh|fsh>`
  - 在每个`uniform`，`type`现在是必选的。接受任意的`int`，`ivec3`，`float`，`vec2`，`vec3`，`vec4`，和`matrix4`。

### 1.21.4
#### 数据包：
- 命令
    - `trial`粒子加入必选字段`duration`;
- NBT
    - 修改了TNT矿车的NBT
      - 将`TNTFuse`重命名为`fuse`；
    - `custom_model_data`组件更改为复合标签，`set_custom_model_data`修饰器同步更新；
- 数据包其他组分
    - 移除了`#trim_templates`物品标签。
    - 移除了`trim_material`注册表中的`item_model_index`字段；
    - `equippable`组件中的`model`字段现已重命名为`asset_id`。

#### 资源包：
- <p style="font-size:28px">引入新格式以描述[物品模型](https://zh.minecraft.wiki/w/%E6%A8%A1%E5%9E%8B#%E7%89%A9%E5%93%81%E6%A8%A1%E5%9E%8B)；</p>
- `toast/system`精灵图外观现在已更新至使用标准九宫格划分方式；
- `toast/tutorial`精灵图现在被缩放为更高的弹窗；
- `advancements/box_obtained`和`advancements/box_unobtained`GUI纹理现在使用九宫格划分方式变换尺寸；
- 与物品栏中盔甲槽一类的空槽位纹理现已从`item`移动到`gui/sprites/container/slot`目录，并重命名；
- 织布机、酿造台、马和羊驼物品栏GUI中的空槽位精灵图现已从背景拆分并移动；

### 1.21.2
#### 数据包：
- 命令
  - 栓绳结，浮漂和闪电不再能通过`/ride`骑乘；
  - 属性id不再有`generic.`，` player.`，`zombie.`前缀；
- NBT
  - 重命名`fire_resistant`物品组件为`damage_resistant`，并加入`types`字段；
  - `potion_contents`物品组件加入`custom_name`字段；
  - 将船和箱船的实体类型拆分为每种纹理独立实体；
  - 容器方块实体的`Lock`字段被重命名为`lock`，并支持物品谓词；
- 数据包组分
  - 进度
    - 重命名`killed_by_crossbow`判据为`killed_by_arrow`;
  - 附魔
    - 重命名附魔类型`damage_item`为`change_item_damage`，并支持负值；
  - 战利品表、谓词、物品修饰器
    - 移除战利品表`empty`;
    - 移除了`minecraft:boat`实体子谓词；
  - 配方
    - 配方原料格式修改
      - `{ "item": "<item id>" }` 修改为 `"<item id>"`
      - `{ "tag": "<tag id>" }` 修改为 `"#<tag id>"`
      - 列表格式不再支持tag
  - 世界生成
    - 移除了雕刻器类型carvers，现在可直接列出雕刻器;


#### 资源包：
- 纹理
  - 所有与装备相关的纹理现移动到了`textures/entity/equipment`的子目录中。
- 着色器
  - `rendertype_entity_glint_direct`重命名为`rendertype_entity_glint`；
  - `rendertype_entity_translucent_cull`重命名为`rendertype_item_entity_translucent_cull`；
  - 用于后处理效果的程序定义（`assets/<命名空间>/shaders/program/<名称>.json`）现与核心着色器定义（`assets/<命名空间>/shaders/core/<名称>.json`）一致化
    - 移除了没有实际作用的`blend`字段。
    - 移除了`attributes`字段，其顶点属性`Position`将永被绑定。
    - `Uniform`现与为核心着色器提供的`Uniform`合并，其中`Time`被重命名为`GameTime`；
  - 现在后处理管线程序由`assets/<命名空间>/shaders/post移动到assets/<命名空间>/post_effect`。
  - 后处理管线使用的顶点和片段着色器现由`assets/<命名空间>/shaders/program`移动到`assets/<命名空间>/shaders/post`。
  - 后处理渲染过程`name`现被重命名为`program`，且需要命名空间ID。

### 1.21

[我的世界 JE1.21 数据包文件夹名称改变](https://www.bilibili.com/opus/942372286438047753)

#### 数据包：
- NBT:
  - 移除了箭类实体的 `ShotFromCrossbow` 字段
- 数据包组分
  - 战利品表、谓词、物品修饰器
    - 诸如谓词的entity键的值重命名
      - `killer` -> `attacker`
      - `direct_killer` -> `direct_attacker`
      - `killer_player` -> `attacking_player`
    - 谓词中的 `enchantment` 字段重命名为 `enchantments` ；
    - 重命名`random_chance_with_looting` 条件为`random_chance_with_enchanted_bonus`，并修改如下字段
      - 移除`looting_multiplier`字段；
      - `chance` 现在为等级依赖函数；
      - 加入`enchantment`字段；
    - 加入`enchantment_active_check`条件；
    - 重命名 `looting_enchant` 函数为 `enchanted_count_increase` ，并加入  `enchantment` 字段；
    - 在 `enchant_randomly` 函数下修改如下字段
      - `enchantments` 字段重命名为 `options；`
      - 加入布尔值字段 `only_compatible` ；
    - `enchant_with_levels` 函数下修改
      - 移除了 `treasure` 字段；
      - 加入 `options` 字段；
    - `copy_name`函数更改：重命名了字段`source`的枚举值
      - 将`killer`重命名为`attacking_entity`。
      - 将`killer_player`重命名为`last_damage_player`

### 1.20.5

#### 数据包：

- 命令
  - 最大长度现在为2000000（2百万）字符
- 粒子
  - `/particle`指令格式大幅修改，[详见Wiki](https://zh.minecraft.wiki/w/Java%E7%89%881.20.5-pre1#%E5%B8%B8%E8%A7%84_2)
  - 拆分粒子`gust_emitter`为`gust_emitter_large` 和`gust_emitter_small`
- 属性
  - 重命名属性:
    - generic.block_interaction_range → player.block_interaction_range
    - generic.entity_interaction_range → player.entity_interaction_range
  - 移除属性：`horse.jump_strength`
- 实体和NBT
  - 修改了区域效果云实体的 `Particle` 字段以和命令/世界生成格式一致；
  - 药水箭的`Potion` 和 `custom_potion_effects`字段被合并在`item`标签内;
  - 修改药水效果云的效果字段以与`potion_contents` 组件匹配；
  - 修改旗帜的方块实体字段以和`banner_patterns` 组件匹配；
  - 修改蜂巢的方块实体字段以和`bees` 组件匹配；
  - 移除了部分药水效果在大于127级时产生的反效果行为；
  - 重命名部分方块和实体的NBT字段
    - 位置nbt：`{X:1，Y:2，Z:3}` → `[I;1，2，3]`
    - 蜜蜂: `FlowerPos` and `HivePos` → `flower_pos` and `hive_pos`
    - 蜂巢: `FlowerPos` → `flower_pos`
    - 末影水晶: `BeamTarget` → `beam_target`
    - 可被栓绳牵引的生物: `Leash` → `leash`
    - 袭击生物: `PatrolTarget` → `patrol_target`
    - 末地传送门: `ExitPortal` → `exit_portal`
    - 流浪商人: `WanderTarget` → `wander_target`
- 物品组件
  - <p style="font-size:28px">物品的NBTtags由新的结构化物品组件替代:</p>
    - `Damage:12` -> `damage=12`
    - `RepairCost:12` -> `repair_cost=12`
    - `Unbreakable:1b` -> `unbreakable={}`
    - `Enchantments:[{id:"sharpness"，lvl:2}]` -> `enchantments={levels:{sharpness:2}}`
    - `StoredEnchantments` -> `stored_enchantments`
    - `display:{Name:'"hello"'}` -> `custom_name='"hello"'`
    - `display:{Lore:['"hello"']}` -> `lore=['"hello"']`
    - `CanDestroy:["stone"]` -> `can_break={blocks:"stone"}`
    - `CanPlaceOn:["stone"]` -> `can_place_on={blocks:"stone"}`
    - `display:{color:16711680}` -> `dyed_color={rgb:16711680}`
    - `AttributeModifiers:[]` -> `attribute_modifiers={modifiers=[]}`
    - `Charged:1b，ChargedProjectiles:[{id:"arrow"}]` -> `charged_projectiles=[{id:"arrow"}]`
    - `Items:[]` (bundle) -> `bundle_contents=[]`
    - `display:{MapColor:16711680}` -> `map_color=16711680`
    - `Decorations:[]` (filled map) -> `map_decorations={}`
    - `map:1` -> `map=1`
    - `CustomModelData` -> `custom_model_data`
    - `Potion:"invisibility"，CustomPotionColor:16711680，custom_potion_effects:[]` -> `potion_contents={potion:"invisibility"，custom_color:16711680，custom_effects:[]}`
    - `pages:["hello"]` (book and quill) -> `writable_book_content={pages:["hello"]}`
    - `pages:['"hello"']，title:"Title"，author:"Misode"，generation:1，resolved:1b` (written book) -> `written_book_content={pages:['"hello"']，title:"Title"，author:"Misode"，generation:1，resolved:true}`
    - `Trim={...}` -> `trim={...}`
    - `effects:[]` (suspicious stew) -> `suspicious_stew=[]`
    - `HideFlags` -> split to the different components as well as `hide_additional_tooltip` component
    - `DebugProperty` -> `debug_stick_state`
    - `EntityTag:{...}` -> `entity_data={...}`
    - bucketed mobs data -> `bucket_entity_data={...}`
    - `instrument:"ponder_goat_horn"` -> `instrument="ponder_goat_horn"`
    - `Recipes:[]` (knowledge book) -> `recipes=[]`
    - `LodestonePos`， `LodestoneDimension`， and `LodestoneTracked` -> `lodestone_target={pos:[13，64，-43]，dimension:"the_nether"}`
    - `Explosion` (firework star) -> `firework_exlosion={}`
    - `Fireworks:{Explosions:[]，Flight:1}` (firework rocket) -> `fireworks={explosions:[]，flight_duration:1}`
    - `SkullOwner:{Name:"Steve"}` -> `profile={name:"Steve"}`
    - `BlockEntityTag:{note_block_sound:"ambient.cave"}` -> `note_block_sound="ambient.cave"`
    - `BlockEntityTag:{Base:2}` -> `base_color="magenta"`
    - `BlockEntityTag:{Patterns:[]}` -> `banner_patterns=[]`
    - `BlockEntityTag:{sherds:[]}` -> `pot_decorations=[]`
    - `BlockEntityTag:{Items:[]}` (shulker box) -> `container=[]`
    - `BlockEntityTag:{Bees:[]}` -> `bees=[]`
    - `BlockEntityTag:{Lock:"test"}` -> `lock="test"`
    - `BlockEntityTag:{LootTable:"foo"，LootTableSeed:123}` -> `container_loot={loot_table:"foo"，seed:123}`
    - `BlockEntityTag:{...}` -> `block_entity_data={...}`
    - `BlockStateTag:{...}` -> `block_state={...}`
  - 加入了物品组件`enchantment_glint_override` ;
  - 物品格式`Count`重命名为`count`
- 数据包组分
  - 战利品表
    - Nested lists are no longer supported in loot function lists.
    - 战利品表抽取项loot_table（从提供的嵌套战利品表返回所有物品）现在有以下语法：value可以是
      - 一个命名空间ID，指对另一个战利品表的引用。
      - 完整的战利品表，格式与独立文件的战利品表相同。
  - 谓词
    - 物品谓词修改
      - 移除了 tag 字段，items 字段现在支持标签;
      - potion 字段重命名为 potions;
      - nbt 字段重命名为 custom_data;
    - 方块谓词修改
      - 移除 tag 字段，blocks 字段现在支持标签;
    - 流体谓词`fluid` 重命名为 `fluids`
    - 实体谓词`type`支持标签；
    - 位置谓词修改
      - `biome` 重命名为 `biomes` ，并支持群系标签；
      - `structure` 重命名为 `structures` ，并支持结构标签；
    - 修改物品谓词的`predicates`下的子谓词
      - `durability` -> `damage` 子谓词;
      - `enchantments` -> `enchantments` 子谓词;
      - `stored_enchantments` -> `stored_enchantments` 子谓词;
      - `potions` -> `potion_contents` 子谓词;
      - `custom_data` ->  `custom_data` 子谓词;
  - 物品修饰器
    - 重命名物品修饰器函数
      - `set_nbt` → `set_custom_data`
      - `copy_nbt` → `copy_custom_data`
    - 重命名`/attribute`命令的operation字段
      - `add` → `add_value`
      - `multiply_base` → `add_multiplied_base`
      - `multiply` → `add_multiplied_total`
    - 移除了 `set_contents` 物品修饰器函数中的 `type` 字段，并加入 `component` 字段；
    - 为`set_attributes`物品修饰器函数加入`replace`字段;
    - `set_lore`物品修饰器函数下`replace`字段重命名为`mode`;
    - `set_written_book_pages`函数：`pages`现在是一个JSON对象而不再是一个JSON文本。
  - 配方
    - 配方的产物栏现在支持指定物品组件;
  - 标签
    - 修改
      - 实体标签 `punchable_projectiles` 重命名为 `redirectable_projectile` ；
      - 重命名 `axolotl_tempt_items`为`axolotl_food`;
    - 移除
      - 移除物品标签`tools`
      - 移除实体标签`deflects_arrows` ，`deflects_tridents`
  - 世界生成
    - 用于`worldgen`定义的整数和浮点数提供器不再包装在`type`旁的额外`value`字段中。
#### 资源包：
- 纹理
  - 将地图装饰图标从以前的`map_icons.png`中分离为从`textures/map/decorations`/目录中加载的图集;
- 字体
  - ttf字体提供器的`shift`字段的值现在被限制在-512到512之间；
- 着色器:
  - 后处理着色器 `blur` 重命名为 `box_blur`;
  - 新增`entity_outline_box_blur` 着色器;

### 1.20.3

#### 数据包：
- 命令
  - `/function`命令不再返回执行的命令条数；
  - 游戏规则 `maxCommandChainLength` 现在更严格计数；
- NBT
  - 重命名方块草及其对应物品的注册名，从minecraft:grass重命名为minecraft:short_grass
  - 将三叉戟（实体）的`Trident` 字段重命名为 `item`;
  - TNT实体的nbt数据：`Fuse` 重命名为 `fuse`; 添加 `block_state` 字段；

#### 资源包：
- 纹理
  - `.png`现在是唯一支持的纹理格式；

### 1.20.2

#### 数据包：
- 命令
  - 加入了函数宏，可以在函数中加入宏参数传入函数，以实现动态函数；
  - 可以在一行命令的末尾用反斜杠`\`表示换行，以支持多行单指令，增加可读性；
- 调试
  - 现在命令记忆功能跨存档保存50条，可在游戏文件夹的`command_history.txt`文件中找到；
- NBT
  - 生物NBT的状态效果id由数字id改为命名空间id（字符串）；
  - 许多状态效果相关的实体NBT键名从驼峰格式改为蛇形格式
    * 生物状态效果字段
      * `Id` -> `id`
      * `Ambient` -> `ambient`
      * `Amplifier` -> `amplifier`
      * `Duration` -> `duration`
      * `ShowParticles` -> `show_particles`
      * `ShowIcon` -> `show_icon`
      * `HiddenEffect` -> `hidden_effect`
      * `FactorCalculationData` -> `factor_calculation_data`
    * 药水和药水箭
      * `CustomPotionEffects` -> `custom_potion_effects`
    * 状态效果云和迷之炖菜
      * `Effects` -> `effects`
      * `EffectId` -> `id`
      * `EffectDuration` -> `duration`
    * 哞菇
      * `EffectId` and `EffectDuration` -> `stew_effects`
    * 生物状态效果
    * `ActiveEffects` -> `active_effects`
    * 信标
      * `Primary` -> `primary_effect`
      * `Secondary` -> `secondary_effect`
#### 资源包：
- 纹理
  - 文本编辑框现在是一张位于`widget/text_field`和`widget/text_field_highlighted`的九宫格切分的精灵图。
  - 列表和编辑框的滚动条现在是一张位于`widget/scroller`的九宫格切分的精灵图。
  - `realms`命名空间的纹理被移入`minecraft`命名空间内；
  - 所有含有多个部件贴图的GUI纹理现在都被拆分为单独的贴图，位于`textures/gui/sprites`目录下。
  - `villager2.png`被重命名为`villager.png`
  - 辅助功能、语言和Realms新闻的按钮图标现在是单独的文件，不再各自附于按钮的纹理之上。

### 1.20

#### 数据包：
- 数据包组分
  - 进度
    - `placed_block`， `item_used_on_block`， 和 `allay_drop_item_on_block` 进度触发器下所有字段并入`location` 字段；现在该字段接受战利品表谓词。
  - 战利品表、谓词、物品修饰器
    - 加入`all_of`条件，`alternative`条件重命名为`any_of`。
  - 标签
    - 方块标签`replaceable_plants`拆分为`replaceable`和`replaceable_by_trees`。
  - 世界生成
    - 移除了结构后处理器`rule`的`output_nbt` 字段，新增了`block_entity_modifier `作为替代。
#### 资源包：
- 字体
  - 移除字符提供器`legacy_unicode`;

### 1.19.4

#### 数据包：
- 实体和NBT
  - 加入（方块、物品、文本）展示实体、交互实体；
- 数据包组分
  - 战利品表、谓词、物品修饰器
    - 伤害类型谓词修改，移除了原先判据，改用新的伤害类型数据判定，使用`tags`字段判定；

### 1.19.3

#### 数据包：
- 命令
  - 修改了命令`/publish`的格式；
- 数据包组分
  - 配方
    - 配方文件内加入必选字段`category`；
  - 标签
    - 移除方块标签`overworld_natural_logs`;
  - 世界生成
    - 移除`template_pool`的`name`字段；
#### 资源包：
- 纹理
  - 在`entity/player/(slim|wide)`新增了各默认玩家皮肤；移除了`entity/steve` 和 `entity/alex`；
  - 修改了`gui/container/creative_inventory/tabs`纹理；

### 1.19.1

### 1.19

#### 数据包：
- 命令
  - 猫变种由数字id改为命名空间id；
  - 状态效果`ID`的类型由字节型改为整型；
- 进度
  - 进度触发器`location`，`slept_in_bed`，`hero_of_the_village`和`voluntary_exile`下`location`字段被移入`player.location`位置;
- 战利品表、谓词、物品修饰器
  - 位置谓词字段`feature`重命名为`structure`；
- 世界生成
  - 移除地物`ice_patch`，`ice_patch`并由地物`disk`代替；
  - 树根放置器格式修改
    - `y_offset`重命名为`trunk_offset_y`;
    - 字段`max_root_width`，`max_root_length`，`random_skew_chance`，`can_grow_through`，`muddy_roots_in`，`muddy_roots_provider`移入 `mangrove_root_placement`对象下；
    - 加入字段`above_root_placement`;
  - 地物`glow_lichen`重命名为 `multiface_growth` ;
  - `block_rot`处理器的字段`rottable_blocks`现在需要一个`#`前缀；
  - 移除结构字段`adapt_noise`;
  - 移除密度函数`slide`，由`add`，`mul`，`y_clamped_gradient`代替；
  - 移除噪声设置字段`noise.sampling`，`noise.top_slide`，`noise.bottom_slide`，并移入密度函数;
  - 维度类型不再内联于维度数据中；
  - 移除区块噪声生成器的`seed`字段；
  - 移除密度函数 `terrain_shaper_spline`并移除密度函数`spline`的`min_value`和`max_value`字段；
  - 移除生物群系字段`category`；
  - 将`worldgen/configured_structure_feature`文件夹移入`worldgen/structure`文件夹；

### 1.18.2

#### 数据包：

* 命令
  * `locate`命令现在接受已配置的结构地物ID作为参数而不是结构类型；
  * `locate`命令和`locatebiome`命令现在支持标签作为参数；
* 世界生成
  * 加入结构集JSON文件，取代了噪声字段中的`structures`字段；
  * 移除了噪声设置中的字段`noise_caves_enabled`，`noodle_caves_enabled`；
  * 一些标签字段现在要求在ID前面加上`#`，但是它们暂不接受元素列表
    - `dimension_type`中的`infiniburn`
    - `feature.geode`配置中的`blocks.cannot_replace`和`blocks.invalid_blocks`
    - `feature.vegetation_patch`和`feature.waterlogged_vegetation_patch`配置中的`replaceable`
    - `feature.root_system`配置中的`root_replaceable`
    - `structure_processor.protected_blocks`中的`value`
  * 修改了噪声设置中`structures`的格式；

### 1.18

#### 数据包：
* 命令
  * 移除了记分项、记分板名称、队伍名称的名称长度限制；

* NBT
  * 将刷怪笼的`SpawnPotentials`格式更改为
    `snbt
    {
        weight: <int>,
        data: {
        	entity: {...},
    		custom_spawn_rules: {...}
    	}
    }
    `
  * 将刷怪笼的`SpawnData`字段的内容移动到`SpawnData.entity`；
* 进度
  * 将进度谓词中的`nether_travel`的`entered`重命名为`start_position`，移除了字段`exit`；
* 物品修饰器
  * 现在`set_contents`和`set_loot_table`物品修饰器函数需要`type`字段
* 标签
  * 将方块标签`lava_pool_stone_replaceables`重命名为`lava_pool_stone_cannot_replace`；
* 世界生成
  * 加入用于地物放置的方块谓词；
  * 加入了已放置的地物；
  * 加入了表面规则；
  * 加入噪声JSON数据文件；
  * 移除了地表生成器；
  * 移除了方块放置器；

### 1.17

#### 数据包：

* 命令
  * 加入`/item`命令，取代了`/replaceitem`命令；
  * `/give`命令能给予的物品上限现在是100；
* 进度
  * 在触发器 `effects_changed`中加入条件 `source`；
* 战利品表和谓词
  * 把谓词中的所有物品条件字段的名称从`item`修改为了`items`，所有方块条件字段的名称从`block`修改为了`blocks`；
* 加入了物品修饰器
* NBT
  *  `fireball`的字段 `ExplosionPower`现在是byte而不是int；
  * 史莱姆的字段 `Size`现在上限是126；
  * 药水云的字段 `Radius`现在上限是32；
* 标签
  * 重命名方块标签： `snow_step_sounds` → `inside_snow_step_sounds`
* 方块
  * 铁轨能含水了，水不再破坏铁轨；
  * 将炼药锅拆分为`cauldron`（空的炼药锅）， `water_cauldron`（装水的）和 `lava_cauldron`（装岩浆的）；
  * 重命名 `grass_path` → `dirt_path`，`grimstone `→`deepslate`；
* 实体
  * 加入了`marker`
* 其他
  * 加入了游戏事件；
  * 使用`F3+L`可以生成一份性能报告，储存在 `.minecraft/debug/profiling/`下；
  * 文本组件中的目标选择器组件和NBT组件可以使用字段 `separator`指定分隔符；

#### 资源包：
* 着色器
  * 现在使用OpenGL 3.2渲染，可使用资源包替换原版着色器；
  * 新增资源包目录`shaders/core`和`shaders/include`；
* 其他
  * 制作者名单现在是json格式储存而不是txt；

### 1.16.2

#### 数据包：
- 世界生成
  - 自定义世界生成和维度设置现在在数据包中使用相同的文件夹模式（namespace/<类型>/resource.json），与其他资源保持一致。

### 1.16

#### 数据包：

- 命令
  - 属性命名由驼峰命名改为下划线命名；
- NBT
  - 实体的UUID值现在改为4元素整数数组；；
- 数据包组分
  - 进度
    - 移除进度触发器 `safely_harvest_honey` ；
    - 进度内容`location`, `slept_in_bed`, `hero_of_the_village`, `voluntary_exile` 字段被放入`location` 字段下；
  - 世界生成
    - 加入实验性玩法“自定义世界”；
- 其他
  - 数据包加载优化
    - 若加载失败，则修改不会被应用；
    - 如果进入世界时，已加载的数据包出错，会弹出“安全模式”选项；
    - 仅在数据包成功加载后修改数据包列表；
    - 数据包现在可以在世界生成之前指定；
    - 现在若数据包组分缺失（如卸载了`vanilla`数据包），将阻止玩家加载世界。
