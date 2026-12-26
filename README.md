# UnoBite 官网交接 · V2

这是 2026 年 12 月 14 日已上线的连续滚动版。可以直接在这份副本上改。原站保持私有，这份副本不包含原站的部署权限。

## 先看效果

在电脑上把 ZIP 完整解压，双击 **Preview.html**。保留同级的 public 文件夹，影片和图片都从这里读取。打开后可以直接下滑、切换中英文、播放影片。预览中的分享指向原站，原站仍受访问权限限制。

要继续开发，请编辑 src 下的源码。Preview.html 只展示生成时的效果，不能跟着改动自动刷新。源码入口 index.html 需要通过 Vite 运行。

## 交给 GPT 或 Codex

将原始 ZIP 上传到能处理项目文件的对话中，复制下方这段话，把最后一行改成你自己的需求。

> 请解压 UnoBite 项目，先读 README.md，再按本次需求查看相关源码。沿用已有的 React、TypeScript、Vite 和 GSAP 项目，直接修改源码，保留与需求无关的现有设计和素材。以 reference/UnoBite-Copy.pdf 为文案与架构依据。保留连续纵向滚动、中英文切换、移动端适配和宣传片。四个功能都应该能直接下滑看到，不能要求先点击或打开弹窗。
>
> 请只改我指定的地方，不要重做整站，不要发布。请运行构建，检查桌面端和手机端。完成后返回完整可编辑的新版 ZIP、更新的离线预览和简短修改清单。不要把 node_modules、dist、.git、账号配置或密钥打包。未能验证的地方请说明。
>
> 这次要改的地方是【填入具体页面、问题和期望效果，可附截图】。

如果对话无法解压项目，可以在电脑上解压后，用能打开本地文件夹的代码编辑工具打开含 package.json 的 UnoBite 文件夹。把上面第一句改为“请先读项目根目录的 README.md”。

## 目前的页面

首屏及介绍 → 概念视频 → 产品一览 → 智能选菜 → 冰箱管理 → 轻松购物 → 烹饪跟做 → 认识 Li’Co → 团队信息。

- 首屏保留了番茄和 “Bite in, Settle in.”。原文较长的开场介绍放在手机主视觉后面。文案有少量适配，产品名统一为 UnoBite。
- Watch Film 滚动到视频并播放。Product Concept 滚动到品牌故事。导航是快捷定位，四个功能各有独立的图文区，每区随滚动切换三张 App 界面。
- 包中是网站实际使用的 1080p 有声宣传片，长约 1 分 04 秒。PDF 中的 75 秒是原计划时长。
- 点赞保存在本机。四个外部原型地址和团队留言地址尚未提供，对应入口暂时隐藏。不要添加假链接或假提交成功提示。

## 按任务找文件

| 要改的内容 | 从这里开始 |
| --- | --- |
| 中英文案、四组 App 界面的顺序 | src/content.ts |
| 导航、首屏、语言切换 | src/main.tsx |
| 影片、产品一览、功能滚动、Li’Co 与页尾 | src/Story.tsx |
| 手机样机、Li’Co 表情和音效 | src/Product.tsx |
| 首屏动效、滚动效果、导航高亮 | src/motion.ts |
| 排版和响应式样式 | src/style.css、src/story.css |
| Logo、字体、角色、食材与 UI | public/assets |
| 宣传片与封面 | public/media/unobite.mp4、public/assets/film-cover.jpg |
| 双语架构与文案原稿 | reference/UnoBite-Copy.pdf |
| 原始设计节点和可选链接配置 | WEBSITE_BRIEF.md |

常规修改使用包内素材即可。需要重新导出 UI 时，可凭团队已有权限打开 [Figma 设计稿](https://www.figma.com/design/UDXwwLepTwg7gFFLCm8ho3/Untitled?node-id=0-1)。

## 开发、验证与回传

在含 package.json 的目录执行命令。这份副本已用 Node.js 24 和 npm 11 通过干净安装及构建。

1. 第一次运行 `npm ci`，再运行 `npm run dev`，用浏览器打开终端显示的本地地址。
2. 修改后执行 `npm run build`，再执行 `node reference/make-preview.mjs` 更新 Preview.html。
3. 检查桌面与手机宽度，确认全程无需点击即可看到四个功能，滚动时样机切换正常。检查两种语言、视频播放和页尾，确认没有横向溢出。
4. 将项目压缩成新 ZIP，保留 src、public、reference、Preview.html、README.md、WEBSITE_BRIEF.md、index.html、package.json、package-lock.json、tsconfig.json 和 .gitignore。排除依赖、构建目录、账号配置与密钥。
5. 把新 ZIP 和改动清单回传给 Irene。原网站不会自动同步。由 Irene 确认后在原项目更新。
