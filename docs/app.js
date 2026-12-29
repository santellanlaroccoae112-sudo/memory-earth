'use strict';
const $ = id => document.getElementById(id);
const key = 'memory-earth-public-v1';
let en = !/^zh/i.test(navigator.language), selectedCity = 1, other = 1, entries = [], locked = false;
try {
  const pref = localStorage.getItem(key+'-lang');
  if (pref) en = pref === 'en';
} catch {}
const t = (zh, english) => en ? english : zh;
const cities = [
  ['我们这里','Where we are','Asia/Shanghai',120.38,36.07,
   '2026 年，我们这里下了一场雪。看着海边的屋顶一点点变白，我想起小时候，每逢下雪，总有人比我先醒。',
   'It snowed where we are in 2026. As the rooftops by the sea turned white, I remembered how someone always woke up before me on snowy mornings.',
   '我家也有这样一个人。今早她发来一张窗外的照片，只有两个字，快看。',
   'Someone like that sent me a photo through her window this morning. Just one word. “Look.”'],
  ['镰仓','Kamakura','Asia/Tokyo',139.5,35.31,
   '那天明明坐过了三站，你怎么也没提醒我？','We rode three stops too far. How come you didn’t say anything?',
   '也许你身旁的人，只想让你多看三站的海。','Maybe the person beside you wanted you to have three more stops of ocean.'],
  ['里斯本','Lisbon','Europe/Lisbon',-9.14,38.72,
   '太阳落进河里时，妈妈终于学会了用手机拍照。第一张拍的是我。','At sunset Mum learned to use the camera on her phone. Her first picture was of me.',
   '那你一定比晚霞还好看。','You must have outshone the sunset.'],
  ['里约','Rio','America/Sao_Paulo',-43,-23,
   '海边的球赛散了，沙滩上还留着两只当球门的拖鞋。','The game ended. Two sandals still marked the goal on the beach.',
   '明天换我守门吧。','I’ll be in goal tomorrow.'],
  ['悉尼','Sydney','Australia/Sydney',151,-34,
   '搬来第一天，从窗边看见了出海的第一班船。','My first day here. I watched the first ferry leave from my window.',
   '愿你也慢慢找到回家的路。','I hope this place starts to feel like home.']
];
const nameAt = i => cities[i][+en];
const hearts = new Set();
const locale = () => en ? 'en-GB' : 'zh-CN';
function tick() {
  const now = new Date();
  $('localNow').dateTime=now.toISOString();
  $('localNow').textContent=t('本地此刻 · ','Local time · ')+now.toLocaleTimeString(locale(),{hour:'2-digit',minute:'2-digit',hour12:false});
  $('now').textContent = 'UTC '+now.toISOString().slice(11,16);
  [0,other].forEach((i,j)=>{
    const clock = $('time'+j);
    clock.dateTime = now.toISOString();
    try {
      clock.textContent = now.toLocaleString(locale(),{timeZone:cities[i][2],month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
    } catch { clock.textContent = $('now').textContent; }
  });
  $('globeTip').textContent = nameAt(selectedCity)+' · '+$(selectedCity?'time1':'time0').textContent;
}
function options(id, labels, start=0) {
  const el = $(id), old = el.value;
  el.replaceChildren(...labels.map((s,i)=>new Option(s,String(i+start))));
  if (old) el.value = old;
}
function windowsView() {
  $('city').value = other;
  [0,other].forEach((i,j)=>{
    const c = cities[i];
    $('name'+j).textContent = nameAt(i);
    $('story'+j).textContent = c[5+Number(en)];
    $('echo'+j).textContent = c[7+Number(en)];
    const b = $('heart'+j);
    b.setAttribute('aria-pressed',hearts.has(i));
    b.textContent = hearts.has(i) ? t('♥ 已鼓励','♥ Cheered') : t('♡ 鼓励','♡ Cheer');
    b.setAttribute('aria-label',b.textContent+' · '+nameAt(i)+t('（模拟）',' (demo)'));
    $('reply'+j).setAttribute('aria-label',t('写回信给','Reply locally to ')+nameAt(i));
  });
  $('img0').alt = t('我们这里的海湾雪景插画','Illustrated snowy bay where we are');
  $('img1').src = other===1 ? 'rail.svg' : 'coast.svg';
  $('img1').alt = other===1 ? t('镰仓海边电车插画','Illustrated coastal train in Kamakura') : t('想象的海岸','Imaginary coast');
  tick();
}
function render() {
  document.documentElement.lang = en ? 'en' : 'zh-Hans';
  document.querySelectorAll('[data-en]').forEach(el=>{
    el.dataset.zh ??= el.textContent;
    el.textContent = en ? el.dataset.en : el.dataset.zh;
  });
  $('lang').textContent = t('English','中文');
  $('earth').setAttribute('aria-label',t('拖动地球，点光点或用左右键切换城市',$('earth').dataset.label));
  const names = cities.map((_,i)=>nameAt(i));
  options('city',names.slice(1),1);
  options('kind',[t('私藏瞬间','A moment'),...names.map(n=>t('回信 · ','Reply · ')+n)]);
  options('place',[t('不标地点','No location'),...names]);
  options('scope',en ? ['Only me','One person','Public'] : ['仅自己','给一个人','公开']);
  windowsView();
  list();
  $('status').textContent = locked ? t('存储不可用或数据异常，已暂停写入。','Storage unavailable or invalid. Saving paused.') : '';
}
$('lang').onclick = ()=>{
  $('ideaStatus').textContent = '';
  en = !en;
  try {localStorage.setItem(key+'-lang',en?'en':'zh');} catch {}
  render();
  window.dispatchEvent(new Event("languagechange-local"));
};
for (const j of [0,1]) {
  $('heart'+j).onclick = ()=>{
    const i = j ? other : 0;
    if (hearts.has(i)) hearts.delete(i); else hearts.add(i);
    windowsView();
  };
  $('reply'+j).onclick = ()=>{
    $('kind').value = (j ? other : 0)+1;
    $('scope').value = 1;
    $('book').scrollIntoView();
    $('words').focus({preventScroll:true});
  };
}
// Only accept records in our own small, versioned format.
function read(raw) {
  const x = JSON.parse(raw);
  const between = (n,max) => Number.isInteger(n) && n>=0 && n<=max;
  if (Object.keys(x).length!==2 || x.format!==key || !Array.isArray(x.items) || x.items.length>300) throw Error();
  return x.items.map(item=>{
    if (Object.keys(item).length!==5) throw Error();
    const {date,kind,place,scope,body} = item;
    if (!between(date,8640000000000000) || !between(kind,cities.length) ||
        !between(place,cities.length) || !between(scope,2) ||
        typeof body!=='string' || !body.trim() || body.length>800) throw Error();
    return {date,kind,place,scope,body};
  });
}
const pack = items => JSON.stringify({format:key,items});
let snapshot;
try {
  snapshot = localStorage.getItem(key);
  if (snapshot!==null) entries = read(snapshot);
} catch { locked = true; }
function commit(next) {
  try {
    if (locked || localStorage.getItem(key)!==snapshot) throw Error();
    if (next.length>300) throw Error();
    const data = pack(next);
    localStorage.setItem(key,data);
    snapshot = data;
    entries = next;
    list();
    $('status').textContent = t('已更新本机记录，未发送。','Updated locally. Nothing sent.');
    return true;
  } catch {
    $('status').textContent = t('未保存。检查存储、300 条上限或其他标签页的更改，请先复制草稿再刷新。','Unsaved. Check storage, the 300 entry limit or changes in other tabs. Copy drafts before reloading.');
    return false;
  }
}
function list() {
  $('entries').replaceChildren(...entries.map((x,i)=>{
    const row = document.createElement('div'), p = document.createElement('p'), del = document.createElement('button');
    row.textContent = [new Date(x.date).toLocaleString(locale()),$('kind').options[x.kind].text,$('place').options[x.place].text,t('模拟 ','Demo ')+$('scope').options[x.scope].text].join(' · ');
    p.textContent = x.body;
    del.textContent = t('删除','Delete');
    del.onclick = ()=>{
      if (confirm(t('删除本机这条记录？','Delete this local entry?'))) commit(entries.filter((_,j)=>j!==i));
    };
    row.append(p,del);
    return row;
  }));
}
$('save').onclick = ()=>{
  const body = $('words').value.trim();
  if (!body) return $('words').focus();
  persistOnce('journal');
  if (commit([{date:Date.now(),kind:+$('kind').value,place:+$('place').value,scope:+$('scope').value,body},...entries])) {
    $('words').value = '';
    for (const id of ['scope','place','kind']) $(id).value = 0;
  }
};
$('backup').onclick = ()=>{
  if (!confirm(t('仅导出未加密的文字记录，不含实拍和配文。继续？请妥善保管，勿公开。','Export unencrypted journal text only, excluding photos and captions? Keep this file private.'))) return;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([pack(entries)],{type:'application/json'}));
  a.download = 'memory-earth-'+Date.now()+'.json';
  a.click();
  if(wechat) $('status').textContent = t('已请求下载。微信可能拦截下载，可先点「一键复制备份文本」或在系统浏览器中打开。', 'Download requested. WeChat may block downloads. Try Copy backup text or your system browser.');
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
};
$('restore').onclick = ()=>$('file').click();
$('file').onchange = async e=>{
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    if (f.size>2000000) throw Error();
    const items = read(await f.text());
    const seen = new Set(entries.map(x=>JSON.stringify(x)));
    const fresh = items.filter(x=>{
      const k = JSON.stringify(x);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
    if (confirm(t('合并新增 '+fresh.length+' 条记录？','Merge '+fresh.length+' new entries?'))) commit([...fresh,...entries]);
  } catch { $('status').textContent = t('备份无效或超过 2 MB。未更改。','Invalid backup or over 2 MB. No changes.'); }
};
// Stylized land sampled on a grid, projected onto an orthographic globe.
const earth = $('earth'), ctx = earth.getContext('2d'), rad = Math.PI/180;
const land = [
  [-17,15,-7,36,12,37,33,31,44,12,52,11,35,-22,19,-35,10,-15,9,4,-12,5],
  [-10,36,1,51,23,71,48,66,85,77,163,69,179,64,158,51,137,53,123,35,109,18,104,3,98,17,87,22,77,7,69,23,51,27,42,14,29,41,10,46],
  [112,-22,131,-12,138,-18,145,-11,154,-29,146,-39,130,-32,114,-35],
  [-168,66,-140,71,-99,75,-56,53,-81,24,-95,28,-83,9,-105,18,-126,50,-147,60],
  [-81,8,-63,11,-35,-6,-53,-32,-69,-55,-75,-17],
  [-54,60,-73,79,-26,83,-20,70],[130,31,142,44,145,43,137,33],
  [96,3,117,-3,151,-5,150,-10,106,-7],[117,19,126,16,125,6],[166,-46,178,-36,175,-43]
];
const dots = [];
for (const poly of land) {
  const path = new Path2D();
  for(let i=0;i<poly.length;i+=2) path.lineTo(poly[i],poly[i+1]);
  for(let y=-55;y<84;y+=2) for(let x=-180;x<180;x+=2)
    if(ctx.isPointInPath(path,x,y)) dots.push([x,y]);
}
let lon=130, pins=[], drag;
function project(x,y) {
  const a=(x-lon)*rad,b=y*rad,c=Math.cos(b),d=Math.sin(b);
  return [300+274*c*Math.sin(a),300-274*(.94*d-.342*c*Math.cos(a)),.342*d+.94*c*Math.cos(a)];
}
function dot(x,y,r,color) {
  ctx.fillStyle=color;
  ctx.beginPath();
  ctx.arc(x,y,r,0,Math.PI*2);
  ctx.fill();
}
function draw() {
  ctx.clearRect(0,0,600,600);
  const sea=ctx.createRadialGradient(237,248,10,300,300,276);
  ['#235979','#113556','#071629','#589abb','#b6ecff'].forEach((v,i)=>sea.addColorStop([0,.57,.93,.99,1][i],v));
  dot(300,300,276,sea);
  for(const [x,y] of dots) {
    const [u,v,z]=project(x,y);
    if(z>0) dot(u,v,1.5+z*1.7,'#83cfcb');
  }
  pins=cities.map((c,i)=>{
    const [x,y,z]=project(c[3],c[4]);
    if(z<=0) return null;
    dot(x,y,25,'#ffb64744');
    dot(x,y,12,i===selectedCity?'#fff':'#ffbc64');
    dot(x,y,6,'#ffde8d');
    return [x,y];
  });
}
let highlight;
function choose(i) {
  $('examples').open = true;
  selectedCity=i;
  if(i) other=i;
  clearTimeout(highlight);
  const card = $(i?'story1':'story0').parentElement;
  document.querySelector('.lit')?.classList.remove('lit');
  card.classList.add('lit');
  highlight=setTimeout(()=>card.classList.remove('lit'),1100);
  lon=i===1?130:cities[i][3];
  $('echo1').parentElement.open=false;
  windowsView();
  draw();
}
$('city').onchange=e=>choose(+e.target.value);
earth.onkeydown=e=>{
  if (!['ArrowRight','ArrowLeft'].includes(e.key)) return;
  e.preventDefault();
  choose(1+(other-1+(e.key==='ArrowRight'?1:3))%4);
};
earth.onpointerdown=e=>{
  earth.setPointerCapture(e.pointerId);
  drag=[e.clientX,lon];
};
earth.onpointermove=e=>{
  if(!drag) return;
  lon=drag[1]-(e.clientX-drag[0])*180/earth.clientWidth;
  draw();
};
earth.onpointercancel=()=>drag=null;
earth.onpointerup=e=>{
  if(drag && Math.abs(e.clientX-drag[0])<6) {
    const b=earth.getBoundingClientRect();
    const i=pins.findIndex(p=>p && Math.hypot(p[0]-(e.clientX-b.left)*600/b.width,p[1]-(e.clientY-b.top)*600/b.height)<42);
    if(i>=0) choose(i);
  }
  drag=null;
};
render();
draw();
setInterval(tick,10000);

const wechat = /MicroMessenger/i.test(navigator.userAgent);
$('wechatBar').hidden = !wechat;
$('dismiss').onclick = () => $('wechatBar').hidden = true;
const requests = new Set();
function persistOnce(area) {
  if (requests.has(area)) return;
  requests.add(area);
  try { navigator.storage?.persist?.().catch?.(() => {}); } catch {}
}
async function copyText(value, status, success) {
  let ok = false;
  try {
    await navigator.clipboard.writeText(value);
    ok = true;
  } catch {
    const box = document.createElement('textarea');
    box.className = 'clipboard';
    box.value = value;
    box.readOnly = true;
    document.body.append(box);
    box.select();
    box.setSelectionRange(0,value.length);
    try { ok = document.execCommand('copy'); } catch {}
    box.remove();
  }
  $(status).textContent = ok ? success : t('复制失败，请换系统浏览器再试。','Copy failed. Try the system browser.');
}
$('copyBackup').onclick = () => {
  if (!locked) copyText(pack(entries),'status',t('文字备份已复制，请粘贴到私人文件中。','Text backup copied. Paste into a private file.'));
};
for (const tag of document.querySelectorAll('.ideas > button[data-en]:not(#copyIdea)')) {
  tag.onclick = () => {
    const on = tag.getAttribute('aria-pressed')==='true';
    tag.setAttribute('aria-pressed',String(!on));
  };
}
$('copyIdea').onclick = () => {
  const ideas = Array.from(document.querySelectorAll('.ideas [aria-pressed=true]'),b=>b.textContent);
  const input = $('ideaInput').value.trim();
  if (input) ideas.push(input);
  if (!ideas.length) {
    $('ideaStatus').textContent = t('选个标签或写一句想法吧。','Pick a tag or write an idea.');
    return;
  }
  const device = matchMedia('(max-width:720px)').matches ? t('手机端','Mobile') : t('电脑端','Desktop');
  copyText(t('【记忆地球建议】设备：'+device+'｜语言：中文｜想法：',
    '[Memory Earth] Device: '+device+' | Language: English | Idea: ')+ideas.join(t('，',', ')),
    'ideaStatus',t('已复制，可以粘贴到评论区了。','Copied. Paste into a comment.'));
};
