# 隐私 · Privacy

页面只请求本站静态文件，不接分析、登录、定位、相机或消息服务。时钟使用设备时间与浏览器时区资料。访问托管站时，服务商可收到 IP、浏览器信息与请求路径。主动点击 GitHub 链接会打开外站，发言公开。

Only static site files are requested. No analytics, authentication, location, camera or messaging service. Clocks rely on device time and browser time-zone data. Hosts may receive IP, browser information and requested paths. Following GitHub links visits another site. Posts there are public.

语言偏好、时间、文字、手选地点、记录类型及模拟范围明文存于 localStorage。相同来源的其他项目也可能读取，共用设备、隐私模式、存储受限或清理数据都有风险。请勿写入敏感信息。逐条删除或清除站点数据可移除本机记录，后者也可能影响同源其他项目。已下载的文件需单独删除。

Language preference, timestamps, text, selected place, entry type and simulated audience use unencrypted localStorage. Other same-origin projects may access it. Shared devices, private mode, quotas and clearing data carry risks. Avoid sensitive information. Delete individual entries or clear site data, which may affect other projects on the same origin. Delete downloaded copies separately.

文字日记仅导入自己保管的本版文字 JSON，最大 2 MB，确认后合并。旧服务的账号和资料不支持导入。草稿不自动保存。For the journal, only restore your own text JSON from this edition, up to 2 MB. Confirm to merge. Legacy accounts and data are unsupported. Drafts are not autosaved.

## 我的实拍 · My photos

只读取你在系统选择器内选定的文件。可选 JPEG、PNG、静态 WebP 和浏览器能解码的常见 HEIC，限 20 MiB、5000 万像素、单边 12000 像素。若设备不支持 HEIC，请在本机转为 JPEG。浏览器依据方向显示，缩至最长边不超过 1440 像素，转为 JPEG 后移除附加元数据。原文件名、GPS 和原文件不存储。画面本身、手填地点或心情仍可能暴露隐私。

Only the file you pick is read. JPEG, PNG, still WebP and common browser-decodable HEIC containers are supported up to 20 MiB, 50 MP and 12,000 pixels per side. Convert unsupported HEIC to JPEG locally. The browser applies orientation and resizes to at most 1,440 pixels per side. Extra metadata is removed after JPEG encoding. No original filename, GPS or original file is stored. Visible details and captions can still reveal private information.

点击保存才写入此来源的明文 localStorage，存缩图、配文和保存时间。上限 12 张，合计最多 300 万个 JSON 字符，实际取决于浏览器可用空间。失败不覆盖旧记录。实拍不会随文字导出。需在「我的实拍」另选导出，确认后生成未加密 JSON，含全部已存实拍、地点、心情及保存时间。仅恢复自己保管的实拍备份，最多 3.1 MB。恢复时跳过与本机已存实拍时间戳相同的记录，保留本机版本。新增照片经校验和重新编码后合并，画质可能变化。完成后提示恢复数量，有跳过时同时提示跳过数量。备份不替代相册原件。

Save writes reduced images, captions and save times to unencrypted localStorage on this origin. Up to 12 photos and 3 million JSON characters, subject to space. Failed writes leave old records intact. Text exports omit photo entries. Separately choosing and confirming photo export downloads an unencrypted JSON containing all saved pictures, places, moods and save times. Restore only your own photo backups up to 3.1 MB. Restore skips timestamps already saved locally and keeps the local versions. New photos are validated and re-encoded before merging. Quality may change. The result reports how many were restored and, where applicable, how many were skipped. Keep your originals.

## 窗景卡片 · Window card

卡片由已存实拍在本机绘制，不上传，也不另存一份。第一张的心情会写在卡片上，日期默认写上，地点需自己勾选。保存或分享后，图片由你选择的应用处理，看到的人能看到画面和文字。

Cards are drawn on this device from saved photos. They are not uploaded or kept by the page. The first photo's mood is printed, the date is on by default and the place only if you tick it. Once saved or shared, the picture is handled by the app you choose, and anyone who sees it can see the photos and text.

## 留声册 · Soundtrack album

照片沿用实拍缩图处理。私藏时，配文、起点、完整音频或视频（可能含位置等元数据）保存在本站来源的未加密 IndexedDB，受上述同源和清理风险影响。自选音频最多 48 MiB、视频 40 MiB，单窗口按 128 MiB 总量检查。删除实拍与删除留声册副本相互独立。仅使用有权使用的文件。试听内置曲目按需请求本站固定 MP3，托管方能看到曲目路径。个人文件与文件名不会上传。

Photos follow the same resizing process. Save stores captions, start offsets and full audio or video (possibly including location metadata) in unencrypted same-origin IndexedDB with the same access and clearing risks. Limits are 48 MiB per audio file and 40 MiB per video, with a 128 MiB total check per window. Delete album copies separately from My photos. Use authorized files only. Built-in previews request fixed MP3 paths visible to the host. Personal files and filenames stay local.
