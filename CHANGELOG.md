# 变更 · Changes

## 1.0.0-rc.1

首个公开静态候选。双语地球、五城时钟、示例回信与鼓励、手选地点、模拟范围、本机记录和 JSON 合并恢复。无服务端、迁移或账号。

First public static candidate. Bilingual globe, five city clocks, sample replies and cheers, manual places, simulated audiences, local entries and JSON merge restore. No backend, migration or accounts.

## 1.0.0-rc.2

首页改为本机实拍，增加方向处理、缩图、手填地点与心情、删除和独立备份。插画转为可选示例。旧文字记录和备份格式保留。

The main card now accepts local photos with orientation handling, resizing, manual place and mood, deletion and separate backups. Illustrations are optional examples. Existing journal storage and text backup formats are unchanged.

## PR #1 · 开源入口 · Open-source entry

完善 GitHub 项目介绍与参与入口。Added GitHub project and contribution guidance.

## PR #2 · 私人留声册 · Private soundtrack album

加入照片配乐、自选音乐起点、短视频和 Kevin MacLeod 的 12 首 CC BY 4.0 曲目。

Added photo soundtracks, custom music offsets, short videos and 12 Kevin MacLeod tracks under CC BY 4.0.

## PR #3 · P0 隐私与移动端 · Privacy and mobile

移除可识别来源的城市名，首页展示双窗示例，优化 iOS、微信音频播放及 IndexedDB v2 存储。

Removed the identifying city name, featured two sample windows and improved iOS and WeChat playback and IndexedDB v2 storage.

## P1 首发完善 · Launch polish

实拍恢复跳过本机已有时间戳并汇总结果，超限时整批不写入。试听栏吸底，点空白继续播放。修正 WebKit 媒体释放顺序与切换英文后的残留提示，补充微信导出指引、双语首页、手机预览和分类反馈表单。

Photo restore skips existing timestamps, reports counts and rejects over-limit merges without writing. Sticky previews keep playing across blank taps. Updated WebKit media cleanup, language switching, WeChat download guidance, bilingual README, mobile preview and issue forms.

## 窗景卡片 · Window card

用一到三张已存实拍和一句问候，在本机生成可保存、可分享的卡片。首页突出添加实拍，合并重复的隐私说明，补充网页简介，示例窗坐标改为大致位置。

Make a card on your device from one to three saved photos and a question, then save or share it. Clearer first step, fewer repeated privacy notes, page description added and sample-window coordinates made approximate.
