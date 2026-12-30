'use strict';
(() => {
  // Draws a picture from photos already saved on this device. Nothing is sent
  // unless the visitor saves or shares the finished image themselves.
  const W = 1080, H = 1440, PAD = 72, serif = 'ui-serif, "Songti SC", "Noto Serif CJK SC", Georgia, serif';
  const sans = 'system-ui, sans-serif';
  const asks = [
    ['如果收到一场雪，你会回寄怎样的窗景？', 'If someone sent you snow, what would you send back?'],
    ['你的城市下雪了吗？去年陪你看雪的人，还在吗？', 'Is it snowing where you are? Who watched it with you last year?'],
    ['如果今年只留三张照片，你会先挂哪一张？', 'If you could keep just three photos, which would you hang first?'],
  ];
  let ask = 0, picked = [], url = '', file = null, making = false, run = 0, touched = false;
  const say = (a, b) => ($('cardStatus').textContent = t(a, b));
  const chosen = () => picked.map(d => window.savedShots().find(x => x.date === d)).filter(Boolean);

  function clear() {
    run++;
    if (url) URL.revokeObjectURL(url);
    url = '';
    file = null;
    $('cardOut').hidden = true;
    $('cardImage').removeAttribute('src');
    say('', '');
  }
  function choices() {
    const shots = window.savedShots();
    picked = picked.filter(d => shots.some(x => x.date === d));
    // Follow the newest photo until the visitor makes their own selection.
    if (shots.length && (!touched || !picked.length)) picked = [shots[0].date];
    $('cardEmpty').hidden = !!shots.length;
    $('cardForm').hidden = !shots.length;
    $('cardAsks').replaceChildren(...asks.map((words, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = t(...words);
      b.setAttribute('aria-pressed', String(i === ask));
      b.onclick = () => { ask = i; clear(); choices(); $('cardAsks').children[i].focus(); };
      return b;
    }));
    $('cardPhotos').replaceChildren(...shots.map((x, i) => {
      const b = document.createElement('button'), img = new Image(), n = picked.indexOf(x.date);
      b.type = 'button';
      img.src = x.pic;
      img.alt = '';
      b.append(img);
      if (n >= 0) {
        const mark = document.createElement('b');
        mark.textContent = n + 1;
        b.append(mark);
      }
      b.setAttribute('aria-pressed', String(n >= 0));
      b.setAttribute('aria-label', [t('照片 ', 'Photo ') + (i + 1), x.where, x.mood].filter(Boolean).join(' · '));
      b.onclick = () => {
        const full = n < 0 && picked.length === 3;
        if (!full) {
          touched = true;
          if (n < 0) picked.push(x.date);
          else if (picked.length > 1) picked.splice(n, 1);
          clear();
          choices();
        } else say('最多三张。先取消一张再选。', 'Three at most. Unselect one first.');
        $('cardPhotos').children[i].focus();
      };
      return b;
    }));
    $('makeCard').disabled = making || !shots.length;
  }
  function lines(ctx, text, width, max) {
    // Keep Latin words whole; Chinese may break after any character.
    const parts = text.replace(/\s+/g, ' ').trim().match(/[\p{Script=Latin}\p{N}'’.,!?;:-]+ ?|[\s\S]/gu) || [];
    const out = [''];
    for (const part of parts) {
      for (const bit of ctx.measureText(part).width > width ? Array.from(part) : [part]) {
        const last = out.length - 1;
        if (ctx.measureText((out[last] + bit).trimEnd()).width <= width || /^[，。？！、；：”’]$/.test(bit)) out[last] += bit;
        else out.push(bit.trimStart());
      }
    }
    if (out.length > max) {
      out.length = max;
      let end = out[max - 1].trimEnd();
      while (end && ctx.measureText(end + '…').width > width) end = Array.from(end).slice(0, -1).join('');
      out[max - 1] = end + '…';
    }
    return out;
  }
  function photo(ctx, img, x, y, w, h, whole) {
    let dw = w, dh = h, sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
    if (whole) {
      const s = Math.min(w / sw, h / sh);
      dw = sw * s;
      dh = sh * s;
      x += (w - dw) / 2;
      y += (h - dh) / 2;
    } else {
      const s = Math.max(w / sw, h / sh);
      sx = (sw - w / s) / 2;
      sy = (sh - h / s) / 2;
      sw = w / s;
      sh = h / s;
    }
    ctx.fillStyle = '#f4f5ee';
    ctx.fillRect(x - 10, y - 10, dw + 20, dh + 20);
    ctx.drawImage(img, sx, sy, sw, sh, x, y, dw, dh);
  }
  async function make() {
    const shots = chosen();
    if (!shots.length || making) return;
    clear();
    const mine = run;
    making = true;
    $('makeCard').disabled = true;
    say('正在本机生成…', 'Making it on this device…');
    try {
      const images = await Promise.all(shots.map(async x => {
        const img = new Image();
        img.src = x.pic;
        await img.decode();
        return img;
      }));
      const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d', {alpha: false});
      canvas.width = W;
      canvas.height = H;
      const sky = ctx.createLinearGradient(0, 0, W * .4, H);
      sky.addColorStop(0, '#1b4260');
      sky.addColorStop(1, '#081523');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);
      ctx.textBaseline = 'top';

      const inner = W - PAD * 2;
      let y = PAD;
      ctx.font = '600 54px ' + serif;
      ctx.fillStyle = '#ffda9e';
      const words = t(...asks[ask]), halves = words.match(/^(.*?[，,？?])\s*(.+)$/)?.slice(1) || [words];
      for (const line of halves.flatMap(half => lines(ctx, half, inner, 2))) { ctx.fillText(line, PAD, y); y += 72; }
      const top = y + 34;

      const first = shots[0];
      ctx.font = '38px ' + serif;
      const mood = first.mood ? lines(ctx, first.mood, inner, 3) : [];
      const footer = H - PAD - 30, metaY = footer - 66, moodY = metaY - mood.length * 56 - 14;
      const room = moodY - 38 - top, gap = 34;
      if (images.length === 1) photo(ctx, images[0], PAD + 10, top, inner - 20, room, true);
      else {
        const big = Math.round((room - gap) * .62), small = room - gap - big, count = images.length - 1;
        const w = (inner - 20 - gap * (count - 1)) / count;
        photo(ctx, images[0], PAD + 10, top, inner - 20, big, false);
        images.slice(1).forEach((img, i) => photo(ctx, img, PAD + 10 + i * (w + gap), top + big + gap, w, small, false));
      }
      ctx.fillStyle = '#f4f5ee';
      mood.forEach((line, i) => ctx.fillText(line, PAD, moodY + i * 56));
      ctx.font = '28px ' + sans;
      ctx.fillStyle = '#bdcedc';
      const day = new Date(first.date).toLocaleDateString(locale(), {year: 'numeric', month: 'long', day: 'numeric'});
      const meta = [$('cardPlace').checked && first.where, $('cardDate').checked && day].filter(Boolean).join(' · ');
      if (meta) ctx.fillText(lines(ctx, meta, inner, 1)[0], PAD, metaY);
      ctx.strokeStyle = ctx.fillStyle = '#ffda9e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(PAD + 14, footer + 15, 13, 0, Math.PI * 2);
      ctx.stroke();
      dotAt(ctx, PAD + 14, footer + 15);
      ctx.font = '600 28px ' + sans;
      ctx.fillText('记忆地球 · Memory Earth', PAD + 44, footer);

      const blob = await new Promise(done => canvas.toBlob(done, 'image/jpeg', .9));
      if (!blob) throw Error();
      if (mine !== run) return;
      file = new File([blob], 'memory-earth-card.jpg', {type: 'image/jpeg'});
      url = URL.createObjectURL(blob);
      $('cardImage').src = url;
      $('cardImage').alt = t('窗景卡片：', 'Window card: ') + t(...asks[ask]);
      $('cardOut').hidden = false;
      let can = false;
      try { can = !!navigator.canShare?.({files: [file]}); } catch {}
      $('shareCard').hidden = !can;
      say('做好了。手机可长按图片保存。', 'Ready. On a phone, press and hold the picture to save it.');
      $('cardOut').scrollIntoView({block: 'nearest'});
    } catch {
      if (mine === run) say('没能生成，请换一张照片再试。', 'Could not make the card. Try another photo.');
    } finally {
      making = false;
      $('makeCard').disabled = !window.savedShots().length;
    }
  }
  function dotAt(ctx, x, y) {
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  $('makeCard').onclick = make;
  $('cardPlace').onchange = $('cardDate').onchange = clear;
  $('saveCard').onclick = () => {
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    a.click();
    if (wechat) say('微信可能拦截下载，请长按图片保存。', 'WeChat may block downloads. Press and hold the picture instead.');
  };
  $('shareCard').onclick = async () => {
    try { await navigator.share({files: [file]}); }
    catch (e) { if (e.name !== 'AbortError') say('分享没有打开，请先保存图片。', 'Sharing did not open. Save the picture instead.'); }
  };
  addEventListener('shots-changed', () => { clear(); choices(); });
  addEventListener('languagechange-local', () => { clear(); choices(); });
  choices();
})();
