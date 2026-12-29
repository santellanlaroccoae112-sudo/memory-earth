# 记忆地球 · Memory Earth

[打开记忆地球 · Open Memory Earth](https://santellanlaroccoae112-sudo.github.io/memory-earth/) · [一起完善 · Issues](https://github.com/santellanlaroccoae112-sudo/memory-earth/issues)

点首页「添加我的实拍」，从相册或电脑选择自己的照片。系统选择器可能提供拍照选项。预览后可换图、移除、手填地点和心情，点「仅存本机」。刷新看最新一张，展开「我的实拍」查看、删除或单独备份。换图和修改配文后保存会新增，移除预览不会删除已存记录。首页示例窗里的插画与回信均虚构。

Choose **Add your own photo** to pick a picture from your device. Your system may offer a camera option. Preview, replace or remove it, add a place and mood, then save locally. Reload for the latest photo. Expand My photos to view, delete or back up. Edits save as new entries. Removing a preview does not delete stored entries. Sample windows are optional fiction.

把我们这里的一场雪寄给从未见过雪的人，你希望收到什么？拖动地球，用左右键或菜单换城市，比较同一时刻的当地时间。展开示例回信，给一个故事鼓励，再为自己写下一刻。浏览和体验不需要登录或安装。浏览器语言为中文时默认中文，其他语言默认英文，可随时切换。

What would you send back for a snowfall where we are? Drag the globe, use arrow keys or pick a city to compare local clocks. Read a sample reply, cheer a story and keep a moment. No sign-in or installation for browsing or trying the site. Chinese browsers start in Chinese, others in English. Switch anytime.

**本机体验 · Local demo**　人物、故事、插画与回信是示例。鼓励刷新即消失，模拟公开或回信不会送达。明文记录限当前浏览器和站点来源，文字最多 300 条，每条 800 个 UTF-16 单元。换网址、设备或清除数据前导出 JSON，在新站恢复，重复项跳过。无真实账号、照片上传、私信或同步。

Characters, illustrations, stories and replies are fictional. Cheers reset on reload. Visibility and delivery are simulated. Plaintext entries stay in this browser and origin. Journal limit 300 entries of 800 UTF-16 units each. Before clearing data or switching origins or devices, export JSON and restore it at the destination. Exact duplicates are skipped. No accounts, uploads, inbox or sync.

## 本地运行 · Local use

Python 3.9+ and Node.js 18+ for checks. 静态页面只需现代浏览器。Run from the repository root.

```sh
python3 tests/check.py
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

打开 / Open http://127.0.0.1:8000/ . Publish only `docs/` under the project path. 无构建、无第三方依赖。No build or third-party runtime.

[参与 · Contribute](CONTRIBUTING.md) · [隐私 · Privacy](PRIVACY.md) · [素材 · Credits](NOTICE.md) · [MIT](LICENSE) · [变更 · Changes](CHANGELOG.md) · [首发 · Launch](LAUNCH.md) · [维护 · Maintain](MAINTAIN.md)

## 留声册 · Soundtrack album

选照片 → 用自己的音乐 → 从文件选 MP3/M4A → 拖动起点试听 → 应用到照片 → 私藏。也可选 [12 首配乐](MUSIC.md)，或保存最长 15 秒的原声视频。影音仅在当前浏览器保存，不含在旧备份内。请保留原件并阅读[隐私说明](PRIVACY.md)。

Choose a photo → Use my own music → select an MP3/M4A in Files → set a start and preview → apply and save. Alternatively choose a [built-in track](MUSIC.md) or a video up to 15 seconds with its own sound. Keep original files. Browser-only album entries are excluded from JSON backups.
