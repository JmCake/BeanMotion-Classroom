# BeanMotion · 当身体成为游戏手柄

[打开八页互动课件](classroom/BeanMotion_Project_Deck.html) · [逐页画面](output/playwright/project-deck.jpg) · [原十一页正式版](https://github.com/JmCake/BeanMotion-Classroom/tree/38b9d98347818e4cbf6a17100e5fac8f1692655b)

本分支以提供的八页项目讲解稿为底稿。课件、插图、二维码和小贝的游戏原声都在同一个 HTML 中，可以离线打开。

第 2 页并排展示原稿的七项技术栈与十层工程结构，右上角「演示数据流」可单独打开流程图。[吃豆翻页动效预览](output/playwright/pellet-turn.gif)

滚轮或方向键翻页，点击底部豆子可跳页。M 打开目录，N 显示讲稿，R 重播本页，F 全屏，S 切换音效。默认静音。

- 第 3 页选择「映射与判定」后翻页，第 4 页会把控制点接回双手之间。切换挥球、顺序、闪避，可以对照人物原图上的控制点，看挥球轨迹、依次点亮的数字豆和胸口避开炮弹的过程。
- 第 5 页点「模拟遮挡 2 秒」，观察手掌被挡住时缺失的轨迹和冻结的控制点。点「暂停游标」可以留住这一刻讲解。
- 第 6 页点「分步看」逐帧查看碰撞。右侧可暂停对局或模拟追踪丢失，再点「送入一次命中」比较能否记 1 分。
- 第 7 页开场静置约 30 秒，小贝会主动搭话。课堂可点「快进至 30 秒」直接展示第五步。切换「比赛加油」可看到小贝说话期间示例得分继续增加。

第 3、4 页使用游戏的本地 MediaPipe 姿态模型对附件里的 Sony 角色插图预先推理。第 5、6 页的轨迹和判定使用教学样本。第 7 页使用游戏随附的 Stella 录音与对应台词。角色素材 Sports RAYNOS-chan © Sony Corporation、Mao © Live2D。运动豆和音频来自 BeanMotion 项目。

[原游戏仓库](https://github.com/xxx-hhhhhh/BeanMotion)
