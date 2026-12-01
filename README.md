# BeanMotion · 当身体成为游戏手柄

[打开八页互动课件](classroom/BeanMotion_Project_Deck.html) · [逐页画面](output/playwright/project-deck.jpg) · [原十一页正式版](https://github.com/JmCake/BeanMotion-Classroom/tree/38b9d98347818e4cbf6a17100e5fac8f1692655b)

本分支以提供的八页项目讲解稿为底稿。课件、插图、二维码和小贝的游戏原声都在同一个 HTML 中，可以离线打开。

第 2 页并排展示原稿的七项技术栈与十层工程结构，右上角「演示数据流」可单独打开流程图。[吃豆翻页动效预览](output/playwright/pellet-turn.gif)

滚轮或方向键翻页，点击底部豆子可跳页。M 打开目录，N 显示讲稿，R 重播本页，F 全屏。音效默认开启，按 S 可切换。如果首次滚轮翻页时浏览器限制声音，点击页面一次即可启用播放。

- 第 4 页点「挥球」看双手中点扫过三颗豆，点「顺序」看角色交替伸手，点「闪避」看她侧步屈膝、胸口移出弹道。「重播动作」可再次观看。
- 第 5 页切换「原始轨迹」和「稳定轨迹」，两条线来自同一段输入。点「模拟遮挡 1 秒」后，游标继续向前，控制点停在最后可见的位置。原始点重新出现后，再稳定 150 毫秒就恢复判分。
- 第 6 页上下两图使用同一次挥手。点「分步看」依次显示上一帧手位、当前帧手位和连接两帧的路径。切换快挥、慢挥，可以比较逐帧点检测与扫掠碰撞的结果。
- 第 7 页开场静置约 30 秒，小贝会主动搭话。课堂可点「快进至 30 秒」直接展示第五步。切换「比赛加油」可看到小贝说话期间示例得分继续增加。

第 3 页使用游戏的 MediaPipe 姿态模型对附件里的角色插图预先推理。第 4 页由游戏的 SportsActor 渲染 Sports RAYNOS-chan，将动作帧和同一视角下的掌心、肩、髋位置一起存入 HTML。动作采用游戏使用的 CMU Motion Capture Database 数据。第 5、6 页的轨迹和判定使用教学样本。第 7 页使用游戏随附的 Stella 录音与对应台词。角色素材 Sports RAYNOS-chan © Sony Corporation、Mao © Live2D。运动豆和音频来自 BeanMotion 项目。

[原游戏仓库](https://github.com/xxx-hhhhhh/BeanMotion)
