'use strict';
(() => {
  const photoKey = 'memory-earth-shots-v1';
  const jpeg = 'data:image/jpeg;base64,';
  const maxChars = 3000000;
  const fail = () => { throw new Error('invalid'); };
  const check = ok => { if (!ok) fail(); };
  const say = (a,b) => $('photoStatus').textContent = t(a,b);
  const report = (a,b) => $('albumStatus').textContent = t(a,b);
  const exact = (obj,names) => obj && Object.keys(obj).sort().join(',')===names;
  let saved=[], previous=null, blocked=false, preview='', selected=null, busy=false;

  function dimensions(w,h) {
    if (!w || !h || w>12000 || h>12000 || w*h>50000000) throw Error('size');
  }
  // Inspect the container before allocating a decoded bitmap. The browser is
  // still required to decode it. The picker MIME and filename are never trusted.
  function inspect(bytes,backup=false) {
    const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.length);
    const u16=i=>v.getUint16(i), u32=i=>v.getUint32(i);
    const tag=i=>String.fromCharCode(...bytes.subarray(i,i+4));
    if (u16(0)===0xffd8) {
      let frame=false;
      for (let i=2;i<bytes.length;) {
        check(bytes[i++]===255);
        while(bytes[i]===255) i++;
        const marker=bytes[i++], n=u16(i);
        check(n>=2 && i+n<=bytes.length);
        if (backup) check((marker<224 || marker>239) && marker!==254);
        if ([192,193,194].includes(marker)) {
          check(!frame && n>=8);
          const w=u16(i+5),h=u16(i+3);
          dimensions(w,h);
          if(backup) check(Math.max(w,h)<=1440);
          frame=true;
        }
        if(marker===218) {
          check(frame && u16(bytes.length-2)===0xffd9);
          return 'image/jpeg';
        }
        i+=n;
      }
      fail();
    }
    if(backup) fail();
    if(u32(0)===0x89504e47 && u32(4)===0x0d0a1a0a && tag(12)==='IHDR') {
      dimensions(u32(16),u32(20));
      check(tag(bytes.length-8)==='IEND');
      return 'image/png';
    }
    if(tag(0)==='RIFF' && tag(8)==='WEBP') {
      check(v.getUint32(4,true)+8===bytes.length);
      const type=tag(12);
      if(type==='VP8X') {
        check(!(bytes[20]&2));
        const le=i=>bytes[i]+256*bytes[i+1]+65536*bytes[i+2];
        dimensions(le(24)+1,le(27)+1);
      } else if(type==='VP8 ') dimensions(v.getUint16(26,true)&16383,v.getUint16(28,true)&16383);
      else if(type==='VP8L') {
        const bits=v.getUint32(21,true);
        dimensions(1+(bits&16383),1+((bits>>>14)&16383));
      } else fail();
      return 'image/webp';
    }
    if(tag(4)==='ftyp' && ['heic','heix','mif1','hevc','hevx','avif'].includes(tag(8))) {
      let found=false;
      function boxes(start,end,level) {
        for(let i=start;i<end;) {
          let n=u32(i);
          const type=tag(i+4);
          if(n===1) {
            check(u32(i+8)===0 && u32(i+12)>=16 && type==='mdat');
            n=u32(i+12);
          } else if(n===0 && type==='mdat') n=end-i;
          check(n>=8 && i+n<=end);
          if(level===3 && type==='ispe') {
            check(n>=20);
            dimensions(u32(i+12),u32(i+16));
            found=true;
          } else if(type===['meta','iprp','ipco'][level]) {
            boxes(i+(level===0?12:8),i+n,level+1);
          }
          i+=n;
        }
      }
      boxes(0,bytes.length,0);
      check(found);
      return tag(8)==='avif'?'image/avif':'image/heic';
    }
    fail();
  }

  // Some native canvas encoders add a new EXIF block. Remove all APP
  // segments and comments before storage, even if they came from the encoder.
  function stripHeaders(data) {
    const raw=atob(data.slice(jpeg.length));
    let out=raw.slice(0,2);
    for(let i=2;i<raw.length;) {
      check(raw.charCodeAt(i)===255);
      const marker=raw.charCodeAt(i+1);
      if(marker===218) return jpeg+btoa(out+raw.slice(i));
      const len=raw.charCodeAt(i+2)*256+raw.charCodeAt(i+3);
      check(len>=2 && i+2+len<=raw.length);
      if((marker<224 || marker>239) && marker!==254) out+=raw.slice(i,i+2+len);
      i+=2+len;
    }
    fail();
  }

  async function encode(bytes,backup=false) {
    const type=inspect(bytes,backup);
    const url=URL.createObjectURL(new Blob([bytes],{type}));
    const image=new Image();
    try {
      image.src=url;
      // HTMLImageElement applies EXIF orientation before drawImage.
      try { await image.decode(); }
      catch { throw Error(type==='image/heic'?'heic':'invalid'); }
      const w=image.naturalWidth,h=image.naturalHeight;
      dimensions(w,h);
      const canvas=document.createElement('canvas');
      const ctx=canvas.getContext('2d',{alpha:false});
      for(const [side,q] of [[1440,.83],[1200,.76],[960,.71],[720,.63]]) {
        const scale=Math.min(1,side/Math.max(w,h));
        canvas.width=Math.max(1,Math.round(w*scale));
        canvas.height=Math.max(1,Math.round(h*scale));
        ctx.fillStyle='#fff';
        ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.drawImage(image,0,0,canvas.width,canvas.height);
        const result=canvas.toDataURL('image/jpeg',q);
        if(result.startsWith(jpeg) && result.length<=380000) return stripHeaders(result);
      }
      fail();
    } finally {
      URL.revokeObjectURL(url);
      image.removeAttribute('src');
    }
  }
  // The soundtrack album uses the same size, orientation and metadata rules.
  window.prepareSoundtrackPhoto = async file => {
    if (file.size > 20*1024*1024) throw Error('size');
    return encode(new Uint8Array(await file.arrayBuffer()));
  };
  window.savedShots = () => saved;
  const packPhotos=items=>JSON.stringify({format:photoKey,items});
  function parse(raw) {
    check(raw.length<=maxChars);
    const obj=JSON.parse(raw);
    check(exact(obj,'format,items') && obj.format===photoKey && Array.isArray(obj.items) && obj.items.length<=12);
    const dates=new Set();
    return obj.items.map(x=>{
      check(exact(x,'date,mood,pic,where') && Number.isSafeInteger(x.date) && x.date>0 && x.date<8640000000000000 && !dates.has(x.date));
      dates.add(x.date);
      check(typeof x.where==='string' && x.where.length<=60 && typeof x.mood==='string' && x.mood.length<=300);
      check(typeof x.pic==='string' && x.pic.length<=380000 && x.pic.startsWith(jpeg));
      const b64=x.pic.slice(jpeg.length);
      const binary=atob(b64);
      check(btoa(binary)===b64);
      inspect(Uint8Array.from(binary,c=>c.charCodeAt(0)),true);
      return {date:x.date,where:x.where,mood:x.mood,pic:x.pic};
    });
  }
  function write(next) {
    try {
      check(!blocked && next.length<=12 && localStorage.getItem(photoKey)===previous);
      const data=packPhotos(next);
      check(data.length<=maxChars);
      localStorage.setItem(photoKey,data);
      previous=data;
      saved=next;
      window.dispatchEvent(new Event('shots-changed'));
      return true;
    } catch {
      const args=['未写入。空间不足、已达上限、存储受限或其他标签页有更新。旧记录未改，请先备份。','Not saved. Storage unavailable, album full or changed in another tab. Old entries unchanged. Back up first.'];
      say(...args);
      report(...args);
      return false;
    }
  }
  function show(x) {
    selected=x;
    preview=x?.pic || '';
    $('where').value=x?.where || '';
    $('mood').value=x?.mood || '';
    say('','');
    renderPhotos();
  }
  function renderPhotos() {
    $('mine').setAttribute('aria-label',t('我的实拍','My photos'));
    $('portrait').hidden=!preview;
    $('portrait').alt=t('我的实拍','My photo');
    if(preview) $('portrait').src=preview;
    else $('portrait').removeAttribute('src');
    $('pick').hidden=!!preview;
    $('tools').hidden=!preview;
    $('resetShot').hidden=!saved.length || !!selected;
    $('moment').textContent=selected ? t('本机已存 · ','On device · ')+new Date(selected.date).toLocaleString(locale()) :
      preview ? t('预览 · 尚未保存','Preview · not saved') : t('我的此刻 · 仅本机','My moment · on device');
    if(selected && (selected.where!==$('where').value || selected.mood!==$('mood').value))
      $('moment').textContent=t('配文已修改 · 尚未另存','Caption edited · not saved');
    $('keep').textContent=selected ? t('另存为新实拍','Save as new') : t('仅存本机','Save on this device');
    $('count').textContent=t('我的实拍 · '+saved.length+' 张　查看、删除与备份','My photos · '+saved.length+'　View, delete & back up');
    $('album').replaceChildren(...saved.map(x=>{
      const row=document.createElement('div'), view=document.createElement('button'), del=document.createElement('button');
      const img=new Image(), text=document.createElement('span');
      img.src=x.pic;
      img.alt='';
      text.textContent=[new Date(x.date).toLocaleString(locale()),x.where,x.mood].filter(Boolean).join('\n');
      view.append(img,text);
      view.onclick=()=>{show(x);$('mine').scrollIntoView();$('change').focus({preventScroll:true});};
      del.textContent=t('删除','Delete');
      del.onclick=()=>{
        if(!confirm(t('删除这张本机实拍及配文？已导出的副本不会删除。','Delete this photo and caption from this browser? Exported copies remain.'))) return;
        if(write(saved.filter(y=>y!==x))) {
          if(selected===x) show(saved[0]); else renderPhotos();
          report('已从本机删除。','Deleted locally.');
        }
      };
      row.append(view,del);
      return row;
    }));
    for (const el of document.querySelectorAll('#mine button,#library button')) el.disabled=busy;
    $('keep').disabled=busy || !preview || blocked;
    $('photoExport').disabled=busy || !saved.length;
    $('photoRestore').disabled=busy || blocked;
    if(blocked) say('实拍存储不可用或数据异常，只可预览。','Photo storage unavailable or invalid. Preview only.');
  }
  function working(value) { busy=value; renderPhotos(); }
  $('pick').onclick=$('change').onclick=()=>$('photo').click();
  $('remove').onclick=()=>show(null);
  $('resetShot').onclick=()=>show(saved[0]);
  $('photo').onchange=async e=>{
    const file=e.target.files[0];
    e.target.value='';
    if(!file || busy) return;
    working(true);
    say('正在本机处理…','Processing locally…');
    try {
      if(file.size>20*1024*1024) throw Error('size');
      preview=await encode(new Uint8Array(await file.arrayBuffer()));
      selected=null;
      say('已去除原图元数据。保存会新增一条记录。','Original metadata discarded. Saving adds a new entry.');
    } catch(err) {
      if(err.message==='size') say('图片过大。请选择 20 MiB、5000 万像素、单边 12000 像素以内的图片。','Too large. Limit 20 MiB, 50 MP and 12,000 px per side.');
      else if(err.message==='heic') say('此浏览器无法解码 HEIC，可选截图或先转为 JPEG。','This browser cannot decode HEIC. Use a screenshot or convert to JPEG.');
      else say('图片损坏或格式不支持，请选 JPEG、PNG、静态 WebP，或将 HEIC 转为 JPEG。','Invalid or unsupported image. Try JPEG, PNG or still WebP. Convert HEIC to JPEG if needed.');
    } finally { working(false); }
  };
  for(const id of ['where','mood']) $(id).oninput=()=>{
    if(selected) {
      $('moment').textContent=t('配文已修改 · 尚未另存','Caption edited · not saved');
      say('','');
    }
  };
  $('keep').onclick=()=>{
    if(!preview || busy) return;
    persistOnce('photo');
    let date=Date.now();
    while(saved.some(x=>x.date===date)) date++;
    const x={date,where:$('where').value.trim(),mood:$('mood').value.trim(),pic:preview};
    if(write([x,...saved])) {
      show(x);
      report('','');
      say('实拍与配文已存此浏览器，未发送。往下可做成窗景卡片。','Photo and caption saved in this browser. Nothing sent. Make a window card below.');
    }
  };
  $('photoExport').onclick=()=>{
    if(!saved.length || !confirm(t('导出全部实拍、手填地点和心情到未加密的 JSON？不含文字日记。请勿公开。','Export all photos, places and moods as unencrypted JSON? Journal excluded. Keep it private.'))) return;
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([packPhotos(saved)],{type:'application/json'}));
    a.download='memory-earth-photos-'+Date.now()+'.json';
    a.click();
    if(wechat) report('已请求下载。微信可能拦截下载，可在系统浏览器中打开。','Download requested. WeChat may block downloads. Try opening in your system browser.');
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  };
  $('photoRestore').onclick=()=>$('photoFile').click();
  $('photoFile').onchange=async e=>{
    const file=e.target.files[0];
    e.target.value='';
    if(!file || busy) return;
    working(true);
    report('正在本机校验…','Checking locally…');
    try {
      check(file.size<=3100000);
      const items=parse(new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer()));
      const fresh=[];
      let skipped=0;
      for(const item of items) {
        if(saved.some(x=>x.date===item.date)) {
          skipped++;
          continue;
        }
        const binary=atob(item.pic.slice(jpeg.length));
        const bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
        const clean=await encode(bytes, true);
        fresh.push({...item,pic:clean});
      }
      if(!fresh.length) {
        if(skipped) return report('没有新增实拍，已跳过 '+skipped+' 张已存在。','No new photos. Skipped '+skipped+' existing.');
        return report('没有新增实拍。','No new photos.');
      }
      if(saved.length+fresh.length>12)
        return report('恢复后将超过 12 张上限（当前 '+saved.length+' 张，新增 '+fresh.length+' 张）。请先删除部分旧实拍。','Restoring would exceed the 12-photo limit ('+saved.length+' saved + '+fresh.length+' new). Delete some first.');
      const message=skipped
        ? t('合并 '+fresh.length+' 张实拍（跳过 '+skipped+' 张已存在）？只存本机。','Merge '+fresh.length+' photos (skipping '+skipped+' existing) locally?')
        : t('合并 '+fresh.length+' 张实拍及配文？只存本机。','Merge '+fresh.length+' photos and captions locally?');
      if(!confirm(message)) return report('已取消。','Cancelled.');
      if(write([...fresh,...saved])) {
        show(saved[0]);
        if(skipped) report('已恢复 '+fresh.length+' 张，跳过 '+skipped+' 张已存在。','Restored '+fresh.length+', skipped '+skipped+' existing.');
        else report('已恢复 '+fresh.length+' 张实拍。','Restored '+fresh.length+' photos.');
      }
    } catch { report('实拍备份无效、过大或记录冲突。未更改。','Invalid, oversized or conflicting photo backup. No changes.'); }
    finally { working(false); }
  };
  try {
    previous=localStorage.getItem(photoKey);
    if(previous!==null) saved=parse(previous);
  } catch { blocked=true; }
  show(saved[0]);
  window.addEventListener('languagechange-local',()=>{say('','');report('','');renderPhotos();});
})();
