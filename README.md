# BeanMotion · 看游戏，拆视觉

打开[九页课堂](index.html)。建议用 6–7 分钟讲解，再到真实游戏验证。课堂主体可以断网使用，无需开启摄像头。

| 页码 | 对应游戏页面 | 课堂里看什么 |
| --- | --- | --- |
| 1–2 | 开场与功能赛道 | 从体感挑战和小贝陪玩进入三个视觉问题。 |
| 3–4 | 挥球吃豆人 | 从原游戏的“双手中点”追到单手的手腕、食指、小指。依次只遮食指、遮两指、遮手腕，看输出怎么变。 |
| 5–6 | 闪避吃豆人 | 从蓝色角色追到肩、髋中点。比较挥臂和下蹲，再裁掉髋部，看项目怎样用肩宽继续估算胸口。 |
| 7–8 | 大厅里的小贝动作跟随 | 看原设置及镜像开关。让一只眼半眨，观察玩家的闭合分数怎样变成小贝的眼皮开度，再切换镜像。 |
| 9 | 冲线与实机接力 | 打开游戏或展开原二维码。 |

三个现场页使用项目快照随附的网页发行版截屏。比赛截屏取自原游戏的鼠标体验，技术页用预设输入展示摄像头模式的计算。掌心和眨眼调用从项目编译的原函数，胸口图实现源码的肩髋插值与归一化肩宽备用算法。小贝开眼、半眨、闭眼的画面均由项目使用的原 Live2D 模型渲染。[原项目快照](https://github.com/xxx-hhhhhh/BeanMotion/tree/2f22d979d818c611c173b9a603e52278de2b8945)

[九页预览](output/playwright/modules-overview.jpg) · [上一版七页计算机视觉课](https://github.com/JmCake/BeanMotion-Classroom/tree/preview/computer-vision) · [六页课堂](https://github.com/JmCake/BeanMotion-Classroom/tree/preview/principles) · [最初正式版](https://github.com/JmCake/BeanMotion-Classroom/tree/main) · [详细备课实验](lab.html)

## 从 GitHub 发布试讲版

已有只读部署密钥的服务器可直接执行下面的命令。使用独立的工作目录和网址，可同时访问正式版和试讲版。

```bash
git clone -c core.sshCommand="ssh -i $HOME/.ssh/beanmotion_github -o IdentitiesOnly=yes" \
  --branch preview/vision-modules git@github.com:JmCake/BeanMotion-Classroom.git "$HOME/BeanMotion-Vision-Modules"
cd "$HOME/BeanMotion-Vision-Modules"
bash deploy/publish.sh /var/www/html/beanmotion-vision-modules
```

默认 Nginx 静态站点可直接访问 `/beanmotion-vision-modules/`。如果该站点把 `/` 代理给 Express，在**实际接收课堂域名或 IP 的现有 `server` 块**中加入下面这一段，使 Nginx 直接提供这个子目录。

```nginx
location ^~ /beanmotion-vision-modules/ {
    root /var/www/html;
    index index.html;
    try_files $uri $uri/ =404;
}
```

改过 Nginx 配置后执行 `sudo nginx -t && sudo systemctl reload nginx`。在浏览器用上课时的域名或 IP 打开 `/beanmotion-vision-modules/`。如果通过域名区分站点，检查时也要使用这个域名。

后续拉取并发布试讲版更新：

```bash
cd "$HOME/BeanMotion-Vision-Modules" && git pull --ff-only && bash deploy/publish.sh /var/www/html/beanmotion-vision-modules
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
