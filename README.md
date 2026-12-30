# 记忆地球 · Memory Earth

[![Try Live](.github/try-live.svg)](https://santellanlaroccoae112-sudo.github.io/memory-earth/) [![Share an Idea](.github/share-an_idea.svg)](https://github.com/santellanlaroccoae112-sudo/memory-earth/issues/new/choose) [![License: MIT](.github/license-mit.svg)](LICENSE)

**如果收到一场雪，你会回寄怎样的窗景？**<br>
**If someone sent you snow, what would you send back from your window?**

![记忆地球手机端预览 · Memory Earth Mobile Preview](.github/preview.webp)

## 为什么做这颗地球 · How it began

做软件，我还是一个初学者。

最开始，我只是在想，如果把我们这里的一场雪，寄给一个从未见过雪的人，他会回我一张怎样的照片？

后来我想，每个人都有一些值得被记住的瞬间，有些想与世界分享，有些只想留给自己，还有一些，只希望有人能懂。

于是，我开始做《记忆地球》。

它还有很多不够完美的地方，我希望你能告诉我，它还缺少什么。

也许有一天，当我们再次打开这个地球，会发现这里也有你曾经留下的想法。

我想邀请你，从零开始，共同见证它的成长。

I’m still a beginner at making software.

At first I simply wondered what photo someone who had never seen snow would send me in return if I sent them a snowfall from where we are.

Then I thought about the moments we all have that deserve to be remembered. Some we want to share with the world. Some we want to keep to ourselves. For others, we just hope someone will understand.

That’s how I started making Memory Earth.

There’s still a lot I could do better. I hope you’ll tell me what’s missing.

Maybe one day, when we open this globe again, we’ll find an idea you left here, too.

I’d like to invite you to watch it grow with me, right from the start.

## 现在可以做什么 · Try it today

- **留下一张实拍**　选照片，手填地点和心情。浏览器缩图并移除 EXIF（含 GPS）。画面里能认出的位置仍然可见。<br>
  **Keep a photo** with a place and mood you type yourself. Resizing strips EXIF and GPS tags. Visible landmarks remain.
- **给照片配乐**　试听 [12 首免费配乐](MUSIC.md)，或选自己的音乐，拖动滑块选起点。留声册也能保存最长 15 秒的原声视频。<br>
  **Score a photo** with one of 12 free tracks or choose where your own music begins. Save videos up to 15 seconds with their original sound.
- **回寄一张窗景**　挑一到三张存好的实拍，配一句问候，在本机生成一张可以保存或分享的卡片。地点默认不写。<br>
  **Send back a window.** Turn one to three saved photos and a question into a card, made on your device. The place is left off unless you add it.
- **看看另一扇窗**　拖动地球切换城市，对照两扇虚构示例窗的当地时间。回信和鼓励只在本机演示。<br>
  **Turn the globe** to compare local times in two fictional windows. Replies and cheers are local simulations.
- **自己保管记录**　无需账号，不上传。记录以明文留在当前浏览器。文字和实拍分别导出 JSON，文字还可复制备份。留声册不含在备份里，请保留原件。<br>
  **Keep your records locally.** No account or uploads. Browser storage is unencrypted. Export journal and photo JSON separately or copy a text backup. Keep your originals because backups exclude the soundtrack album.

## 不写代码也能参与 · No coding needed

[提个想法 · Feature idea](https://github.com/santellanlaroccoae112-sudo/memory-earth/issues/new?template=feature-idea.yml) · [手机问题 · Mobile bug](https://github.com/santellanlaroccoae112-sudo/memory-earth/issues/new?template=mobile-bug.yml) · [配乐与文案 · Music and copy](https://github.com/santellanlaroccoae112-sudo/memory-earth/issues/new?template=music-and-copy.yml)

没有 GitHub 账号？在[一起完善](https://santellanlaroccoae112-sudo.github.io/memory-earth/#join)复制建议，粘贴到首发视频评论区。写下点了哪里、期待什么、实际看到了什么。请勿公开照片、备份或个人信息。

No GitHub account? Copy a suggestion from [Join](https://santellanlaroccoae112-sudo.github.io/memory-earth/#join) into the launch video comments. Tell us what you tapped, expected and saw. Keep personal details, photos and backups private.

## 本地开发 · For developers

需要 Git、Python 3.9+ 和 Node 18+。无需构建或安装项目依赖。<br>
Use Git, Python 3.9+ and Node 18+. No build or package installation.

```sh
git clone https://github.com/santellanlaroccoae112-sudo/memory-earth.git && cd memory-earth
python3 tests/check.py
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

打开 / Open [localhost](http://127.0.0.1:8000/). 仅发布 `docs/` · Publish only `docs/`.

**Good First Issues** · 检查窄屏按钮换行、补充键盘操作测试、润色双语提示。<br>
Try checking button wrapping on narrow screens, adding keyboard tests or improving bilingual prompts.

## 文档与许可 · Docs and licensing

代码、原创 SVG 和脱敏界面预览图采用 [MIT](LICENSE)。Kevin MacLeod 的 12 首配乐采用 CC BY 4.0，再分享时请保留[曲目署名与许可](MUSIC.md)。用户本机照片、音频和视频不在 MIT 授权范围内。

[MIT](LICENSE) covers the code, original SVGs and desensitized UI preview. The 12 Kevin MacLeod tracks use CC BY 4.0. Keep the [music credits and license](MUSIC.md) when sharing. MIT excludes users’ local photos, audio and videos.

[参与 · Contribute](CONTRIBUTING.md) · [隐私 · Privacy](PRIVACY.md) · [素材 · Notice](NOTICE.md) · [变更 · Changes](CHANGELOG.md) · [首发 · Launch](LAUNCH.md) · [维护 · Maintain](MAINTAIN.md)
