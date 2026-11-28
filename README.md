# BeanMotion · 计算机视觉与特色玩法

打开[九页课堂](index.html)。建议讲 6–7 分钟，再进入真实游戏。课程、原理图和互动示例支持离线播放。挥球、闪避和小贝页面已为授课者的实机截图预留位置。

| 页码 | 对应模块 | 课堂实验 |
| --- | --- | --- |
| 1–2 | 开场与运动馆赛道 | 在原赛道上浏览项目功能。 |
| 3 | 挥球吃豆人 | 改变手腕、指尖的遮挡，观察掌心，再拖动右掌查看双掌中点。 |
| 4 | 闪避吃豆人 | 比较挥臂与下蹲，再裁掉髋部，查看胸口估计怎样改变。 |
| 5 | Live2D 小贝 | 摄像头捕捉眨眼，镜像开关决定接收信号的眼睛。大厅的左右张望由角色自身的动作进度驱动。 |
| 6 | 索尼 3D 对手 | 跟一颗普通豆依次看选目标、挥击定格、双掌投影和原引擎判分。 |
| 7 | 真人房间 | 依次看房间码、准备校准、共同开赛和本地比分。两块赛场由相同种子初始化。 |
| 8 | 卡路里与食物 | 改变玩法、体重或时长，对比三种等热量食物的份量。 |
| 9 | 冲线 | 展开原二维码或切换到实机。 |

课堂图例使用预设输入。小贝的眨眼和张望定格由原 Live2D 模型渲染。3D 对手使用原 Sports RAYNOS-chan 的姿态定格及同帧投影点；豆阵是为课堂设置的示例，结果由原挥球引擎计算。房间页是离线协议演示，示例比分为教学设定。热量使用原项目的估计函数和食物份量数据。[原项目快照](https://github.com/xxx-hhhhhh/BeanMotion/tree/2f22d979d818c611c173b9a603e52278de2b8945)

[新版全套预览](output/playwright/features-overview.jpg) · [上一版九页课](https://github.com/JmCake/BeanMotion-Classroom/tree/preview/vision-modules) · [七页视觉课](https://github.com/JmCake/BeanMotion-Classroom/tree/preview/computer-vision) · [最初正式版](https://github.com/JmCake/BeanMotion-Classroom/tree/main) · [详细备课实验](lab.html)

## 后续补实机图

将原图放进仓库的 `assets/`，在 `index.html` 找到对应的 `data-shot="swing"`、`"dodge"` 或 `"pet"`，把同一元素的 `data-file` 填成图片的相对路径。留空时显示预留框；有图后可点击放大。

## 从 GitHub 发布试讲版

已有只读部署密钥的服务器可直接执行下面的命令。使用独立的工作目录和网址，可同时访问正式版和试讲版。

```bash
git clone -c core.sshCommand="ssh -i $HOME/.ssh/beanmotion_github -o IdentitiesOnly=yes" \
  --branch preview/feature-lab git@github.com:JmCake/BeanMotion-Classroom.git "$HOME/BeanMotion-Feature-Lab"
cd "$HOME/BeanMotion-Feature-Lab"
bash deploy/publish.sh /var/www/html/beanmotion-feature-lab
```

默认 Nginx 静态站点可直接访问 `/beanmotion-feature-lab/`。如果该站点把 `/` 代理给 Express，在**实际接收课堂域名或 IP 的现有 `server` 块**中加入下面这一段，使 Nginx 直接提供这个子目录。

```nginx
location ^~ /beanmotion-feature-lab/ {
    root /var/www/html;
    index index.html;
    try_files $uri $uri/ =404;
}
```

改过 Nginx 配置后执行 `sudo nginx -t && sudo systemctl reload nginx`。在浏览器用上课时的域名或 IP 打开 `/beanmotion-feature-lab/`。如果通过域名区分站点，检查时也要使用这个域名。

后续拉取并发布试讲版更新：

```bash
cd "$HOME/BeanMotion-Feature-Lab" && git pull --ff-only && bash deploy/publish.sh /var/www/html/beanmotion-feature-lab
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
