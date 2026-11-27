# Birthday Template · 可配置的生日星空

一个可以重复使用的 Vue 生日网站，包含生日倒计时、蛋糕开场、回忆胶片、信件、照片拼图、烟花、星光彩蛋和生日纪念票。

默认使用“小寿星”、2026 年 11 月 26 日的生日日期、通用祝福和 14 张时光照片（4 张原创风景图、10 张 AI 生成的生日主题插画）。原项目中的个人照片、信件、Git 历史、数据库连接和托管标识均未复制。每次打开固定倒计时 25 秒；背景音乐使用 happy 项目的 `public/beautiful.mp3`，回忆胶片使用 `public/birthday.mp3`，贺卡内可以播放蜡笔小新的生日祝福录音。

站内进入电台、祝福墙或隐藏房间，再返回生日夜空时保留当前进度，不重复倒计时和蛋糕开场。刷新网页或重新打开时从开场开始。

## 以后改哪里？

| 文件 | 内容 |
| --- | --- |
| `config/site.json` | 名字、送件人、生日、倒计时、网页标题、结尾祝福、音频、祝福墙开关 |
| `config/letters.json` | 主信件、落款、彩蛋信件与暗号、三句星光祝福、电台、隐藏房间文案 |
| `config/photos.json` | 回忆胶片及备注、隐藏相册、拼图图、纪念票照片、角色图 |
| `public/photos/` | 照片文件，支持 JPG、PNG、WebP 等常见格式 |

配置文件是标准 JSON，字符串用双引号，最后一项后面不要加逗号。多行文字使用 `\n`。文案中的 `{name}`、`{date}`、`{sender}` 自动替换为名字、生日和送件人。

### 1. 名字和生日

编辑 `config/site.json` 中的对应字段，保留其他字段：

```json
"recipient": { "name": "新的名字" },
"sender": { "name": "你的名字" },
"birthday": {
  "date": "2027-06-18",
  "time": "00:00:00",
  "utcOffset": "+08:00",
  "timeZone": "Asia/Shanghai",
  "countdownEnabled": false,
  "demoSeconds": 25
}
```

生日只填一次，页面、信件、电台和纪念票中的日期一起更新。`time` 使用 `HH:mm:ss` 格式；省略时默认零点。`date` 包含目标年份，不会每年自动滚动。北京时间使用示例中的时区与偏移；其他时区需填写目标生日当天对应的偏移。

当前 `countdownEnabled` 为 `false`、`demoSeconds` 为 `25`，每次打开从 25 秒开始倒计时，不受生日日期和当前时间影响。“从头再看一遍”也会重新开始 25 秒倒计时。想立刻预览可保持 `false` 并把 `demoSeconds` 改为 `0`；需要等待生日当天指定时刻时改成 `true`。

### 2. 信件

编辑 `config/letters.json` 的 `main.body` 和 `main.signature`。`secret` 是结尾信封里的彩蛋信，默认暗号为“星光”。电台进入隐藏房间的默认暗号是 `star`；题目、输入提示和暗号在 `radio` 中修改。这些暗号是互动彩蛋，不是私密访问保护。

`stars` 保留三句话；电台频道、回忆照片、相册照片和隐藏房间约定可以增减，至少保留一项。

### 3. 照片

将照片放进 `public/photos/`，然后修改 `config/photos.json` 中的条目：

```json
{
  "src": "/photos/your-photo.jpg",
  "alt": "这张照片的简短描述",
  "caption": "照片正面的一句话",
  "backNote": "翻到照片背面时看到的文字。"
}
```

`src` 对应 `public` 下的路径，以 `/` 开头，不填电脑绝对路径。GitHub 区分大小写，文件名和配置要完全一致。`memories` 是胶片，`album` 是月亮彩蛋相册，`puzzle` 是拼图，`ticket` 是纪念票，`character` 是穿越动画与隐藏房间角色。推荐每张照片不超过 2 MB，拼图用竖版 3:4。构建时自动生成优化后的胶片图，无需维护 `public/memories/`。

## 本地运行

需要 Node.js 22 和 npm。

```bash
npm ci
npm run dev
```

检查和构建：

```bash
npm run config:check
npm test
npm run build:pages
npm run preview
```

检查会拦截无效生日、时区不一致、空列表和缺失照片。开发时修改配置会自动刷新；增减胶片照片或替换源文件后，重启开发命令，重新生成优化图。线上内容来自最新构建，修改配置后需要重新发布。

## GitHub Pages 发布

1. 在 GitHub 创建公开的 `birthday-template` 空仓库，不额外生成 README、`.gitignore` 或 License。
2. 在本项目目录上传源码：

   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/birthday-template.git
   git push -u origin main
   ```

   本目录已初始化 Git 并提交源码。如果使用下载的源码 ZIP，先执行 `git init -b main`、`git add .`、`git commit -m "Create configurable birthday template"`。

3. 仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。
4. 打开 **Actions → Deploy birthday website**，首次手动点击 **Run workflow**。以后提交到 `main` 会自动检查、构建、发布。
5. 发布成功后，地址为 `https://YOUR_USERNAME.github.io/birthday-template/`。仓库改名时自动部署跟随新路径，无需修改源码。

工作流采用 [GitHub 官方 Pages 部署方式](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)，读取 Pages 提供的路径，兼容项目地址、自定义域名和用户站点。手动构建默认为 `/birthday-template/`；其他路径设置 `VITE_BASE_PATH`，自定义域名使用 `/`。

## 给另一个人再做一份

将仓库设置为 **Template repository** 后，点击 **Use this template → Create a new repository**。每人一个独立仓库，各自改配置和照片、开启 Pages，有各自的访问地址。

## 可选音频和祝福墙

背景音乐来自 happy 项目：倒计时和普通场景使用 `public/beautiful.mp3`，回忆胶片使用 `public/birthday.mp3`。`site.json` 的 `audio.background` 和 `audio.memoryFilm` 分别控制这两首音乐，设为 `null` 时使用浏览器合成生日配乐。浏览器限制自动播放时，倒计时右上角会显示“轻点播放音乐”；点击后即可开启。

`audio.letter` 已设置为 `/audio/shinchan-birthday.m4a`，录音复制自 happy 项目的 `蜡笔小新.m4a`；`audio.letterTitle` 控制播放按钮文字。拆开贺卡后点击“听听小新的生日祝福”播放，背景音乐会暂停，祝福结束或停止后恢复。设为 `null` 可隐藏录音按钮。音频都会随构建发布，以后替换同名文件，或将音频放到 `public/audio/` 并修改对应路径即可。

祝福墙默认关闭，不需要数据库。启用时，为新项目单独建立 Supabase 项目，执行 `supabase/wishes.sql`，将 `.env.example` 复制为 `.env.local` 并填写新项目 URL 与 publishable key，再将 `features.wishWall` 改为 `true`。GitHub 自动部署读取仓库 **Settings → Secrets and variables → Actions → Variables** 的 `VITE_SUPABASE_URL` 和 `VITE_SUPABASE_PUBLISHABLE_KEY`。这些是浏览器公开配置，不能填写 `service_role` 或数据库密码；权限由 SQL 的 RLS 约束。每份生日站点用独立数据库，祝福内容才会隔离。
