'use strict';
(() => {
  const tr = (z, e) => (document.documentElement.lang === 'en' ? e : z),
    say = (...args) => ($('avStatus').textContent = tr(...args));
  let draft,
    player,
    urls = [],
    busy = false,
    db,
    dirty = false,
    items = [];
  const url = (b) => {
    const u = URL.createObjectURL(b);
    urls.push(u);
    return u;
  };
  const openDB = new Promise((resolve) => {
    try {
      const q = indexedDB.open('memory-earth-soundtrack-v1', 1);
      q.onupgradeneeded = () =>
        q.result.createObjectStore('album', {
          keyPath: 'id',
          autoIncrement: true,
        });
      q.onerror = q.onblocked = () => resolve(null);
      q.onsuccess = () => resolve(q.result);
    } catch {
      resolve(null);
    }
  });
  const pack = async (b) => b && { data: await b.arrayBuffer(), type: b.type };
  const unpack = (b) => (b?.data ? new Blob([b.data], { type: b.type }) : b);
  async function tx(op, value) {
    if (op === 'add')
      value = {
        ...value,
        file: await pack(value.file),
        sound: await pack(value.sound),
      };
    db = await openDB;
    if (!db) throw Error();
    return new Promise((resolve, reject) => {
      const t = db.transaction(
        'album',
        op === 'getAll' ? 'readonly' : 'readwrite',
      );
      const q = t
        .objectStore('album')
        [op](...(value === undefined ? [] : [value]));
      t.oncomplete = () => resolve(q.result);
      t.onabort = t.onerror = () => reject(Error());
    });
  }
  function labels() {
    $('play').textContent =
      player && !player.paused ? tr('暂停', 'Pause') : tr('播放', 'Play');
    $('mute').textContent = player?.muted
      ? tr('打开声音', 'Unmute')
      : tr('静音', 'Mute');
  }
  document.addEventListener(
    'play',
    (e) => {
      if (e.target instanceof HTMLMediaElement)
        document.querySelectorAll('audio,video').forEach((m) => {
          if (m !== e.target) m.pause();
        });
    },
    true,
  );
  addEventListener('pagehide', () =>
    document.querySelectorAll('audio,video').forEach((m) => m.pause()),
  );
  let pending = null;
  function stopOwn() {
    if (pending) {
      pending.audio.pause();
      pending.audio.remove();
      URL.revokeObjectURL(pending.url);
      pending = null;
    }
    $('editor').hidden = true;
  }
  function time(t) {
    return (
      Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0')
    );
  }
  function ownLabel() {
    if (!pending) return;
    $('startTime').textContent =
      time(+$('start').value) + ' / ' + time(pending.duration);
    $('tryOwn').textContent = pending.audio.paused
      ? tr('试听片段', 'Preview clip')
      : tr('暂停试听', 'Pause');
  }
  function stageOwn(blob, file, duration) {
    stopPreview();
    stopOwn();
    player?.pause();
    const audio = document.createElement('audio'),
      u = URL.createObjectURL(blob);
    pending = { blob, file, audio, duration, url: u };
    audio.hidden = true;
    audio.preload = 'auto';
    audio.src = u;
    audio.onplay = audio.onpause = audio.onended = ownLabel;
    $('editor').append(audio);
    $('start').max = Math.max(0, Math.floor(duration - 1));
    $('start').value = 0;
    $('editor').hidden = false;
    ownLabel();
  }
  $('start').oninput = () => {
    pending.audio.pause();
    pending.audio.currentTime = +$('start').value;
    ownLabel();
  };
  $('tryOwn').onclick = () => {
    const a = pending.audio;
    if (!a.paused) return a.pause();
    a.currentTime = +$('start').value;
    a.play().catch(() => {
      if (pending?.audio === a)
        say('无法试听，请换 MP3 或 M4A。', 'Try another MP3 or M4A.');
    });
  };
  $('useOwn').onclick = () => {
    if (!pending || busy) return;
    const { file, blob } = pending,
      start = +$('start').value;
    paint({ ...snap(), file, video: false, sound: blob, track: null, start });
    dirty = true;
    say(
      '已应用，从 ' + time(start) + ' 播放。请私藏。',
      'Applied from ' + time(start) + '. Save privately to keep.',
    );
    $('stage').scrollIntoView({ block: 'center' });
  };
  $('cancelOwn').onclick = () => {
    stopOwn();
    say('已取消，原组合保留。', 'Cancelled. Original kept.');
  };
  $('editOwn').onclick = () => {
    if (!draft?.sound || !Number.isFinite(player.duration)) return;
    stageOwn(draft.sound, draft.file, player.duration);
    $('start').value = draft.start || 0;
    ownLabel();
    $('editor').scrollIntoView({ block: 'center' });
  };
  addEventListener('languagechange-local', ownLabel);

  function paint(d) {
    stopOwn();
    $('editOwn').hidden = d?.start == null;
    $('hint').hidden = !!d?.video;

    stopPreview();
    player?.pause();
    player = null;
    urls.forEach(URL.revokeObjectURL);
    urls = [];
    draft = d;
    showChoice();
    $('stage').replaceChildren();
    $('cut').hidden = !d;
    $('music').hidden = !!d?.video;
    if (!d) return;
    $('avText').value = d.words || '';
    $('tracks').hidden = d.video;
    $('silent').disabled = !d.sound;
    if (!d.video) {
      const img = document.createElement('img');
      img.alt = tr('私藏照片', 'Private still');
      img.src = url(d.file);
      $('stage').append(img);
    }
    $('mix').hidden = !d.video && !d.sound;
    if (!$('mix').hidden) {
      const m = (player = document.createElement(d.video ? 'video' : 'audio'));
      m.controls = true;
      m.playsInline = true;
      m.preload = 'auto';
      m.src = url(d.video ? d.file : d.sound);
      m.volume = d.volume ?? 0.65;
      m.muted = !!d.muted;
      $('gain').value = Math.round(m.volume * 100);
      if (d.start > 0 && !d.video && d.sound) {
        const seek = () => {
          if (m === player && m.currentTime < d.start - 0.1)
            m.currentTime = d.start;
        };
        m.addEventListener('loadedmetadata', seek);
        m.addEventListener('play', seek);
        m.addEventListener('seeked', seek);
      }
      m.onplay = m.onpause = labels;
      m.onvolumechange = () => {
        if (m === player) {
          labels();
          $('gain').value = Math.round(m.volume * 100);
        }
      };
      m.onerror = () => {
        if (m === player)
          say(
            '无法解码，文件损坏或格式不支持。',
            'Damaged file or unsupported codec.',
          );
      };
      $('stage').append(m);
      labels();
    }
  }
  const titles = {
    song0: ['首推 · Carefree  ▶', 'Featured · Carefree  ▶'],
    song1: [
      '萌宠 · Monkeys Spinning Monkeys',
      'Pets · Monkeys Spinning Monkeys',
    ],
    song2: ['想念 · Heartbreaking', 'Longing · Heartbreaking'],
    song3: ['旧时光 · Windswept', 'Memories · Windswept'],
    song4: ['雨窗 · Dream Culture', 'Rain · Dream Culture'],
    song5: ['出发 · Inspired', 'Onward · Inspired'],
    song6: ['海风 · Bossa Antigua', 'Sea breeze · Bossa Antigua'],
    song7: ['散步 · Easy Lemon', 'Walk · Easy Lemon'],
    song8: ['咖啡 · Airport Lounge', 'Coffee · Airport Lounge'],
    song9: ['夜行 · Wallpaper', 'Night · Wallpaper'],
    song10: ['周末 · Life of Riley', 'Weekend · Life of Riley'],
    song11: ['小确幸 · Daily Beetle', 'Joy · Daily Beetle'],
  };
  let preview = null;
  const title = (k) => tr(...titles[k]);
  function showChoice() {
    $('musicLibrary').hidden = !!draft?.video;
    $('chosen').textContent =
      tr('当前 · ', 'Selected · ') +
      (draft?.track
        ? title(draft.track)
        : draft?.sound
          ? tr('自选音乐', 'My music')
          : tr('无配乐', 'No music'));
    $('use').hidden = !preview?.blob || !draft;
    $('pause').hidden = !preview?.blob;
    $('cancel').hidden = !preview;
    $('pause').textContent =
      preview?.audio && !preview.audio.paused
        ? tr('暂停试听', 'Pause')
        : tr('继续试听', 'Listen');
    for (const el of document.querySelectorAll('[data-key]')) {
      const k = el.dataset.key;
      el.textContent = (draft?.track === k ? '✓ ' : '') + title(k);
      el.setAttribute('aria-pressed', String(preview?.key === k));
    }
  }
  function stopPreview() {
    const p = preview;
    preview = null;
    if (p) {
      p.ctrl.abort();
      clearTimeout(p.timer);
      p.audio.pause();
      p.audio.remove();
      if (p.url) URL.revokeObjectURL(p.url);
    }
    $('listening').textContent = '';
    showChoice();
  }
  function previewPlay(p) {
    if (p !== preview) return;
    player?.pause();
    p.audio.play().catch(() => {
      if (preview === p)
        $('listening').textContent = tr(
          '请点继续试听，或重选曲名。',
          'Tap Listen or select again.',
        );
    });
  }
  async function listen(key) {
    if (!Object.hasOwn(titles, key)) return;
    if (busy) return;
    if (key !== 'song0') $('top').scrollIntoView({ block: 'start' });
    stopOwn();
    stopPreview();
    player?.pause();
    const p = (preview = {
      key,
      ctrl: new AbortController(),
      audio: document.createElement('audio'),
    });
    p.audio.hidden = true;
    p.audio.volume = 0.65;
    $('musicLibrary').append(p.audio);
    p.audio.onpause =
      p.audio.onplay =
      p.audio.onended =
        () => {
          if (preview !== p) return;
          $('listening').textContent =
            (p.audio.paused
              ? tr('试听暂停 · ', 'Paused · ')
              : tr('正在试听 · ', 'Playing · ')) + title(key);
          showChoice();
        };
    showChoice();
    $('listening').textContent = tr('加载中 · ', 'Loading · ') + title(key);
    p.timer = setTimeout(() => p.ctrl.abort(), 12000);
    try {
      const r = await fetch(key + '.mp3', {
        signal: p.ctrl.signal,
        credentials: 'omit',
        redirect: 'error',
      });
      if (!r.ok) throw Error();
      const b = await r.blob();
      if (p !== preview) return;
      clearTimeout(p.timer);
      await check(b, 'sound');
      if (p !== preview) return;
      p.blob = b;
      p.audio.src = p.url = URL.createObjectURL(b);
      showChoice();
      previewPlay(p);
    } catch {
      if (preview === p) {
        stopPreview();
        $('listening').textContent = tr(
          '未加载，请再点曲名或从手机选音乐。',
          'Retry the track or choose a local file.',
        );
      }
    }
  }
  for (const el of document.querySelectorAll('[data-key]'))
    el.onclick = () => listen(el.dataset.key);
  $('cancel').onclick = stopPreview;
  $('pause').onclick = () => {
    if (preview?.audio.paused) previewPlay(preview);
    else preview?.audio.pause();
  };
  $('use').onclick = () => {
    if (!preview?.blob || !draft || draft.video || busy) return;
    const { key, blob } = preview;
    paint({ ...snap(), sound: blob, track: key, start: null });
    dirty = true;
    say(
      '已选用，点播放试听组合，记得私藏。',
      'Applied. Press Play, then save privately.',
    );
  };
  $('av').addEventListener(
    'click',
    (e) => {
      if (!e.target.closest('#musicLibrary')) stopPreview();
    },
    true,
  );
  addEventListener('pagehide', stopPreview);
  addEventListener('languagechange-local', () => {
    stopPreview();
    showChoice();
  });
  showChoice();
  function snap() {
    return {
      ...draft,
      words: $('avText').value,
      volume: player?.volume ?? 0.65,
      muted: !!player?.muted,
    };
  }
  async function check(blob, kind) {
    if (
      !blob.size ||
      blob.size > { picture: 20, sound: 48, video: 40 }[kind] * 1048576
    )
      throw [
        '空文件或过大。照片最多20、音频48、视频40 MiB。',
        'Empty or too large. Photo 20, audio 48, video 40 MiB max.',
      ];
    const path = URL.createObjectURL(blob);
    const m = document.createElement(
      kind === 'picture' ? 'img' : kind === 'sound' ? 'audio' : 'video',
    );
    try {
      if (
        (kind === 'picture' &&
          !/^image\/(jpeg|png|webp|heic|heif|avif)$/.test(blob.type)) ||
        (kind === 'sound' && !blob.type.startsWith('audio/')) ||
        (kind === 'video' && !/^video\/(mp4|webm|quicktime)$/.test(blob.type))
      )
        throw Error();
      await new Promise((ok, no) => {
        const timer = setTimeout(() => no(Error()), 12000);
        m.onerror = () => {
          clearTimeout(timer);
          no(Error());
        };
        m[kind === 'picture' ? 'onload' : 'onloadeddata'] = () => {
          clearTimeout(timer);
          ok();
        };
        m.preload = 'auto';
        m.muted = true;
        m.src = path;
      });
      if (
        kind === 'video' &&
        (!m.videoWidth || !Number.isFinite(m.duration) || m.duration <= 0)
      )
        throw Error();
      if (kind === 'video' && m.duration > 15.000001)
        throw [
          '视频超过 15 秒，请先剪短。',
          'Video exceeds 15 seconds. Trim it first.',
        ];
      if (kind === 'sound' && (!Number.isFinite(m.duration) || m.duration <= 0))
        throw Error();
      return m.duration;
    } finally {
      m.removeAttribute('src');
      URL.revokeObjectURL(path);
    }
  }
  function lock(flag) {
    busy = flag;
    $('av')
      .querySelectorAll('button,textarea,input[type=file]')
      .forEach((b) => (b.disabled = flag));
    if (!flag) $('silent').disabled = !draft?.sound;
  }
  function canReplace() {
    return (
      !dirty || confirm(tr('替换未保存的草稿？', 'Replace unsaved draft?'))
    );
  }
  function photoBlob(data) {
    const bytes = Uint8Array.from(atob(data.split(',')[1]), (ch) =>
      ch.charCodeAt(0),
    );
    return new Blob([bytes], { type: 'image/jpeg' });
  }
  $('scorePhoto').onclick = () => {
    if (busy || $('portrait').hidden) return;
    load('picture', photoBlob($('portrait').src), true);
    $('av').scrollIntoView();
  };
  async function load(kind, blob, prepared = false) {
    if (busy) return;
    pending?.audio.pause();
    lock(true);
    say('正在检查…', 'Checking…');
    try {
      if (kind === 'picture' && !prepared)
        blob = photoBlob(await window.prepareSoundtrackPhoto(blob));
      const duration = await check(blob, kind);
      if (kind === 'sound') {
        if (!draft || draft.video) {
          say('请先选照片，再选音乐。', 'Choose a photo before music.');
          return;
        }
        stageOwn(blob, draft.file, duration);
        say(
          '试听后点应用，原配乐暂时保留。',
          'Preview, then apply. Previous music stays until then.',
        );
        return;
      }
      if (kind === 'picture' && draft && !draft.video)
        paint({ ...snap(), file: blob });
      else {
        if (!canReplace()) {
          say('已保留草稿。', 'Draft retained.');
          return;
        }
        paint({
          file: blob,
          video: kind === 'video',
          words: prepared ? $('mood').value : '',
        });
      }
      dirty = true;
      if (kind === 'picture')
        say(
          draft.sound ? '照片已换，音乐已保留。' : '照片已选，可再选音乐。',
          'Photo selected. Any existing audio is kept.',
        );
      else say('视频仅在本机，记得私藏。', 'Private video. Save to keep it.');
    } catch (e) {
      const a = Array.isArray(e)
        ? e
        : e.message === 'size'
          ? ['照片上限 20 MiB。', 'Photo limit 20 MiB.']
          : kind === 'picture'
            ? [
                '图片无法打开，请转为 JPG 或用截图。',
                'Try a JPEG or screenshot.',
              ]
            : kind === 'sound'
              ? [
                  '音乐无法解码，请换本地 MP3 或 WAV。',
                  'Try a downloaded MP3 or WAV.',
                ]
              : ['请选择可播放的 MP4。', 'Try MP4.'];
      say(a[0] + ' 原草稿未更改。', a[1] + ' Draft unchanged.');
    } finally {
      lock(false);
    }
  }
  for (const [id, kind] of [
    ['still', 'picture'],
    ['film', 'video'],
    ['song', 'sound'],
  ]) {
    const input = $(id + 'File');
    const cancel = () =>
      say(
        '未换素材，原组合保留。可重新点选。',
        'Nothing changed. Tap to retry.',
      );
    input.oncancel = cancel;
    input.onclick = () => {
      input.value = '';
      say(
        '请选择文件，取消会保留原组合。',
        'Choose a file. Cancel to keep current draft.',
      );
    };
    input.onchange = (e) => {
      const file = input.files[0];
      input.value = '';
      if (!file) return cancel();
      const ext = file.name.split('.').pop().toLowerCase();
      const type = {
        m4a: 'audio/mp4',
        mp3: 'audio/mpeg',
        wav: 'audio/wav',
        aac: 'audio/aac',
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        png: 'image/png',
        heic: 'image/heic',
        heif: 'image/heif',
        mp4: 'video/mp4',
        mov: 'video/quicktime',
      }[ext];
      load(
        kind,
        file.slice(0, file.size, typeof type === 'string' ? type : file.type),
      );
    };
  }
  $('avText').oninput = () => (dirty = true);
  $('silent').onclick = () => {
    paint({ ...snap(), sound: null, start: null, track: null });
    dirty = true;
    say('已移除声音。', 'Audio removed.');
  };
  $('play').onclick = () =>
    player.paused
      ? player
          .play()
          .catch(() =>
            say('播放失败，请检查格式。', 'Playback failed. Check format.'),
          )
      : player.pause();
  $('mute').onclick = () => {
    player.muted = !player.muted;
    dirty = true;
    labels();
  };
  $('gain').oninput = (e) => {
    const v = e.target.value / 100;
    player.volume = v;
    dirty = true;
    if (Math.abs(player.volume - v) > 0.01)
      say('本设备请用实体音量键。', 'Use device volume buttons.');
  };
  $('avClear').onclick = () => {
    if (canReplace()) {
      paint(null);
      dirty = false;
      say('草稿已关闭。', 'Draft closed.');
    }
  };
  function render() {
    $('avList').replaceChildren();
    for (const d of items) {
      const row = document.createElement('div'),
        open = document.createElement('button'),
        del = document.createElement('button');
      open.textContent =
        (d.video ? '▶ ' : d.sound ? '♫ ' : '▧ ') +
        (d.words || new Date(d.time).toLocaleString());
      open.onclick = () => {
        if (canReplace()) {
          paint(d);
          dirty = false;
          $('stage').scrollIntoView({ block: 'center' });
          say(
            '已打开私藏，修改后可另存。',
            'Opened. Save changes as a new item.',
          );
        }
      };
      del.textContent = tr('删除', 'Delete');
      del.onclick = async () => {
        if (!confirm(tr('永久删除此条私藏？', 'Delete this saved item?')))
          return;
        try {
          await tx('delete', d.id);
          if (draft?.id === d.id && !dirty) paint(null);
          items = items.filter((x) => x.id !== d.id);
          render();
          say('已删除私藏。', 'Saved item deleted.');
        } catch {
          say('删除失败。', 'Delete failed.');
        }
      };
      row.append(open, del);
      $('avList').append(row);
    }
  }
  $('avSave').onclick = async () => {
    if (busy || !draft) return;
    if (pending) {
      $('editor').scrollIntoView({ block: 'center' });
      say('请先应用或取消试听。', 'Apply or cancel your preview first.');
      return;
    }
    lock(true);
    try {
      const d = { ...snap(), time: Date.now() };
      delete d.id;
      if (
        items.reduce((n, x) => n + x.file.size + (x.sound?.size || 0), 0) +
          d.file.size +
          (d.sound?.size || 0) >
        128 * 1048576
      )
        throw Error();
      d.id = await tx('add', d);
      items.unshift(d);
      draft = d;
      dirty = false;
      render();
      say(
        '已私藏，刷新后点留声册回放。',
        'Saved. Reopen from the album after reload.',
      );
    } catch {
      say(
        '空间不足或存储受限（合计 128 MiB）。草稿仍在，请先释放空间。',
        'Storage restricted or full (128 MiB total). Draft retained.',
      );
    } finally {
      lock(false);
    }
  };
  addEventListener('languagechange-local', () => {
    labels();
    render();
    $('avStatus').textContent = '';
  });
  tx('getAll')
    .then((rows) => {
      items = rows
        .reverse()
        .map((d) => ({ ...d, file: unpack(d.file), sound: unpack(d.sound) }));
      render();
    })
    .catch(() =>
      say('本机存储不可用，仍可试听。', 'Storage unavailable. Preview only.'),
    );
})();
