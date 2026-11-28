# BeanMotion · 计算机视觉课堂

打开 [七页课件](index.html)。建议讲解约 5 分钟，然后切入实机。整套课件、角色定格和投影实验支持离线播放。实机入口需要联网。

| 页码 | 课堂问题 | 图上可以做什么 |
| --- | --- | --- |
| 1–2 | 运动馆里的哪些功能用到了视觉？ | 从开场海报进入原功能赛道，六个站点均可原地查看。 |
| 3 | 模型给出人体关键点，掌心的位置从哪里来？ | 放大手腕、食指和小指，切换指尖遮挡，观察估算点移动。 |
| 4 | 手停稳时为什么会抖，快速挥动时怎样跟手？ | 在同一段教学采样上查看静止和快挥，逐帧对照原始位置和滤波输出。 |
| 5 | 只有肩和髋，游戏怎样估算胸口？ | 切换挥臂、下蹲，观察两中点连线上 30% 处的位置。 |
| 6 | 玩家闭左眼，小贝闭哪只眼？ | 固定玩家动作，切换镜像，对照双眼信号与原角色模型的定格。 |
| 7 | 实机接力 | 在冲线页打开真实游戏，或按需显示原二维码。 |

图中的身体坐标、轨迹与眨眼信号均为教学样本。掌心估计、自适应滤波和左右眼映射调用项目原函数。胸口图使用项目的插值比例。小贝的三种眼部状态使用原角色模型渲染，分别对应双眼睁开、角色左眼闭合、角色右眼闭合。[人体模型说明](https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker) · [面部模型说明](https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker)

[七页画面预览](output/playwright/vision-overview.jpg) · [详细备课实验](lab.html) · [上一版六页课堂](https://github.com/JmCake/BeanMotion-Classroom/tree/preview/principles) · [最初的正式版](https://github.com/JmCake/BeanMotion-Classroom/tree/main)

## 从 GitHub 发布试讲版

已有只读部署密钥的服务器可直接执行下面的命令。使用独立的工作目录和网址，可同时访问正式版和试讲版。

```bash
git clone -c core.sshCommand="ssh -i $HOME/.ssh/beanmotion_github -o IdentitiesOnly=yes" \
  --branch preview/computer-vision git@github.com:JmCake/BeanMotion-Classroom.git "$HOME/BeanMotion-Vision"
cd "$HOME/BeanMotion-Vision"
bash deploy/publish.sh /var/www/html/beanmotion-vision
```

默认 Nginx 静态站点可直接访问 `/beanmotion-vision/`。如果该站点把 `/` 代理给 Express，在**实际接收课堂域名或 IP 的现有 `server` 块**中加入下面这一段，使 Nginx 直接提供这个子目录。

```nginx
location ^~ /beanmotion-vision/ {
    root /var/www/html;
    index index.html;
    try_files $uri $uri/ =404;
}
```

改过 Nginx 配置后执行 `sudo nginx -t && sudo systemctl reload nginx`。在浏览器用上课时的域名或 IP 打开 `/beanmotion-vision/`。如果通过域名区分站点，检查时也要使用这个域名。

后续拉取并发布试讲版更新：

```bash
cd "$HOME/BeanMotion-Vision" && git pull --ff-only && bash deploy/publish.sh /var/www/html/beanmotion-vision
```

## 演示工具

左右方向键或 Page Up / Page Down 翻页。焦点落在滑块时，左右箭头微调数值。M 打开页面目录，N 打开本页讲稿，C 打开技术页对应源码，F 全屏，T 开始或暂停计时，S 切换音效，Esc 关闭面板。按 N 后可把独立演讲窗移动到讲者屏幕。

第二页的站点只更新功能介绍。要跳页，请使用顶栏目录、底部进度豆或左右箭头。打开备课实验可另看滤波、双人对战、3D 骨骼投影、奖励账本和食物换算。

## 源码与素材

- 坐标映射、玩法更新、高光分析、评级、奖励和运动消耗均调用从项目源码编译的本地函数。动作实验使用可重复的预设输入。食物份量沿用 `FoodEnergy.tsx` 的份量和能量密度。真人 PK 页展示原房间协议的三步图解。[项目快照 2f22d97](https://github.com/xxx-hhhhhh/BeanMotion/tree/2f22d979d818c611c173b9a603e52278de2b8945)
- 3D 对手的透明画面与投影点同时采自实机 `MotionLab` 的暂停帧。角色为 Sports RAYNOS-chan © Sony Corporation。原项目采用 Carnegie Mellon University Motion Capture Database 动作数据。[Sony 角色说明](https://www.sony.co.jp/en/Products/mocopi-dev/zh-cn/downloads/DownloadCharacter.html?dl=SUPORTS)
- 小贝使用虹色真央（Mao），角色素材 © Live2D。课件收录项目原声、实机形象以及用原模型和 `cheerPose` 渲染的离线动作片段。本作品的角色在运用株式会社Live2D的著作物素材样本时依据了株式会社Live2D规定的协议。本作品完全根据制作者的自我裁量制作而成。[Live2D 模型条款](https://www.live2d.com/zh-CHS/learn/sample/model-terms/)
- 运动豆插画与三种食物图均来自游戏美术资源。食物图使用 Microsoft Fluent Emoji。[食物图许可证](assets/food/LICENSE.txt) · [Barlow 字体许可证](assets/Barlow-OFL.txt)

[查看备课实验缩略图](output/playwright/overview.jpg)
