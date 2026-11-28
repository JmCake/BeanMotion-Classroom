# BeanMotion 互动课堂

用 Chrome 或 Edge 打开 [六页课堂课件](index.html)。建议用 3–4 分钟讲完，再进入实机。课堂围绕同一次挥手，只讲三个问题。

| 页码 | 投影内容 |
| --- | --- |
| 1–2 | 从开场海报走进六站功能赛道。点选站点，在本页了解项目。 |
| 3 | **游戏怎么知道手在哪里？** 拖动骨架的双手，看运动豆跟随双掌中点。 |
| 4 | **两帧之间经过一颗豆，能吃到吗？** 先猜，再慢放这一次挥手。 |
| 5 | **小贝怎么知道你吃到了豆？** 把上一页产生的命中消息交给小贝，看她的反应。 |
| 6 | 运动豆冲线。点击“打开实机演示”，或用“扫码进入”出示二维码。 |

投影中的骨架是教学示意。碰撞实验使用两次预设手位调用原游戏的挥球引擎，随后将它实际发出的普通豆事件送入原欢呼规则。课件主体、素材、讲稿和源码摘录都可离线使用。实机入口需要联网。

[六页画面预览](output/playwright/brief-overview.jpg) · [备课用的详细实验](lab.html) · [原版课件分支](https://github.com/JmCake/BeanMotion-Classroom/tree/main)

## 从 GitHub 发布试讲版

已有只读部署密钥的服务器可直接执行下面的命令。使用独立的工作目录和网址，可同时访问正式版和试讲版。

```bash
git clone -c core.sshCommand="ssh -i $HOME/.ssh/beanmotion_github -o IdentitiesOnly=yes" \
  --branch preview/principles git@github.com:JmCake/BeanMotion-Classroom.git "$HOME/BeanMotion-Principles"
cd "$HOME/BeanMotion-Principles"
bash deploy/publish.sh /var/www/html/beanmotion-principles
```

默认 Nginx 静态站点可直接访问 `/beanmotion-principles/`。如果该站点把 `/` 代理给 Express，在**实际接收课堂域名或 IP 的现有 `server` 块**中加入下面这一段，使 Nginx 直接提供这个子目录。

```nginx
location ^~ /beanmotion-principles/ {
    root /var/www/html;
    index index.html;
    try_files $uri $uri/ =404;
}
```

改过 Nginx 配置后执行 `sudo nginx -t && sudo systemctl reload nginx`。在浏览器用上课时的域名或 IP 打开 `/beanmotion-principles/`。如果通过域名区分站点，检查时也要使用这个域名。

后续拉取并发布试讲版更新：

```bash
cd "$HOME/BeanMotion-Principles" && git pull --ff-only && bash deploy/publish.sh /var/www/html/beanmotion-principles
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
