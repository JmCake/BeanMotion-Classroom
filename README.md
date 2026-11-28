# BeanMotion 互动课堂 · 玩法与项目功能

用 Chrome 或 Edge 打开 [index.html](index.html)。17 页，16:9 投影，完整讲解约 15–17 分钟，最后进入实机。换电脑时请复制整个 `classroom-tech` 目录。课堂交互、角色画面、原声、讲稿和 34 段源码摘录均可断网使用。

## 从 GitHub 部署到腾讯云

以下命令在腾讯云服务器的 SSH 终端运行，示例环境为 Ubuntu / Debian 和默认 Nginx 站点。课件随 `main` 分支更新，最后一页点“打开实机演示”进入原游戏，点“扫码进入”可投影二维码。

### 首次配置只读密钥

```bash
sudo apt-get update && sudo apt-get install -y git nginx rsync openssh-client
mkdir -p -m 700 ~/.ssh
test -f ~/.ssh/beanmotion_github || ssh-keygen -t ed25519 -f ~/.ssh/beanmotion_github -N '' -C beanmotion-tencent
cat ~/.ssh/beanmotion_github.pub
```

复制最后一行打印的完整公钥。在仓库的 Deploy keys 页面点 **Add deploy key**，标题填 `tencent-beanmotion`，粘贴公钥，保留默认只读权限。[打开本仓库的 Deploy keys](https://github.com/JmCake/BeanMotion-Classroom/settings/keys) · [GitHub 部署密钥说明](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/managing-deploy-keys)

### 克隆与首次发布

```bash
git clone -c core.sshCommand="ssh -i $HOME/.ssh/beanmotion_github -o IdentitiesOnly=yes" \
  --branch main git@github.com:JmCake/BeanMotion-Classroom.git "$HOME/BeanMotion-Classroom"
cd "$HOME/BeanMotion-Classroom"
sudo systemctl enable --now nginx
bash deploy/publish.sh
curl -fsSI http://127.0.0.1/beanmotion/
```

默认发布到 `/var/www/html/beanmotion/`，浏览器打开 `http://服务器公网IP/beanmotion/`。宝塔或已有域名站点可指定该站点的子目录，例如 `bash deploy/publish.sh /www/wwwroot/example.com/beanmotion`，并使用已有域名访问。脚本将网页、脚本、样式与美术素材同步到指定目录，Git 工作副本保存在用户主目录。

### 以后更新

```bash
cd "$HOME/BeanMotion-Classroom" && git pull --ff-only && bash deploy/publish.sh
```

自定义目录时，在更新命令末尾也填上首次使用的发布路径。腾讯云轻量实例在防火墙中允许课堂访问来源的 TCP 80；CVM 使用安全组入站规则。已有 HTTPS 站点使用 TCP 443。[腾讯云轻量实例防火墙](https://cloud.tencent.com/document/product/1207/44577/) · [腾讯云 CVM 安全组](https://cloud.tencent.com/document/faq/215/30106)

## 展示顺序

| 页码 | 课堂内容 | 可以怎么讲 |
| --- | --- | --- |
| 1–2 | 开场与运动馆功能全景 | 点六个功能站，在第二页原地讲清体感挑战、两类对手、小贝、录像、奖励和热量。 |
| 3–5 | 从摄像头到玩法控制点 | 切换架构节点、画幅和镜像，观察双掌与胸口如何映射到画面。 |
| 6–9 | 挥球、顺序、闪避怎样判分 | 比较上一帧是否合拢、两帧之间的碰撞、两只手的命中顺序和炮弹越过胸口的时机。 |
| 10–11 | 目标生成与高光回放 | 切换随机种子复现阵型，把手选十秒与程序选出的窗口对比。 |
| 12 | 赛后奖励 | 固定 120 分与 20 连击，比较正式完赛、提前结束和鼠标练习的实际发奖结果。 |
| 13 | 热量换算 | 调整玩法、有效运动时长及示例体重，把热量分别换算成冰淇淋、草莓、香蕉。 |
| 14 | 真人联机 PK | 看六位房间码、公共随机种子、同步开赛时间和比分消息怎样连接两位玩家。 |
| 15 | 3D 运动对手 | 切换 Sports RAYNOS-chan 的实机动作定格，显示或隐藏同时刻的双掌与胸口坐标。 |
| 16 | Live2D 小贝 | 触发三类游戏事件，看原版欢呼动作与气泡，点击试听项目自带的 Stella 台词。 |
| 17 | 实机接力 | 展示三只运动豆冲线的收尾插画。点“扫码进入”投影海报，按 Esc 收起；点“打开实机演示”在电脑上进入游戏。 |

## 演示工具

左右方向键或 Page Up / Page Down 翻页。焦点落在滑块时，左右箭头微调数值。M 打开页面目录，N 打开本页讲稿，C 打开技术页对应源码，F 全屏，T 开始或暂停计时，S 切换音效，Esc 关闭面板。按 N 后可把独立演讲窗移动到讲者屏幕。

第二页的站点只更新功能介绍。要跳页，请使用顶栏目录、底部进度豆或左右箭头。第 16 页的原声由讲者手动触发，离开该页即停止播放。

## 源码与素材

- 坐标映射、玩法更新、高光分析、评级、奖励和运动消耗均调用从项目源码编译的本地函数。动作实验使用可重复的预设输入。食物份量沿用 `FoodEnergy.tsx` 的份量和能量密度。真人 PK 页展示原房间协议的三步图解。[项目快照 2f22d97](https://github.com/xxx-hhhhhh/BeanMotion/tree/2f22d979d818c611c173b9a603e52278de2b8945)
- 3D 对手的透明画面与投影点同时采自实机 `MotionLab` 的暂停帧。角色为 Sports RAYNOS-chan © Sony Corporation。原项目采用 Carnegie Mellon University Motion Capture Database 动作数据。[Sony 角色说明](https://www.sony.co.jp/en/Products/mocopi-dev/zh-cn/downloads/DownloadCharacter.html?dl=SUPORTS)
- 小贝使用虹色真央（Mao），角色素材 © Live2D。课件收录项目原声、实机形象以及用原模型和 `cheerPose` 渲染的离线动作片段。本作品的角色在运用株式会社Live2D的著作物素材样本时依据了株式会社Live2D规定的协议。本作品完全根据制作者的自我裁量制作而成。[Live2D 模型条款](https://www.live2d.com/zh-CHS/learn/sample/model-terms/)
- 运动豆插画与三种食物图均来自游戏美术资源。食物图使用 Microsoft Fluent Emoji。[食物图许可证](assets/food/LICENSE.txt) · [Barlow 字体许可证](assets/Barlow-OFL.txt)

[查看 17 页缩略图](output/playwright/overview.jpg)
