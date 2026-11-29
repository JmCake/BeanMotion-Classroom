# BeanMotion · 摄像头怎样读懂身体？

打开[十一页互动课件](index.html)。按 **N** 可读本页讲词和操作提示。建议用约 5 分钟讲摄像头、人体关键点、挥球防抖与表情驱动，再用约 2–3 分钟展示项目特色。可直接离线打开 HTML；三个实机截图位留给讲者后续补图。

| 页码 | 课堂问题 | 可演示的变化 |
| --- | --- | --- |
| 1–2 | 摄像头能让运动馆里的哪些角色动起来？ | 原版开场与项目功能赛道。 |
| 3 | 一帧画面怎样变成 33 个点？ | 从教学画面切换到骨架、选取左腕，再镜像画面和赛场坐标。 |
| 4 | 只看得见手腕，挥球和顺序吃豆各跟哪里？ | 点“遮住指尖”“向右移手腕”“继续遮挡”，对照掌心回退与拳心短暂跟随。每步按 N 都有当下的讲词；可放大查看原掌心实验。 |
| 5 | 手都停了，黄豆为什么还会晃？ | 逐帧看双掌中点的原始值和原游戏采用的位置，对照停手、快挥及突发跳点。 |
| 6 | 为什么只挥手带不动闪避角色？ | 举手、下蹲、裁掉髋部，观察胸口控制点。 |
| 7 | Live2D 立绘怎样跟着玩家动？ | 转头、半眨眼、张嘴，用原项目表情函数及原模型定格对照输入和输出。 |
| 8 | 索尼 3D 对手怎样吃到一颗豆？ | 选豆、挥击、投影双掌，再由原挥球引擎判分。 |
| 9 | 小贝怎样听懂一句话，再开口回答？ | 沿一次预设提问追踪语音识别、回复和播放，试听游戏原声或静音拖动声波看嘴型。 |
| 10 | 一局运动相当于几颗草莓？ | 改变玩法、时长和体重，同时观察千卡、等热量食物份量和刻度条。 |
| 11 | 轮到谁上场？ | 原版冲线与二维码，接入实机。 |

图解使用预设输入。第 4 页并排显示同一只手在两种规则下的控制点，拳心位置调用[新版原游戏追踪器](https://github.com/xxx-hhhhhh/BeanMotion/blob/b441e9eef65d89d9e2554f03aa17cc89fb396e08/src/vision/sequenceFistTracker.ts#L40)。第 3 页以示意图解释模型输出，坐标转换调用原函数。小贝的转头、眼皮及嘴型由原 Live2D 模型渲染；语音页采用项目收录的时长问答录音，响度曲线从这段录音取样，嘴型以五档开度表示。课件的静态回放可离线使用；原游戏的在线识别与生成另有服务接口。房间联机留在功能赛道和备课实验。[原项目源码](https://github.com/xxx-hhhhhh/BeanMotion/tree/2f22d979d818c611c173b9a603e52278de2b8945) · [MediaPipe 人体姿态模型](https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker) · [Live2D 网格说明](https://docs.live2d.com/en/cubism-editor-manual/artmesh/)

[十一页画面总览](output/playwright/vision-story.jpg) · [加入双拳对照前的十一页版](https://github.com/JmCake/BeanMotion-Classroom/tree/54a29102ba736d8d9a79ac5b99ae65924cec8124) · [加防抖前的十页版](https://github.com/JmCake/BeanMotion-Classroom/tree/90b2e7aee740820ff8c5a5dd4e7017a818a5584b) · [改写前的十页版](https://github.com/JmCake/BeanMotion-Classroom/tree/6815d046289e61907108241f0d7ec97568d103a9) · [上一版九页课堂](https://github.com/JmCake/BeanMotion-Classroom/tree/43a0b6e52dbfcff55b224a27cf47c359dc5e0ac7) · [原正式版](https://github.com/JmCake/BeanMotion-Classroom/tree/main) · [详细备课实验](lab.html)

## 后续补实机图

将原图放进仓库的 `assets/`，在 `index.html` 找到对应的 `data-shot="swing"`、`"dodge"` 或 `"pet"`，把同一元素的 `data-file` 填成图片的相对路径。留空时显示预留框；有图后可点击放大。

## 课件的 GitHub Pages 地址

课堂展示由 GitHub Pages 托管，HTML、样式、图片和交互脚本都在浏览器中运行。[打开已发布的课件](https://jmcake.github.io/BeanMotion-Classroom/)

仓库的 Pages 发布源为 `main` 分支的根目录。十一页视觉课试讲版在 `preview/feature-lab`；定稿后将该版本合入 `main`，GitHub Pages 就会自动更新同一个课件网址。[GitHub Pages 发布源说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

末页按钮和二维码使用独立的游戏入口。语音页在本地播放游戏原声，点击课件链接即可展示。

## 演示工具

左右方向键或 Page Up / Page Down 翻页。焦点落在滑块时，左右箭头微调数值。M 打开页面目录，N 打开本页讲稿，C 打开技术页对应源码，F 全屏，T 开始或暂停计时，S 切换音效，Esc 关闭面板。按 N 后可把独立演讲窗移动到讲者屏幕。

第二页的站点只更新功能介绍。要跳页，请使用顶栏目录、底部进度豆或左右箭头。打开备课实验可另看滤波、双人对战、3D 骨骼投影、奖励账本和食物换算。

## 源码与素材

- 坐标映射、玩法更新、高光分析、评级、奖励和运动消耗均调用从项目源码编译的本地函数。动作实验使用可重复的预设输入。食物份量沿用 `FoodEnergy.tsx` 的份量和能量密度。真人 PK 页展示原房间协议的三步图解。[项目快照 2f22d97](https://github.com/xxx-hhhhhh/BeanMotion/tree/2f22d979d818c611c173b9a603e52278de2b8945)
- 3D 对手的透明画面与投影点同时采自实机 `MotionLab` 的暂停帧。角色为 Sports RAYNOS-chan © Sony Corporation。原项目采用 Carnegie Mellon University Motion Capture Database 动作数据。[Sony 角色说明](https://www.sony.co.jp/en/Products/mocopi-dev/zh-cn/downloads/DownloadCharacter.html?dl=SUPORTS)
- 小贝使用虹色真央（Mao），角色素材 © Live2D。课件收录项目原声、实机形象以及用原模型和 `cheerPose` 渲染的离线动作片段。本作品的角色在运用株式会社Live2D的著作物素材样本时依据了株式会社Live2D规定的协议。本作品完全根据制作者的自我裁量制作而成。[Live2D 模型条款](https://www.live2d.com/zh-CHS/learn/sample/model-terms/)
- 运动豆插画与三种食物图均来自游戏美术资源。食物图使用 Microsoft Fluent Emoji。[食物图许可证](assets/food/LICENSE.txt) · [Barlow 字体许可证](assets/Barlow-OFL.txt)

[查看备课实验缩略图](output/playwright/overview.jpg)
