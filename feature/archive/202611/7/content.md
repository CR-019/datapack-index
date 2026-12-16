---
title: 'Simple Replay：数据包玩家回放系统'
---

<FeatureHead
  title="Simple Replay：数据包玩家回放系统"
  authorName="歪浪Ylong"
  resourceLink="https://github.com/Ylong4004/Simple-Replay-Datapack"
/>

> 摘要：Simple Replay 是一个面向 Minecraft Java 26.1.2 至 26.2 的纯数据包玩家回放系统。它会记录玩家的位置、视角、姿态、装备、挥手等状态，再由 `minecraft:mannequin` 玩家模型或其他实体在游戏内重演，适合剧情演出、路线展示、教学演示和多人动作编排。

## 1. 功能概览

- **单人录制**：记录一名玩家的动作，支持暂停、继续和保存。
- **多人同步录制**：最多 8 名成员共同录制，由主持人统一控制。
- **自定义演员**：修改回放实体、玩家皮肤、显示名等外观信息，也可单独编辑多人录像中的每名演员。
- **录像管理**：通过游戏内对话框和可点击列表编辑录像、切换循环播放、设置结束回调；支持多段录像同时播放。

系统保存的是玩家动作数据，不是视频，也不记录整个世界的变化。

## 2. 安装与准备

1. 将数据包文件夹或压缩包放入世界的 `datapacks` 目录。
2. 进入世界后执行 `/reload`，确认已启用。
3. 可执行以下命令查看游戏内中文帮助：

```mcfunction
/function replay:help
```

目标版本为 **Minecraft Java 26.1.2 至 26.2**，当前主要在 26.2 环境中开发和验证。安装或更新前建议备份世界和已有录像。

创建录制、播放和管理录像需要执行 `/function` 的权限；普通玩家可以用 `/trigger replay.join` 加入多人录制。录像库和设置由整个世界共用，同一时间只允许一个录制会话，准备中的录制也会占用这个名额。

## 3. 录制与保存

### 单人录制

先清空快捷栏第 7 至 9 格，再执行：

```mcfunction
/function replay:record/start
```

这时只会进入准备状态。手持第 7 格的“开始录制”物品右键，才会正式记录动作。

| 快捷栏位置              | 操作                                         |
| ----------------------- | -------------------------------------------- |
| 第 7 格（`hotbar.6`） | 右键开始、暂停或继续录制                     |
| 第 8 格（`hotbar.7`） | 右键结束并打开保存对话框；尚未开始时用于取消 |
| 第 9 格（`hotbar.8`） | 手持“挥手标记”右键或攻击，手动记录挥手     |

录制过程中会显示当前录制时间。方块交互、放置方块、攻击实体或玩家也会记录为挥手动作，但回放时不会重新放置或破坏方块。

### 多人同步录制

主持人清空快捷栏第 7 至 9 格后执行：

```mcfunction
/function replay:multi/create
```

其他参与者清空快捷栏第 9 格，在正式开始前执行：

```mcfunction
/trigger replay.join
```

最多支持 **8 人，包含主持人**，开始后不能中途加入。成员到齐后，主持人用控制物品统一开始、暂停、继续和结束录制；参与者需保持在线。

保存后，每名成员默认使用自己的玩家模型资料。需要换皮肤或改成其他实体时，可以在录像库的“成员”页面分别编辑。

### 保存录像

结束录制会打开保存对话框。单人录像保存时可设置以下内容，保存后也可以从录像库的“编辑”页面修改，修改结果用于后续播放：

| 设置 | 作用 |
| --- | --- |
| 录像名、录制者 | 指定录像名称和署名，便于在录像库中查找 |
| 实体类型 | 指定默认演员，留空使用 `minecraft:mannequin` |
| 玩家模型资料（`profile.name`） | 填写玩家名，使用对应的玩家皮肤 |
| 外观资源（`texture`、`model`、`elytra`、`cape`） | 配置玩家模型的纹理、模型、鞘翅和披风外观 |
| 显示名与名称可见性 | 设置演员头顶的名称，以及是否显示名称 |
| 描述与描述可见性 | 填写演员描述，通过 `hide_description` 控制是否隐藏 |
| 循环播放 | 默认关闭；开启后反复播放，直到手动停止 |
| 结束回调函数 | 填写已有的数据包函数 ID，例如 `my_pack:replay_finish`；留空不执行自定义回调 |

录像名最长 **64 个字符**，只能使用英文字母、数字、下划线、连字符、加号和点，例如 `Replay_01`。自定义纹理需要配套资源包；直接使用玩家皮肤时可填写玩家模型的 profile 名称。

多人录像保存时填写整体信息和统一演员实体类型；每名成员默认保留自己的玩家模型资料，单独更换外观请在保存后进入“成员”页面操作。

结束回调在演员自然播放结束或被停止时触发，以演员为执行者、在演员所在位置运行。多人录像的自定义回调只由主持人对应的演员（`slot:0`）执行一次。

## 4. 播放与管理

### 播放录像

单人和多人录像使用同一个命令，把 `Replay` 换成已保存的录像名即可：

```mcfunction
/function replay:play/start {name:"Replay"}
```

默认使用录像保存的演员外观和播放选项。多人录像会为每名成员生成独立演员，同步播放各自的动作。

由玩家执行播放命令时，会获得“暂停/继续播放”和“结束播放”控制物品。让准心靠近目标演员，再手持对应物品右键即可控制。

也可以直接用命令停止：

```mcfunction
/function replay:play/stop_nearest
/function replay:play/stop
```

第一条停止当前维度内最近的一名演员，第二条停止全部回放。是否移除数据包生成的演员，可在设置中调整。

### 临时更换演员

如果只想为本次播放换一个演员，并沿用录像保存的循环和结束回调设置，可以执行：

```mcfunction
/function replay:play/start_profile_default {name:"Replay",entity:{entity_type:"minecraft:mannequin",profile_name:"PlayerName",custom_name:"回放演员"}}
```

将 `PlayerName` 换成想使用的玩家名。也可更换 `entity_type`，但其他实体不一定能完整表现玩家的姿态、装备或皮肤效果。

### 录像库与录像编辑

打开录像库：

```mcfunction
/function replay:library/list
```

列表会显示录像时长、录制者、类型和演员数量，并提供“播放 / 编辑 / 成员 / 覆盖 / 循环 / 删除”按钮。“编辑”修改已保存的录像信息和默认播放选项，“循环”可快速切换该录像的循环播放状态，这些操作不会改动已录制的动作帧。

多人录像的“成员”页面可分别修改每名演员的实体类型、皮肤、显示名和描述。整体编辑中的“统一应用演员数据到全部成员”默认关闭，勾选后会覆盖所有成员原有的演员配置，需要批量更换演员时再使用。

### 全局录制与播放设置

打开设置对话框，修改后点击“保存”：

```mcfunction
/function replay:settings/open
```

这里的设置由整个世界共用，与某一段录像单独保存的外观、循环和回调设置分开。

| 设置 | 默认值 | 说明 |
| --- | --- | --- |
| 播放速度 | 1 倍 | 支持 1 至 4 的整数倍速 |
| 显示播放进度 | 关闭 | 在附近玩家的 actionbar 显示进度 |
| 最大录制时长 | 72000 tick | 按 20 TPS 约为 1 小时；`0` 表示不限，最高可设为 144000 tick |
| 同名录像播放前清理 | 开启 | 清除上一次由同名录像生成的演员 |
| 每次播放前清理全部演员 | 关闭 | 清除所有由数据包生成的演员，再开始本次播放 |
| 播放结束后删除演员 | 关闭 | 开启后自动移除由数据包生成的已结束演员 |
| 全部回放结束后清理控制物品 | 开启 | 自动回收玩家持有的播放控制物品 |
| 选中演员发光 | 关闭 | 用控制物品选中演员时，让目标短暂发光 |
| 控制物品选择半径 | 0.9 | 调整准心射线附近选取演员的容差，数值越大越容易选中附近演员 |

如果需要同一录像同时出现多份，应关闭“同名录像播放前清理”，并保持“每次播放前清理全部演员”关闭。想让演员播放完后自动消失，则开启“播放结束后删除演员”。

## 5. 简单了解录像数据

使用时无需手动修改 NBT。下面保留两棵简化的结构树，方便理解录像保存了什么。

### 一帧包含什么

录制时每 tick 采样一次玩家状态，播放时按顺序将这些状态应用到演员身上。单帧的主要字段如下：

<div class="nbttree">

<node type="compound" name="" /> 单帧对象（主要字段）

- <node type="int" name="t" /> 帧序号，从 `0` 开始
- <node type="byte" name="keyframe" /> 完整关键帧标记，关键帧时为 `1b`
- <node type="string" name="dim" /> 所在维度，例如 `minecraft:overworld`
- <node type="double" name="x" /> X 坐标
- <node type="double" name="y" /> Y 坐标
- <node type="double" name="z" /> Z 坐标
- <node type="float" name="yaw" /> 水平视角
- <node type="float" name="pitch" /> 垂直视角
- <node type="string" name="pose" /> 姿态，例如 `standing`、`crouching`、`swimming`
- <node type="string" name="main_hand" /> 主手方向，`right` 或 `left`
- <node type="int" name="fire" /> 剩余着火 tick
- <node type="compound" name="equipment" /> 装备和手持物品
  - <node type="compound" name="mainhand" /> 主手物品
  - <node type="compound" name="offhand" /> 副手物品
  - <node type="compound" name="head" /> 头部装备
  - <node type="compound" name="chest" /> 胸甲或鞘翅
  - <node type="compound" name="legs" /> 腿部装备
  - <node type="compound" name="feet" /> 脚部装备
- <node type="compound" name="events" /> 当前帧的动作事件
  - <node type="byte" name="swing_main" /> 为 `1b` 时播放主手挥手
  - <node type="byte" name="swing_off" /> 为 `1b` 时播放副手挥手

</div>

新录像采用 `delta` 编码：坐标、视角和维度每帧保存，姿态、装备等状态通常只在变化时写入；第一帧和每 20 tick 会保存完整关键帧。因此，并非每帧都会包含树中的全部字段。长录像和多人录像仍可能占用较大的存档空间。

### 单人与多人录像

单人录像由录像名、一个 `frames[]` 帧列表和 `meta` 元数据组成；多人录像则按成员分别保存帧列表：

<div class="nbttree">

<node type="compound" name="" /> 多人录像对象（主要字段）

- <node type="string" name="name" /> 录像名称，例如 `MultiReplay`
- <node type="list" name="actors" /> 演员列表
  - <node type="compound" name="" /> 一名成员
    - <node type="int" name="slot" /> 成员序号，主持人为 `0`
    - <node type="list" name="frames" /> 该成员的动作帧
      - <node type="compound" name="" /> 单帧对象，结构见上文
    - <node type="compound" name="default_entity" /> 该成员的默认演员数据
      - <node type="string" name="id" /> 实体类型，默认 `minecraft:mannequin`
      - <node type="compound" name="profile" /> 玩家模型资料
        - <node type="int_array" name="id" /> 默认使用录制玩家的 UUID
- <node type="compound" name="meta" /> 录像信息
  - <node type="string" name="kind" /> 多人录像为 `multi_player_replay`
  - <node type="string" name="frame_encoding" /> 新录像为 `delta`
  - <node type="int" name="keyframe_interval" /> 关键帧间隔，当前为 `20` tick
  - <node type="int" name="actor_count" /> 成员数量
  - <node type="int" name="total_ticks" /> 录像总 tick 数
  - <node type="int" name="total_seconds" /> 向下取整后的总秒数
  - <node type="byte" name="loop_playback" /> 是否循环播放
  - <node type="string" name="on_finish_function" /> 可选的结束回调函数 ID

</div>

每名演员有独立的动作数据和播放进度，所以可以分别修改外观，也能让多段录像同时播放。

## 6. 使用限制与卸载

### 当前不足

- **部分动作捕获不完整**：普通物品的空挥手、破坏方块等动作还无法保证被完整记录。
- **长录像开销较大**：录制时间和人数增加时，数据体积也会增大；多段同时播放或循环播放会增加运行开销。

### 注意事项

- 回放重演的是玩家动作和外观，不会还原方块、容器等世界变化，也不会自动执行放置、攻击等操作。
- 回放演员所在区块需保持加载。当前支持原版三个维度，自定义维度需要额外适配。
- 使用其他实体作为演员时，姿态、装备和皮肤效果取决于实体本身；和平难度下应避免使用敌对生物。

### 卸载

需要卸载时，先执行以下命令清理运行环境，已保存录像会保留：

```mcfunction
/function replay:uninstall
```

若要连录像库一起删除，使用 `/function replay:uninstall_all`，此操作不可撤销。清理只影响在线玩家和已加载区块中的实体；执行后应禁用或移除数据包，避免再次 `/reload` 时重新安装。