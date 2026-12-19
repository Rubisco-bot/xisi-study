(()=>{
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], stage=$('#stage'),sheet=$('#sheet'),head=$('#head');
const paths={book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',wrong:'M15 3h3a2 2 0 012 2v15a2 2 0 01-2 2H6a2 2 0 01-2-2V5a2 2 0 012-2h3 M9 2h6v4H9z M9.5 11l5 5m0-5l-5 5',mark:'M6 3h12a1 1 0 011 1v17l-7-4.5L5 21V4a1 1 0 011-1z',search:'M20.8 20.8l-5.6-5.6M17 10a7 7 0 11-14 0 7 7 0 1114 0Z',moon:'M21 13a9 9 0 11-10-10 7 7 0 0010 10Z',sun:'M17 12a5 5 0 11-10 0 5 5 0 1110 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19m0-14-1.4 1.4M6.4 17.6 5 19',shuffle:'M3 6h2c5 0 8 12 13 12h3m-3-3 3 3-3 3M3 18h2q2 0 4-3m6-6q1-3 4-3h2m-3-3 3 3-3 3',tune:'M3 7h5m5 0h8M3 17h9m5 0h4M13 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM17 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',next:'M5 12h14m-6-6 6 6-6 6',right:'M9 6l6 6-6 6',back:'M19 12H5m6-6-6 6 6 6',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',tick:'M4 12l5 5 11-11',close:'M5 5l14 14M19 5 5 19',info:'M22 12a10 10 0 11-20 0 10 10 0 1120 0M12 11v5m0-9v.2',play:'M7 4v16l13-8Z',chart:'M4 20v-6m7 6V5m7 15V9',restart:'M4 4v6h6M5 9a8 8 0 11.5 8',pause:'M8 5v14m8-14v14',list:'M4 6h16M4 12h16M4 18h16',done:'M21.6 10a10 10 0 1 1-5-6.7M8 11l4 4 9-11',edit:'m4 16 12-12 4 4-12 12-5 1zM13 7l4 4'};
const icon=(k,z=19)=>`<svg class="ic" width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const logo=`<svg width="36" height="36" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="#07665a" rx="16"/><circle cx="38" cy="18" r="7" fill="#f8b662"/><path d="M10 23Q23 25 30 33V49Q22 42 10 41Z" fill="#fff"/><path d="M34 33Q40 26 54 23V41Q42 42 34 49Z" fill="#93ddbc"/></svg>`;
const escape=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x])),fmt=n=>n.toLocaleString('en-US'),ids=xs=>xs.map(x=>x.id),by=new Map(bank.map(x=>[x.id,x])),chaps=chapters.map((_,i)=>bank.filter(x=>x.ch===i)), alpha='ABCDEFG',labels=['单选题','多选题','判断题','背诵卡'],nums='导论 一 二 三 四 五 六 七 八 九 十 十一 十二 十三 十四 十五 十六 十七'.split(' '),chapter=i=>i?'第'+nums[i]+'章':'导论',groups=['全部','导论与总论','发展','安全','党的建设'],cat=i=>i<=5?1:i<=12?2:i<=16?3:4;
const sources={A:'重点题库 Ⅰ',B:'重点题库 Ⅱ',C:'重点题库 Ⅲ',W:'章节题库',K:'知识点题库',D:'旧版参考',P:'课件自测',X:'简答与论述'},key='xisi.practice.v2';
const API='https://xisi-review-sync.excellentapron17.chatgpt.site/v1';
let mem=false,view='home',filter=0,rank=0,back='home',setPage=0,sheetName='',timer;
const localRead=(k,d)=>{try{return JSON.parse(localStorage.getItem(key+k))??d}catch{mem=true;return d}};
function localSave(k,x){
 try{if(x===null)localStorage.removeItem(key+k);else localStorage.setItem(key+k,JSON.stringify(x))}
 catch{mem=true;if(document.readyState!=='loading')toast('浏览器未允许储存。关闭页面前请确认已同步。')}
}
const dark=localRead('.dark',false),clone=x=>JSON.parse(JSON.stringify(x)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const uid=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,'0')).join('');
const guest=()=>({stat:localRead('.record',{}),fav:localRead('.mark',{}),run:localRead('.run',null),choices:localRead('.choices',null)});
let user=localRead('.account',null),flight=null,delay,cloud='',lastPull=0;
const blank=()=>({stat:{},fav:{},run:null,choices:null});
function clean(v){
 const x=blank();if(!v||typeof v!=='object')return x;
 for(const [id,r] of Object.entries(v.stat||{}))if(by.has(id)&&r&&Number.isFinite(r.n)&&Number.isFinite(r.at))
   {
    const xq=by.get(id),a=typeof r.a==='string'&&/^(?:[A-E]{1,5}|[YN])$/.test(r.a)?r.a:undefined;
    const ok=a===undefined?!!r.ok:xq.t===3?a==='Y':a===xq.a;
    x.stat[id]={ok:+ok,a,n:Math.max(1,r.n),w:!ok,at:r.at}
   }
 for(const [id,r] of Object.entries(v.fav||{}))if(by.has(id)&&Number.isFinite(r)&&r>0)x.fav[id]=r;
 const z=v.run;
 if(z&&Array.isArray(z.ids)&&z.ids.length&&z.ids.length<=bank.length&&z.ids.every(id=>by.has(id))&&typeof z.name==='string'){
  const ids=new Set(z.ids);
  const r=x.run={uid:typeof z.uid==='string'?z.uid.slice(0,36):uid(),name:z.name.slice(0,80),ids:[...ids],pos:Number.isInteger(z.pos)&&z.pos>=0&&z.pos<ids.size?z.pos:0,answers:{},pick:{},finished:!!z.finished,reveal:{},back:['home','stars','wrong'].includes(z.back)?z.back:'home'};
  for(const id of ids){
    const q=by.get(id),answer=z.answers?.[id]?.a,c=z.pick?.[id];
    if(typeof answer==='string'&&(q.t===3?/^[YN]$/:/^[A-E]{1,5}$/).test(answer))r.answers[id]={a:answer,ok:q.t===3?answer==='Y':answer===q.a};
    else if(q.t===1&&typeof c==='string'&&/^[A-E]{0,5}$/.test(c))r.pick[id]=c;
    if(z.reveal?.[id])r.reveal[id]=true;
    if(q.old&&q.t!==3&&x.stat[id]&&!x.stat[id].a&&r.answers[id]){
      const {a,ok}=r.answers[id];Object.assign(x.stat[id],{a,ok:+ok,w:!ok})
    }
  }
 }
 const c=v.choices;
 if(c&&Array.isArray(c.c)&&Array.isArray(c.t)&&Number.isInteger(c.count))x.choices={c:c.c.filter(n=>Number.isInteger(n)&&n>=0&&n<chapters.length),t:c.t.filter(n=>[0,1,2,3].includes(n)),count:Math.min(bank.length,Math.max(1,c.count)),unique:!!c.unique,fresh:!!c.fresh,order:c.order==='seq'?'seq':'rand',source:['ABCW','ABC',...Object.keys(sources)].includes(c.source)?c.source:''};
 return x
}
if(!user?.token||!user.doc||!user.base)user=null;
else if(user.until*1000<=Date.now())user.expired=true;
// Reopen at the last acknowledged position, including a position pinned by older versions.
if(user){user.base=clean(user.base);if(!user.dirty)user.doc=clone(user.base)}
let {stat,fav,run,choices}=clean(user?user.doc:guest());
const snapshot=()=>({stat,fav,run,choices});
function setDoc(d){stat=d.stat;fav=d.fav;run=d.run;choices=d.choices}
function cacheDoc(){
 if(!user)return;user.doc=snapshot();localSave('.account',user)
}
function write(k,x){
 if(k==='.choices')choices=x;
 if(!user||k==='.dark')return localSave(k,x);
 user.dirty=true;cacheDoc();syncSoon()
}
function combine(base,here,there){
 function map(b,a,r,cross){
   let v={...r};
   for(const k of new Set([...Object.keys(b),...Object.keys(a)])){
     if(eq(b[k],a[k]))continue;
     if(a[k]===undefined)delete v[k];
     else v[k]=cross&&r[k]&&!eq(b[k],r[k])?cross(b[k],a[k],r[k]):a[k]
   }
   return v
 }
 const stat=map(base.stat,here.stat,there.stat,(b,a,r)=>a.at===r.at&&a.a===r.a?{...r,n:Math.max(r.n,a.n)}:{...((r.at>a.at)?r:a),n:Math.max(r.n,a.n,r.n+a.n-(b?.n||0))});
 const fav=map(base.fav,here.fav,there.fav);
 const choices=eq(base.choices,here.choices)?there.choices:here.choices;
 const l=here.run,h=there.run,b=base.run;
 let run=eq(b,l)?h:l;
 if(l&&h&&l.uid===h.uid&&b?.uid===l.uid){
   const answers=map(b.answers,l.answers,h.answers,(_,a,r)=>a);
   for(const id in l.answers)if(h.answers[id]&&here.stat[id]?.at<there.stat[id]?.at)answers[id]=h.answers[id];
   const pick=map(b.pick,l.pick,h.pick);
   for(const k in answers)delete pick[k];
   run={...l,pos:l.pos===b.pos?h.pos:l.pos,answers,pick,reveal:{...h.reveal,...l.reveal},finished:l.finished===b.finished?h.finished:l.finished}
 }
 return {stat,fav,run,choices}
}
function syncLabel(){
 if(!user)return '游客 · 进度仅存本机';
 if(user.expired)return '请重新登录';
 if(!navigator.onLine)return mem?'离线 · 仅在本页保存':'离线 · 本机已保存';
 if(cloud)return cloud;
 if(user.dirty)return '等待同步';
 if(flight)return '同步中';
 return lastPull?'已同步':'正在连接'
}
function paintStatus(){
 const label=syncLabel();
 for(const e of $$('[data-status]')){e.textContent=label;e.dataset.ready=label==='已同步'?'yes':'no'}
 if(sheet.open&&sheetName==='account'){
   const ns=$$('.syncStats b');
   if(ns.length===3){ns[0].textContent=Object.keys(stat).length;ns[1].textContent=getMistakes().length;ns[2].textContent=getStars().length}
 }
 for(const e of $$('.userBtn')){e.classList.toggle('wait',!!user&&(user.dirty||user.expired||!!cloud||!navigator.onLine));e.title=(user?user.username+' · ':'')+syncLabel()}
}
function syncSoon(ms=320){clearTimeout(delay);paintStatus();if(user&&!user.expired)delay=setTimeout(()=>synchronize(),ms)}
function refreshView(){
 if(!run&&(view==='quiz'||view==='summary')||view==='summary'&&!run?.finished){view='home';header();home()}
 else if(view==='home')home();
 else if(view==='quiz')quiz();
 else if(view==='summary')summary();
 else if(!$('#listquery')?.matches(':focus'))showList();
 if(sheet.open&&sheetName==='pad'&&run)showPad()
}
const errMsgs={uncertain:'账号操作的回复未收到，请重新登录确认。',invalid:'请检查用户名和密码的格式。',unavailable:'暂时连不上同步服务，请稍后重试。',expired:'登录已过期，请重新登录。',login:'用户名或密码不正确。',limit:'操作太频繁，请稍后再试。',taken:'用户名已被使用，请换一个或直接登录。',large:'当前进度数据过大，请联系维护者。'};
const MOBILE_HOME='https://xisi-mobile-study.beigechess32.chatgpt.site';
const originalSite='https://rubisco-bot.github.io/xisi-study/practice/xisi.html?login=1';
const mobileOrigin=location.origin===MOBILE_HOME||(['localhost','127.0.0.1'].includes(location.hostname)&&location.port==='7295');
const relayEndpoint=(mobileOrigin?location.origin:MOBILE_HOME)+'/v1';
const services=mobileOrigin?[relayEndpoint,API]:[API,relayEndpoint];
let preferred=services[0],checking=null,lastCheck=0,diagnosis='',routeEpoch=0;
function noticeNetwork(msg,kind=''){
 diagnosis=msg;
 const label=$('#netNote');
 if(label){label.textContent=msg;label.dataset.kind=kind}
}
const routeError=()=>Object.assign(new Error(navigator.onLine?'两条同步线路均未收到有效回复。请打开下方备用入口，已有账号请直接登录。':'设备处于离线状态，联网后再试。'),{code:'network'});
const badAnswer=e=>Object.assign(new Error(errMsgs[e]||errMsgs.unavailable),{code:e,received:true});
async function postAPI(api,cmd,payload={},timeout=12500,leaving=false){
 const ctl=new AbortController(),id=setTimeout(()=>ctl.abort(),timeout);
 try{
  const body=JSON.stringify({cmd,...payload});
  const r=await fetch(api,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',headers:{'Content-Type':'text/plain;charset=UTF-8'},body,signal:ctl.signal,keepalive:leaving&&body.length<42000});
  const x=await r.json();
  if(!x||typeof x!=='object'||r.status>=500||x.error==='route')throw routeError();
  if(x.error&&Object.prototype.hasOwnProperty.call(errMsgs,x.error))throw badAnswer(x.error);
  if(!r.ok||x.error)throw routeError();
  if(['signin','signup','password'].includes(cmd)&&(!/^[0-9a-f]{64}$/.test(x.token)||typeof x.username!=='string'||!Number.isInteger(x.rev)||!x.state))throw routeError();
  if(['state','sync'].includes(cmd)&&!Number.isInteger(x.rev))throw routeError();
  if(['delete','logout','check'].includes(cmd)&&x.ok!==true)throw routeError();
  return x
 }catch(e){if(e.received)throw e;throw routeError()}
 finally{clearTimeout(id)}
}
async function ping(api){
 try{
  if(api===API){await postAPI(api,'state',{},5200);return false}
  const x=await postAPI(api,'check',{},6500);return x.ok===true
 }catch(e){return api===API&&e.received&&e.code==='expired'}
}
function chooseRoute(api){
 preferred=api;lastCheck=Date.now();routeEpoch++;
 noticeNetwork(api===API?'账号服务已连接':mobileOrigin?'站内同步已连接':'备用同步已连接','ok')
}
function checkRoute(force=false){
 if(!navigator.onLine){lastCheck=0;noticeNetwork('当前离线','fail');return Promise.resolve(false)}
 if(checking)return checking;
 if(!force&&Date.now()-lastCheck<60000){chooseRoute(preferred);return Promise.resolve(true)}
 const epoch=routeEpoch;
 noticeNetwork('正在检测同步连接…');
 const test=async()=>{
  const primary=preferred,secondary=services.find(s=>s!==primary);
  // Both probes are free of credentials. Only one endpoint receives an account request at a time.
  const first=ping(primary).then(ok=>ok?primary:null);
  const remote=ping(secondary).then(ok=>ok?secondary:null);
  let result=await Promise.race([first,new Promise(resolve=>setTimeout(()=>resolve(null),900))]);
  if(!result)result=await Promise.race([first,remote]);
  if(!result)result=(await Promise.all([first,remote])).find(Boolean);
  if(routeEpoch!==epoch)return true;
  if(result){chooseRoute(result);return true}
  lastCheck=0;
  noticeNetwork(navigator.onLine?'本机暂时无法连接同步服务':'当前离线','fail');return false
 };
 const job=test().finally(()=>{if(checking===job)checking=null});
 checking=job;return job
}
async function call(cmd,payload={},leaving=false){
 if(checking&&!leaving)await Promise.race([checking,new Promise(resolve=>setTimeout(resolve,800))]);
 const first=preferred,second=services.find(s=>s!==first);
 const request=async(api,op,body,timeout)=>{
   try{const r=await postAPI(api,op,body,timeout,leaving);chooseRoute(api);return r}
   catch(e){if(e.received){chooseRoute(api);throw e}throw routeError()}
 };
 try{return await request(first,cmd,payload,10000)}
 catch(e){
   if(e.received)throw e;
   noticeNetwork('当前线路未响应，正在切换…');
   try{
    // A lost response may follow a committed registration or password update.
    // Verify the result before retrying, never re-register an existing account.
    if(cmd==='signup'||cmd==='password'){
     try{return await request(second,'signin',{username:payload.username,proof:cmd==='password'?payload.next:payload.proof},12000)}
     catch(check){if(check.code!=='login')throw check}
    }
    if(cmd==='delete')throw badAnswer('uncertain');
    return await request(second,cmd,payload,14500)
   }catch(next){
    if(next.received)throw next;
    lastCheck=0;noticeNetwork('同步服务暂不可达','fail');throw routeError()
   }
 }
}
const netPanel=()=>'<div class="syncNet"><div><span id="netNote" aria-live="polite">正在检测同步连接…</span>'+action('checkNet','检测连接','link')+'</div><div class="netHelp">'+(mobileOrigin?'<a class="link" href="'+originalSite+'" target="_blank" rel="noopener noreferrer">打开网页版</a>':'<a class="link" href="'+MOBILE_HOME+'/login" target="_blank" rel="noopener noreferrer">打开手机同步版</a>')+'<small>两个入口共用同一账号</small></div></div>';

function synchronize(leaving=false){
 const u=user;
 if(!u||u.expired||!navigator.onLine){paintStatus();return Promise.resolve(false)}
 if(flight)return flight;
 clearTimeout(delay);cloud='';
 const task=async()=>{
  for(let attempt=0;attempt<5&&user===u;attempt++){
   const dirty=u.dirty,sent=dirty?clone(snapshot()):null;
   const x=await call(dirty?'sync':'state',{token:u.token,rev:u.rev,...(dirty?{state:sent}:{})},leaving);
   if(user!==u)return false;
   lastPull=Date.now();
   if(x.state){
    const remote=clean(x.state);
    const acknowledged=sent&&eq(clean(sent),remote);
    const merged=u.dirty?combine(acknowledged?remote:u.base,snapshot(),remote):clone(remote);
    const moved=view==='quiz'&&run&&merged.run&&(run.uid!==merged.run.uid||run.pos!==merged.run.pos);
    u.rev=x.rev;u.base=clone(remote);u.dirty=u.dirty&&!eq(merged,remote);
    if(moved&&sheet.open&&sheetName==='end')sheet.close();
    setDoc(merged);cacheDoc();refreshView();
    if(moved){
      document.title='习思练习册 · '+run.name;
      window.scrollTo(0,0);toast('已同步到第 '+(run.pos+1)+' 题')
    }
   }else if(dirty){
    u.rev=x.rev;u.base=sent;u.dirty=!eq(snapshot(),sent);cacheDoc()
   }
   if(!u.dirty)return true;
  }
  return false
 };
 const job=task().catch(e=>{
  if(user===u){
    if(e.code==='expired'){u.expired=true;cacheDoc();cloud='请重新登录'}
    else cloud=u.dirty?'待联网同步':'连接失败，稍后重试'
  }
  return false
 }).finally(()=>{
  if(flight===job){flight=null;paintStatus();if(user?.dirty&&!user.expired&&navigator.onLine)syncSoon(cloud?17000:700)}
 });
 flight=job;paintStatus();return job
}
window.addEventListener('online',()=>{lastCheck=0;if($('#netNote'))checkRoute(true);syncSoon(50)});
window.addEventListener('offline',()=>{lastCheck=0;noticeNetwork('当前离线','fail');paintStatus()});
window.addEventListener('focus',()=>{if(user&&Date.now()-lastPull>1500)syncSoon(120)});
window.addEventListener('pageshow',e=>{if(user&&e.persisted)syncSoon(20)});
document.addEventListener('visibilitychange',()=>{if(user&&document.hidden&&user.dirty)synchronize(true);else if(user&&!document.hidden)syncSoon(80)});
window.addEventListener('pagehide',()=>{if(user?.dirty)synchronize(true)});
setInterval(()=>{if(user&&!document.hidden&&Date.now()-lastPull>8500)synchronize()},10000);
window.addEventListener('storage',e=>{
 if(e.key!==key+'.account')return;
 const next=localRead('.account',null);
 if(next?.token!==user?.token){flight=null;user=next;cloud='';lastPull=0;setDoc(clean(user?.doc||guest()));go('home');toast('已切换到本浏览器当前账号');if(user)syncSoon(10);return}
 if(!user||!next||next.rev<user.rev||!next.doc)return;
 if(user.dirty){syncSoon(10);return}
 user=next;setDoc(clean(user.doc));refreshView();paintStatus()
});

document.documentElement.dataset.theme=dark?'dark':'light';
const getMistakes=()=>bank.filter(x=>stat[x.id]?.w),getStars=()=>bank.filter(x=>fav[x.id]),done=x=>!!stat[x.id],hit=x=>stat[x.id]?.ok===1;
const action=(task,content,cls='',args='',attr='')=>`<button type="button" class="${cls}" data-do="${task}" data-v="${args}" ${attr}>${content}</button>`;
const icbutton=(task,i,a,value='')=>action(task,icon(i,21),'square',value,`aria-label="${a}" title="${a}"`);
const toast=s=>{clearTimeout(timer);let t=$('#toast');t.textContent=s;t.classList.add('pop');timer=setTimeout(()=>t.classList.remove('pop'),2600)};
const navs=[['home','book','章节练习'],['wrong','wrong','错题本'],['stars','mark','我的收藏']];
function header(){
 const ns=navs.map(([k,i,l])=>action('nav',icon(i)+l,view===k?'current':'',k,view===k?'aria-current="page"':'')).join('');
 head.innerHTML=`<div class="bound bar">${action('nav',logo+'习思练习册','brand','home')}<nav aria-label="主导航">${ns}</nav><div class="tools">${action('search',icon('search')+'<span>搜索题目</span>','find','','aria-label="搜索题目"')}${icbutton('theme',document.documentElement.dataset.theme==='dark'?'sun':'moon','切换明暗主题')}${icbutton('about','info','题库说明')}${accountButton()}</div></div>`;
 $('#mobile').innerHTML=ns;
 document.body.classList.toggle('solving',view==='quiz');
 document.title='习思练习册 · '+(navs.find(a=>a[0]===view)?.[2]||run?.name||'组卷');
}
function accountButton(){
 const face='<svg class="ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="8" r="4"/><path stroke-linecap="round" d="M4 21a8 7 0 0116 0"/></svg>';
 return action('account',face+'<span>'+escape(user?.username||'登录')+'</span>'+(user?'<i></i>':''),'userBtn'+(user&&(user.expired||user.dirty||cloud||!navigator.onLine)?' wait':''),'','aria-label="'+(user?'账号与同步':'登录或注册')+'" title="'+escape(syncLabel())+'"')
}
async function derive(name,password){
 if(!crypto.subtle)throw new Error('此浏览器不支持安全登录，请在系统浏览器打开网页版。');
 const encode=v=>new TextEncoder().encode(v);
 const k=await crypto.subtle.importKey('raw',encode(password),'PBKDF2',false,['deriveBits']);
 const b=await crypto.subtle.deriveBits({name:'PBKDF2',iterations:600000,hash:'SHA-256',salt:encode('xisi.v1.'+name.trim().normalize('NFKC').toLowerCase())},k,256);
 return [...new Uint8Array(b)].map(n=>n.toString(16).padStart(2,'0')).join('')
}
const onlineLink='<a href="'+originalSite+'" target="_blank" rel="noopener noreferrer" class="link">打开网页登录</a>';
const localHint=netPanel();
function account(){
 if(!user)return loginForm();
 const name=escape(user.username);
 openSheet('账号与同步',`<section class="who"><strong>${name}</strong><span data-status>${syncLabel()}</span></section>
 <p class="subhelp">同一账号会自动同步答题记录、错题、收藏、组卷设置和当前题号。换设备前请确认显示“已同步”。另一台设备回到前台会自动更新，也可以点“立即同步”。</p>
 <section class="syncStats" aria-live="polite"><div><b>${Object.keys(stat).length}</b>已练</div><div><b>${getMistakes().length}</b>错题</div><div><b>${getStars().length}</b>收藏</div></section>
 <div class="syncactions">${user.expired?action('reauth','重新登录','button main'):action('refreshSync','立即同步','button main')}${!user.expired?action('password','修改密码','button flat'):''}${action('logout','退出登录','button flat')}</div>
 <div id="authError" role="status"></div>${localHint}
 <p class="subhelp">本机游客数据独立保留。公共设备使用完毕后，请退出账号。</p>${user.expired?'':action('deleteUser','删除账号与云端记录','removeUser')}`,'account');checkRoute()
}
function loginForm(mode='signin'){
 const change=mode==='password',remove=mode==='delete',signup=mode==='signup',regular=signup||mode==='signin',locked=!!user;
 const priorName=$('#username')?.value||'';
 const g=guest(),hasGuest=Object.keys(g.stat||{}).length||Object.keys(g.fav||{}).length||g.run;
 const password=(key,title,auto)=>`<label>${title}<input id="${key}" name="${key}" type="password" placeholder="8 至 128 位" minlength="8" maxlength="128" autocomplete="${auto}" required></label>`;
 const title=change?'修改密码':remove?'删除账号':locked?'重新登录':signup?'注册账号':'登录练习册';
 openSheet(title,`<form id="loginForm" data-mode="${mode}" class="authform" method="dialog">
 <p class="subhelp">${remove?'确认后将永久删除这个账号、跨设备练习记录和收藏。本机游客数据会保留。':change?'修改后，其他设备需要用新密码重新登录。':signup?'只需用户名和密码。请妥善记住密码，暂不支持找回。':'在手机和电脑上用同一账号登录，即可同步错题、收藏和答题进度。'}</p>
 <label>用户名<input id="username" name="username" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="2 至 28 位中文、字母、数字或 . _ -" required maxlength="56" value="${escape(locked?user.username:priorName)}" ${locked?'readonly':''}></label>
 ${password('password',change?'当前密码':remove?'输入密码以确认删除':'密码',signup?'new-password':'current-password')}
 ${change?password('newpass','新密码','new-password'):''}${signup||change?password('repeatpass','请再次输入'+(change?'新':'')+'密码','new-password'):''}
 ${regular&&!locked&&hasGuest?'<label class="merge"><input id="mergeGuest" type="checkbox"><span>合并本机游客进度（已练 '+Object.keys(g.stat).length+' 题）<small>同题保留较新结果，收藏合并，优先续练账号中的练习。</small></span></label>':''}
 ${remove?'<label class="merge"><input type="checkbox" required><span>确认永久删除，无法撤销</span></label>':''}
 <div id="authError" role="alert"></div>
 <button type="submit" class="button main${remove?' danger':''}">${signup?'注册并登录':change?'保存新密码':remove?'确认永久删除':'登录'}</button>
 ${regular&&!locked?action(signup?'signin':'signup',signup?'已有账号，返回登录':'还没有账号？注册新账号','link'):action('account','返回账号','link')}
 </form>${localHint}`,'auth');
 const form=$('#loginForm');form.addEventListener('submit',authSubmit);checkRoute();
 if(matchMedia('(pointer:fine)').matches)(locked?$('#password'):$('#username')).focus()
}
let accountBusy=false;
function authMsg(s){const el=$('#authError');if(el){el.textContent=s;el.classList.toggle('success',s==='已取得最新进度。')}else if(s)toast(s)}
function leaveAccount(){
 clearTimeout(delay);flight=null;user=null;cloud='';lastPull=0;localSave('.account',null);setDoc(clean(guest()));go('home')
}
async function authSubmit(e){
 e.preventDefault();if(accountBusy)return;
 const f=e.currentTarget,mode=f.dataset.mode,btn=f.querySelector('button[type=submit]'),prev=btn.textContent;
 const username=$('#username').value.trim().normalize('NFKC'),pwd=$('#password').value,newpass=$('#newpass')?.value,confirm=$('#repeatpass')?.value,merge=$('#mergeGuest')?.checked;
 if(!/^[\p{L}\p{N}._-]{2,28}$/u.test(username))return authMsg('用户名须为 2 至 28 位，可使用中文、字母、数字、点、下划线和短横线。');
 if(pwd.length<8||pwd.length>128||newpass!==undefined&&newpass.length<8)return authMsg('密码须为 8 至 128 位。');
 if(confirm!==undefined&&confirm!==(newpass??pwd))return authMsg('两次输入的密码不一致。');
 const current=user;accountBusy=true;authMsg('');btn.disabled=true;btn.textContent='正在处理…';
 try{
  const proof=await derive(username,pwd),payload={username,proof};
  if(current)payload.token=current.token;
  if(mode==='password'){
   if(current.dirty&&!await synchronize())throw new Error('还有未同步的练习，请先联网同步。');
   payload.next=await derive(username,newpass)
  }
  if(!sheet.open||!f.isConnected||user!==current)return;
  const x=await call(mode,payload);
  if(user!==current)return;
  if(mode==='delete'){leaveAccount();toast('已删除账号和云端记录');return}
  if(!x.token||typeof x.username!=='string'||!x.state)throw new Error(errMsgs.unavailable);
  const base=clean(x.state);let d=clone(base);
  if(current&&current.dirty)d=combine(current.base,snapshot(),base);
  if(merge){
   const g=clean(guest());
   for(const [k,v] of Object.entries(g.stat))if(!d.stat[k]||d.stat[k].at<v.at)d.stat[k]=v;
   d.fav={...g.fav,...d.fav};
   if(!d.run||d.run.finished&&g.run&&!g.run.finished)d.run=g.run;
   if(!d.choices)d.choices=g.choices
  }
  flight=null;user={username:x.username,token:x.token,until:x.until,rev:x.rev,base,dirty:!eq(base,d)};
  cloud='';lastPull=Date.now();setDoc(d);cacheDoc();go('home');
  toast(mode==='password'?'密码已更新':mode==='signup'?'注册成功，已登录':'已登录 '+user.username);
  if(user.dirty)syncSoon(25)
 }catch(error){authMsg(error.message);if(error.code==='network')$('#netNote')?.scrollIntoView({block:'nearest'})}
 finally{accountBusy=false;btn.disabled=false;btn.textContent=prev}
}
async function accountTask(name,btn){
 if(accountBusy)return;
 if(name==='account')return account();
 if(name==='checkNet'){btn.disabled=true;authMsg('');const ok=await checkRoute(true);btn.disabled=false;if(!ok)authMsg('两条线路都不可达，请检查网络后打开另一入口。');else if(user)syncSoon(50);return}
 if(['signup','signin','password','deleteUser','reauth'].includes(name))return loginForm(name==='deleteUser'?'delete':name==='reauth'?'signin':name);
 if(!user)return;
 const old=user;accountBusy=true;btn.disabled=true;authMsg('');
 try{
  if(name==='refreshSync'){
   const success=await synchronize();
   if(!success){authMsg(syncLabel()+'，请检查网络或重新登录。');return}
   if(sheet.open&&sheetName==='account'){account();authMsg('已取得最新进度。')}
  }else if(name==='logout'){
   if(user.dirty&&!await synchronize())return authMsg('有记录尚未同步，请先联网或重新登录，避免丢失进度。');
   if(!old.expired)try{await call('logout',{token:old.token})}catch(e){if(e.code!=='expired')return authMsg('无法联系服务器，请联网后再次退出。')}
   if(old===user){leaveAccount();toast('已退出登录，当前为本机游客进度')}
  }
 }finally{accountBusy=false;btn.disabled=false}
}
sheet.addEventListener('close',()=>{if(sheetName==='account'||sheetName==='auth'){refreshView();if(!sheet.open)sheet.innerHTML=''}});

function landscape(){
 const bird=(x,y,s)=>`<path d="M${x} ${y}q${s} -1 ${s*1.4} ${s*.65}q0 -${s} ${s} -${s*1.35}" stroke="#164F4A" stroke-linecap="round" fill="none" stroke-width="1.75"/>`;
 const fir=(x,y,h,c)=>`<path transform="translate(${x} ${y}) scale(${h/45})" d="M0 1v-12m0-34-6 17 3-1-7 12 5-2-8 14H12L5-19l4 2-7-12 4 1Z" fill="${c}" stroke="${c}" stroke-width=".8"/>`;
 return `<svg class="landscape" aria-hidden="true" viewBox="0 0 610 286" preserveAspectRatio="xMaxYMid slice"><defs><linearGradient id="sky" x1="0" y1="1" x2=".75" y2=".05"><stop stop-color="#2c9481"/><stop offset="1" stop-color="#a7ddbd"/></linearGradient><linearGradient id="fog"><stop stop-color="#07574e"/><stop offset=".25" stop-color="#07574e" stop-opacity=".92"/><stop offset=".76" stop-color="#0a5f54" stop-opacity="0"/></linearGradient></defs>
 <path fill="url(#sky)" d="M0 0H610V286H0Z"/><circle cx="472" cy="82" r="41" fill="#ffe2a3"/><path d="M238 81h152m-82-7h50m179-23h78m-62 9h19" stroke="#edf0c8" opacity=".56" stroke-width="2"/>
 <path fill="#6eb69e" d="M0 212 243 87 270 93 302 65 316 70 377 119 410 108 455 128 511 95 524 96 548 70 560 75 598 48 610 45V286H0Z"/>
 <path fill="#469989" d="M0 184 122 70 267 108 304 105 350 130 394 144 427 135 456 146 498 126 516 114 553 118 582 93 610 86V286H0Z"/>
 <path fill="#95cfae" d="M244 185 369 162 494 154 610 130V286H230Z"/>
 <path fill="#2e8676" d="M610 103Q586 107 566 133T451 172L610 179Z"/>
 <path fill="#277968" d="M0 102 251 116 319 141 330 139 356 148Q397 169 483 183L301 194 0 240Z"/>
 <path d="M492 160h-61m123 7H484M346 190h82m11 0h20m8 5h42m-124 8h72m-50 10h53m-82 5h52" stroke="#fae9b4" stroke-linecap="round" stroke-width="1.5" opacity=".85"/>
 ${bird(366,66,8)}${bird(391,45,6)}${bird(342,44,5)}
 <path d="M610 142Q562 180 509 190T373 267L390 286H610Z" fill="#196355"/>
 ${Array.from({length:23},(_,i)=>fir(498+i*5.1,198-(i/23)**1.6*51,15+Math.sin(i*56)*10+(i/23)*20,'#196355')).join('')}
 <path d="M0 125Q181 133 304 184T451 234Q552 216 610 187V286H0Z" fill="#10564c"/>
 ${Array.from({length:21},(_,i)=>fir(235+i*6,162+i*2.53,23+13*Math.sin(i*1.6),'#10564c')).join('')}
 <path fill="#0b4d44" d="M0 204Q200 168 395 244T610 231V286H0Z"/><path fill="url(#fog)" d="M0 0H610V286H0Z"/></svg>`
}
function ring(n,cap='正确率'){
 return `<div class="ring" style="--val:${n||0}%"><div><b>${n==null?'—':n+'<small>%</small>'}</b><span>${cap}</span></div></div>`
}
function home(){
 const count=bank.filter(done).length,correct=bank.filter(hit).length,percent=Math.round(count*100/bank.length),progress=run&&!run.finished;
 stage.innerHTML=`<div class="dashboard">
 <section class="hero">${landscape()}<div class="hero-text"><div class="eyebrow"><i></i> 专项练习 &nbsp; / &nbsp; 导论与十七章</div><h1>习思概论</h1><p>共 ${fmt(bank.length)} 道练习，逐项解析考点。</p><div class="actions">${action('random',icon('shuffle')+'随机刷题','button yellow')}${action('setup',icon('tune')+'自定义组卷','button glass')}</div></div></section>
 <section class="stats panel"><div class="line"><h2>学习进度</h2>${user?'<button class="syncChip" type="button" data-do="account" data-status data-ready="'+(syncLabel()==='已同步'?'yes':'no')+'">'+syncLabel()+'</button>':icon('chart',20)}</div><div class="fig">${ring(count?Math.round(correct*100/count):null)}<div><span>累计已练</span><strong>${fmt(count)} <small>/ ${fmt(bank.length)}</small></strong><div class="track"><i style="width:${percent}%"></i></div><span>完成 ${percent}%</span></div></div><div class="statlinks">${action('nav',icon('wrong',17)+'错题 <b>'+getMistakes().length+'</b>'+icon('right',15),'','wrong')}${action('nav',icon('mark',17)+'收藏 <b>'+getStars().length+'</b>'+icon('right',15),'','stars')}</div></section>
 </div>
 ${mem?'<p class="notice">浏览器未允许储存数据。关闭当前页面后，进度可能丢失。</p>':''}
 ${progress?`<div class="resume"><span>${icon('play',18)}<span>${escape(run.name)}　<small>第 ${run.pos+1} 题 · 已答 ${Object.keys(run.answers).length} / ${run.ids.length}</small></span></span>${action('resume','继续练习'+icon('next',16),'link')}</div>`:''}
 <div class="chapTitle"><h2>章节练习 <small id="chCnt"></small></h2><div class="filter" id="filters"></div></div>
 <div id="chapters" class="chapters"></div>
 <footer>${exportLink()+"　·　"}<button class="statusLink" data-do="account" data-status>${syncLabel()}</button>　·　${action('about','题库说明','link')}</footer>`;chapterCards()
}
function chapterCards(){
 $('#filters').innerHTML=groups.map((g,i)=>action('filter',g,i===filter?'active':'',i,`aria-pressed="${i===filter}"`)).join('');
 const cc=chapters.map((title,i)=>({title,i})).filter(o=>!filter||cat(o.i)===filter);
 $('#chCnt').textContent=' / '+cc.length+' 章';
 $('#chapters').innerHTML=cc.map(({title,i})=>{
 let n=chaps[i].length,seen=chaps[i].filter(done).length;
 return action('chapter',`<div class="line"><div class="chpic">${i===0?icon('book',22):String(i).padStart(2,'0')}</div><span class="cn">${i?chapter(i):'课程导论'}</span><span class="num">${n} 题</span>${icon('right',16)}</div>
 <h3>${title}</h3><div class="cardprogress"><div class="track"><i style="width:${100*seen/n}%"></i></div><span>${seen===n?'已完成':seen+' / '+n}</span></div>`,'ch panel g'+cat(i),i)
 }).join('')
}
function exportLink(){
 return location.protocol==='file:'?onlineLink:'<a class="link" href="./xisi.html" download="习思刷题.html">下载单文件 HTML</a>'
}
function about(){
 openSheet('题库说明',`<div class="bodycopy"><div class="exportbox">${exportLink()}</div><h3>每一道练习来自哪里</h3><p>依据往届资料按 2023 年版教材重分到导论和十七章。保留各份资料中的重复题，合计 ${fmt(bank.length)} 条练习记录。其中 2,970 道来自成套客观题，其余包括知识点对照、课件和简答卡。</p>
 ${Object.entries(sources).map(([k,n])=>`<div class="srcrow"><b>${k}</b>${n}<span>${bank.filter(x=>x.id.startsWith(k)).length} 题</span></div>`).join('')}
 <h3>练习与计分</h3><p>章节练习保留全部来源记录。随机刷题默认抽取 20 道客观题，跳过相同题目。自定义组卷可设置章、题型、来源和顺序。背诵卡按自评计分，未答不计入正确率。首页显示每道题最近一次作答的结果，重新答对后自动移出错题本。</p>
 <h3>本次答案订正</h3><p>以下 11 道客观题更新了判题答案。点题号可直接核对原卷问题、逐项解析和订正说明。另有 2 张背诵卡按教材调整了要点。</p><div class="errata">${bank.filter(x=>x.old).map(x=>action("inspect",x.id+(x.t===3?" · 背诵卡":""),"tiny",x.id)).join("")}</div><h3>往届口径</h3><p>题干、解析按材料整理，部分旧题涉及当年数据或文件。遇到有时间限定的题目，请按题干时点答题。个别原卷答案经订正，题后附说明。解析供复习参考，未逐题经教师审核。</p>
 <h3>记录保存</h3><p>游客进度只保存在当前浏览器。点击右上角登录或注册后，联网即可跨设备同步答题记录、收藏和最近的练习。单文件版支持离线刷题，换设备前请联网确认同步状态。</p></div>`,'about')
}

function openSheet(title,html,name,foot=''){
 sheetName=name;sheet.innerHTML=`<div class="sheethead"><h2 id="sheet-title">${title}</h2>${icbutton('close','close','关闭')}</div><div class="sheetbody">${html}</div>${foot?'<div class="sheetfoot">'+foot+'</div>':''}`;
 if(!sheet.open)sheet.showModal();$('.sheetbody').scrollTop=0
}
const checked=(key,v,txt,yes=true,cls='')=>`<label class="pick ${cls}"><input type="checkbox" name="${key}" value="${v}" ${yes?'checked':''}><span>${txt}</span></label>`;
const selected=k=>$$('input[name="'+k+'"]:checked').map(e=>+e.value);
const filterInput=(k,vals)=>$$('input[name="'+k+'"]').forEach(el=>el.checked=vals.includes(+el.value));
const canonical=q=>q.q.replace(/[\s，、。？?;；“”"'：．（）()_.,]/g,'')+'|'+q.o.join('|').replace(/\s/g,'');
function dedup(qs){
 let seen=new Set();return qs.filter(x=>{let k=canonical(x);if(seen.has(k))return false;seen.add(k);return true})
}
function shuffled(input){
 let a=[...input];for(let i=a.length-1;i>0;i--){const r=Math.floor(Math.random()*(i+1));[a[r],a[i]]=[a[i],a[r]]}return a
}
function setup(i=null){
 const chosen=choices;
 openSheet('自定义组卷',`<div class="setlabel"><b>练习章节 <span id="chosen"></span></b><div>${action('allchap','全选','link')}${action('nonechap','清空','link')}</div></div>
 <div class="checks chchecks">${chapters.map((name,j)=>checked('c',j,(j?String(j).padStart(2,0)+'　':'00　')+name,i!=null?i===j:!chosen||chosen.c.includes(j))).join('')}</div>
 <div class="setlabel"><b>题型</b></div><div class="checks four">${labels.map((t,j)=>checked('t',j,t,!chosen||chosen.t.includes(j))).join('')}</div>
 <div class="formrows"><label>题目顺序<select id="order"><option value="rand">随机打乱</option><option value="seq">按章顺序</option></select></label><label>每组题数<input id="size" type="number" step="1" min="1" max="${bank.length}" value="${chosen?.count||20}" inputmode="numeric"></label></div>
 <div class="caps">${[10,20,50,100,0].map(n=>action('num',n||'全部','tiny',n)).join('')}</div>
 <div class="formrows single"><label>资料来源<select id="source"><option value="">所有资料</option><option value="ABCW">成套题库</option><option value="ABC">重点题库 Ⅰ 至 Ⅲ</option>${Object.entries(sources).map(([k,s])=>`<option value="${k}">${s}</option>`).join('')}</select></label></div>
 <div class="others">${checked('distinct',1,'过滤重复题',chosen?.unique??true)}${checked('new',1,'只练未答题',chosen?.fresh??false)}</div>`,'setup',`<span id="qty"></span>${action('startSetup','生成练习'+icon('next'),'button main')}`);
 if(chosen){$('#order').value=chosen.order;$('#source').value=chosen.source}
 countSetup()
}
function settings(){
 const c=selected('c'),t=selected('t'),count=Number($('#size').value),unique=selected('distinct').length>0,fresh=selected('new').length>0,order=$('#order').value,source=$('#source').value;
 let pool=bank.filter(x=>c.includes(x.ch)&&t.includes(x.t)&&(!source||source.includes(x.id[0]))&&(!fresh||!done(x)));
 if(unique)pool=dedup(pool);
 return {pool,choice:{c,t,count,unique,fresh,order,source}}
}
function countSetup(){
 const {pool,choice}=settings(),size=choice.count,valid=Number.isInteger(size)&&size>0&&size<=bank.length;
 $('#chosen').textContent=' · 已选 '+choice.c.length+' 章';
 $('#qty').textContent=!choice.c.length?'请至少选择一章':!choice.t.length?'请至少选择一种题型':!pool.length?'没有符合条件的题目':!valid?'请输入 1 至 '+bank.length+' 的整数':`可选 ${pool.length} 题 · 本次 ${Math.min(pool.length,size)} 题`;
 $('[data-do="startSetup"]').disabled=!valid||!pool.length
}
function startSetup(){
 const {pool,choice}=settings();
 if(!pool.length||!Number.isInteger(choice.count)||choice.count<=0)return;
 write('.choices',choice);
 const xs=choice.order==='rand'?shuffled(pool):pool.sort((a,b)=>a.ch-b.ch);
 start(xs.slice(0,choice.count),'自定义练习')
}
let pageLimit=35,searching=false,searchList=[],curList=[],listCh='all',listTerm='';
function matches(xs,s){
 const v=s.trim().toLowerCase();if(!v)return xs;
 const same=xs.find(x=>x.id.toLowerCase()===v);
 if(same)return [same];
 return xs.filter(x=>[x.id,x.q,...x.o,x.fact].join(' ').toLowerCase().includes(v))
}
function listHTML(arr,limit=35){
 if(!arr.length)return '<div class="empty">没有匹配的题目</div>';
 return arr.slice(0,limit).map(x=>action('inspect',`<div class="det"><b>${labels[x.t]}</b>${chapter(x.ch)}　·　${x.id}${fav[x.id]?icon('mark',14):''}</div><p>${escape(x.q)}</p>`,'resultrow',x.id)).join('')+(arr.length>limit?action('more','再看 '+Math.min(35,arr.length-limit)+' 道','button small flat'):'')
}
function search(){
 pageLimit=35;
 openSheet('搜索题目',`<label class="searchbox">${icon('search')}<input type="search" id="query" placeholder="搜题干、知识点或完整题号" aria-label="搜索题干、选项和知识点"></label><div id="results"></div>`,'search');
 $('#query').focus();showResults()
}
function showResults(){
 const val=$('#query').value;
 searchList=matches(bank,val);
 $('#results').innerHTML=`<div class="line setlabel"><b>${val?'找到 '+searchList.length+' 道题':'全部练习'}</b>${searchList.length?action('doSearch','练习这些题','link'):''}</div>${listHTML(searchList,pageLimit)}`
}
function showList(){
 const isErr=view==='wrong',xs=isErr?getMistakes().sort((a,b)=>stat[b.id].at-stat[a.id].at):getStars().sort((a,b)=>fav[b.id]-fav[a.id]);
 curList=matches(xs.filter(x=>listCh==='all'||x.ch==+listCh),listTerm);
 stage.innerHTML=`<div class="listwrap"><div class="line"><h1>${isErr?'错题本':'我的收藏'} <small>${xs.length}</small></h1>${xs.length?action('listStart',icon('play',17)+(isErr?'错题重练':'开始练习'),'button main','',curList.length?'':'disabled'):''}</div>
 <p class="muted">${isErr?'重新答对后，题目将自动移出错题本。':'收藏你想反复练习的题目。'}</p>
 ${xs.length?`<div class="listfilters"><select aria-label="按章节筛选" id="listch"><option value="all">所有章节</option>${chapters.map((s,i)=>xs.some(x=>x.ch===i)?`<option value="${i}" ${listCh==String(i)?'selected':''}>${i?chapter(i)+' · ':''}${s}</option>`:'').join('')}</select>
 <label class="searchbox">${icon('search')}<input id="listquery" aria-label="筛选题目" type="search" placeholder="搜索题目" value="${escape(listTerm)}"></label></div><div class="panel listpanel" id="listres">${listHTML(curList,pageLimit)}</div>`:`<div class="empty panel">${icon(isErr?'done':'mark',47)}<h2>${isErr?'暂时没有错题':'还没有收藏'}</h2><p>${isErr?'练习中答错的题目会自动收在这里。':'答题时轻点右上角的书签即可收藏。'}</p>${action('nav','去章节练习','button main','home')}</div>`}</div>`
}
function star(id){
 if(fav[id])delete fav[id];else fav[id]=Date.now();
 write('.mark',fav);toast(fav[id]?'已加入收藏':'已取消收藏')
}
function inspect(id){
 const x=by.get(id);
 openSheet(chapter(x.ch)+' · '+labels[x.t],`<div class="preview"><div class="muted">${sources[id[0]]} · ${id}</div><h3>${escape(x.q)}</h3>${x.o.map((o,i)=>'<p>'+alpha[i]+'　'+escape(o)+'</p>').join('')}<details${sheetName==="about"?" open":""}><summary>查看答案与解析</summary>${explain(x,null)}</details></div>`,'inspect',`${action('togPreview',icon('mark')+(fav[id]?'已收藏':'收藏'),'button flat',id)}${action('single','单题练习'+icon('next'),'button main',id)}`)
}
function go(v,top=true){
 if(sheet.open)sheet.close();
 view=v;header();
 if(view==='home')home();else if(view==='quiz')quiz();else if(view==='summary')summary();else showList();
 if(top)window.scrollTo(0,0)
}
let pending;
function start(qs,name){
 if(!qs.length){toast('没有可练习的题目');return}
 let carry=()=>{
  if(['home','wrong','stars'].includes(view))back=view;
  run={uid:uid(),name,ids:ids(qs),pos:0,answers:{},pick:{},finished:false,reveal:{},back};write('.run',run);go('quiz')
 };
 if(run&&!run.finished&&(Object.keys(run.answers).length>0||Object.keys(run.pick).length>0)&&Object.keys(run.answers).length<run.ids.length){
  pending=carry;
  openSheet('还有未完成的练习',`<div class="bodycopy">“${escape(run.name)}” 已答 ${Object.keys(run.answers).length} / ${run.ids.length} 道。开始新练习会替换本组进度，已答记录、错题和收藏都会保留。</div>`,'replace',action('resume','继续上组','button flat')+action('confirm','开始新练习','button main'))
 }else carry()
}

const current=()=>by.get(run.ids[run.pos]),saveRun=()=>write('.run',run);
const ansName=(x,a)=>x.t===2?(a==='A'?'正确':'错误'):x.t===3?a:[...a].join('、');
function grade(a){
 const x=current(),id=x.id;
 if(run.answers[id])return;
 const ok=x.t===3?a==='Y':a===x.a;
 run.answers[id]={a,ok};delete run.pick[id];
 stat[id]={ok:+ok,a,n:(stat[id]?.n||0)+1,w:!ok,at:Date.now()};
 write('.record',stat);saveRun();quiz();
 seeAnswer()
}
function pick(i){
 const x=current(),id=x.id,l=alpha[i];
 if(run.answers[id]||i>=x.o.length||i<0)return;
 if(x.t!==1){grade(l);return}
 const s=run.pick[id]||'';run.pick[id]=s.includes(l)?s.replace(l,''):[...s,l].sort().join('');saveRun();
 $$('.option').forEach((el,n)=>{el.classList.toggle('picked',run.pick[id].includes(alpha[n]));el.setAttribute('aria-pressed',String(run.pick[id].includes(alpha[n])))});
 $('[data-do="submit"]').disabled=!run.pick[id].length
}
function explain(x,a){
 const card=x.t===3,rows=x.why||[];
 const tags=x.o.map((o,i)=>{
  const l=alpha[i],yes=x.a.includes(l),picked=a?.a?.includes(l),miss=a&&yes&&!picked,err=picked&&!yes;
  return `<li class="reason ${yes?'should':''}"><div class="reasonTop"><span class="optcode">${l}</span><b>${escape(o)}</b><small class="${err||miss?'warn':''}">${err?'误选':miss?'漏选':yes?'应选':'不选'}</small></div><p>${escape(rows[i]||x.e||'')}</p></li>`
 }).join('');
 const result=a?`<strong>${icon(a.ok?'done':'close',20)}${card?(a.ok?'已掌握':'待巩固'):(a.ok?'回答正确':'回答错误')}</strong>`:'';
 const answer=card?'':`<span>正确答案　<b>${escape(ansName(x,x.a))}</b></span>${a&&!a.ok?'<span>你的答案　'+escape(ansName(x,a.a))+'</span>':''}`;
 return `<div class="explain ${a&&!a.ok?'bad':''}"><div class="answerline" role="status">${result}${answer||'<b>参考答案</b>'}</div>
 <div class="analysis">${card?'<p class="cardans">'+escape(x.a)+'</p><h4>要点拆解</h4><p>'+escape(x.e)+'</p>':'<h4>逐项解析</h4><ol class="reasons">'+tags+'</ol>'}
 ${x.note?'<div class="notice">订正说明　'+escape(x.note)+'</div>':''}
 <div class="knowledge"><h4>${icon('book',17)}涉及知识点</h4><p>${escape(x.fact||x.e)}</p>${x.page?'<small>教材对照 · 2023 年版第 '+escape(x.page)+' 页</small>':''}${x.link?'<a target="_blank" rel="noopener noreferrer" href="'+escape(x.link[1])+'">'+escape(x.link[0])+' ↗</a>':''}</div>
 </div></div>`
}
function seeAnswer(){
 requestAnimationFrame(()=>{
  const el=$('.question .answerline');
  if(el&&el.getBoundingClientRect().top>window.innerHeight*.55)el.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 })
}

function pad(){
 let a=Math.floor(run.pos/60)*60;if(setPage>=0)a=setPage*60;
 const n=run.ids.length;
 return `<div class="line"><h3>答题卡</h3><span class="muted">${Object.keys(run.answers).length} / ${n}</span></div><div class="gridnums">${run.ids.slice(a,a+60).map((id,i)=>action('jump',a+i+1,'qnum '+(run.answers[id]?(run.answers[id].ok?'ok':'bad'):'')+(a+i===run.pos?' here':''),a+i)).join('')}</div>
 ${n>60?`<div class="pager">${action('padprev',icon('back',16),'square','',a?'aria-label="上一页"':'aria-label="上一页" disabled')}<span>${a+1} – ${Math.min(n,a+60)}</span>${action('padnext',icon('next',16),'square','',a+60<n?'aria-label="下一页"':'aria-label="下一页" disabled')}</div>`:''}
 <div class="legend"><span><i></i>未答</span><span><i></i>正确</span><span><i></i>错误</span></div>${action('finish','结束练习','button flat small full')}`
}
function showPad(){openSheet('本组练习',pad(),'pad')}
function quiz(){
 const x=current(),id=x.id,a=run.answers[id],card=x.t===3,multi=x.t===1,revealed=a||run.reveal[id],len=run.ids.length,idx=run.pos,remaining=len-Object.keys(run.answers).length;
 setPage=Math.floor(idx/60);
 const canNext=idx<len-1||remaining;
 stage.innerHTML=`<div class="quizbar"><div>${action('leave',icon('back',19)+'暂离','link')}<b>${escape(run.name)}</b></div><div>${action('pad',icon('grid',17)+'答题卡','button flat small mobileonly')}${action('finish',run.finished?'看结果':'交卷','link')}</div></div>
 <div class="quizwrap"><article class="panel question"><div class="line"><div class="qmeta"><span class="badge">${labels[x.t]}</span><b>${idx+1} <small>/ ${len}</small></b></div>${action('star',icon('mark',21),fav[id]?'square starred':'square',id,`aria-label="${fav[id]?'取消收藏':'收藏本题'}" aria-pressed="${!!fav[id]}"`)}</div>
 <div class="track"><i style="width:${(len-remaining)/len*100}%"></i></div>
 <div class="topic">${x.ch?chapter(x.ch)+' · ':''}${chapters[x.ch]}${x.period?'<span class="period">往届表述</span>':''}</div>
 <h2 class="questiontext">${escape(x.q)}</h2>
 ${multi&&!a?'<div class="hint">选择所有符合题意的选项后提交</div>':''}
 <div class="options ${x.t===2?'judge':''}">${x.o.map((o,i)=>{
 const l=alpha[i],chosen=(a?.a||run.pick[id]||'').includes(l),good=x.a.includes(l);
 return action('pick',`<span class="letter">${l}</span><span>${escape(o)}</span>${a&&(good||chosen)?icon(good?'tick':'close',21):''}`,'option '+(a?(good?'ok':chosen?'bad':''):(chosen?'picked':'')),i,a?'disabled':'aria-pressed="'+chosen+'"')
 }).join('')}</div>
 ${card&&!revealed?`<div class="recall">${icon('book',34)}<p>试着用自己的话回答，再翻看答案。</p>${action('reveal','查看答案','button main')}</div>`:''}
 ${revealed?explain(x,a):''}
 <div class="source">${sources[id[0]]} · ${id}${x.ref?'　同题参见 '+x.ref:''}${x.period?'　请按题干所述时期作答':''}</div>
 <div class="buttons">${action('prev',icon('back',17)+'上一题','button flat','',idx?'':'disabled')}
 <div>${card&&revealed&&!a?action('rate','还不熟','button flat','N')+action('rate','已掌握','button main','Y'):multi&&!a?action('submit','确认提交','button main','',run.pick[id]?'':'disabled'):action('next',(!a&&idx<len-1?'跳过':idx<len-1?'下一题':remaining?'回到未答':'查看结果')+icon('next',17),'button main')}</div></div>
 </article>
 <aside><div class="panel pad">${pad()}</div><p class="keyhelp">数字键选择选项，回车键提交或继续<br>左右方向键切题，S 键收藏</p></aside></div>`
}
function jump(i){
 if(i<0||i>=run.ids.length)return;
 run.pos=i;saveRun();go('quiz')
}
function next(){
 if(run.pos<run.ids.length-1)jump(run.pos+1);
 else{let k=run.ids.findIndex(id=>!run.answers[id]);if(k>=0&&k!==run.pos)jump(k);else finish()}
}
function finish(force=false){
 const left=run.ids.length-Object.keys(run.answers).length;
 if(left&&!force&&!run.finished){
 openSheet('结束本组练习？',`<p>还有 ${left} 道题未作答，正确率只统计已答题目。可以继续完成，也可以直接查看结果。</p>`,'end',action('firstBlank','继续作答','button flat')+action('end','查看结果','button main'));return
 }
 run.finished=true;saveRun();go('summary')
}
function summary(){
 let n=Object.keys(run.answers).length,ok=Object.values(run.answers).filter(r=>r.ok).length,wrong=n-ok,blank=run.ids.length-n;
 stage.innerHTML=`<div class="summary panel"><div class="muted">${escape(run.name)} · 练习结果</div><h1>${blank?'本次已完成 '+n+' 题':'本组练习已完成'}</h1>
 ${ring(n?Math.round(100*ok/n):null)}<div class="snums"><div><b>${ok}</b>正确</div><div><b>${wrong}</b>错误</div><div><b>${blank}</b>未答</div></div>
 <p class="actions">${action('again',icon('restart')+'再练一遍','button flat')}${wrong?action('retry','重练错题','button main'):blank?action('firstBlank','继续未答','button main'):action('nav','返回章节','button main','home')}</p>
 <div class="gridnums">${run.ids.map((id,i)=>action('jump',i+1,'qnum '+(run.answers[id]?(run.answers[id].ok?'ok':'bad'):''),i)).join('')}</div>
 <p class="muted">点击题号回看本题或补答未完成的题目。</p>${action('nav','返回章节练习','link','home')}</div>`
}
sheet.addEventListener('click',e=>{if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()}});
document.addEventListener('click',e=>{
 let btn=e.target.closest('[data-do]');if(!btn||btn.disabled)return;
 let task=btn.dataset.do,v=btn.dataset.v,i=+v;
 switch(task){
 case 'close':sheet.close();break;
 case 'nav':listCh='all';listTerm='';pageLimit=35;go(v);break;
 case 'theme':{let d=document.documentElement.dataset.theme!=='dark';document.documentElement.dataset.theme=d?'dark':'light';write('.dark',d);header();break}
 case 'about':about();break;
 case 'checkNet':case 'account':case 'reauth':case 'signin':case 'signup':case 'logout':case 'deleteUser':case 'refreshSync':case 'password':accountTask(task,btn);break;
 case 'resume':go('quiz');break;
 case 'random':start(shuffled(dedup(bank.filter(o=>o.t!==3))).slice(0,20),'随机刷题');break;
 case 'setup':setup();break;
 case 'filter':filter=i;chapterCards();break;
 case 'chapter':start(chaps[i],chapter(i)+'练习');break;
 case 'allchap':case 'nonechap':filterInput('c',task==='allchap'?chapters.map((_,j)=>j):[]);countSetup();break;
 case 'num':$('#size').value=i||settings().pool.length;countSetup();break;
 case 'startSetup':startSetup();break;
 case 'confirm':pending();break;
 case 'search':search();break;
 case 'more':pageLimit+=35;if(sheet.open)showResults();else $('#listres').innerHTML=listHTML(curList,pageLimit);break;
 case 'doSearch':start(searchList,'搜索练习');break;
 case 'listStart':start(curList,view==='wrong'?'错题重练':'收藏练习');break;
 case 'inspect':inspect(v);break;
 case 'togPreview':star(v);btn.innerHTML=icon('mark')+(fav[v]?'已收藏':'收藏');if(view==='home')home();else if(view==='wrong'||view==='stars'){listCh='all';showList()}else if(view==='quiz')quiz();break;
 case 'single':start([by.get(v)],'单题练习');break;
 case 'star':star(v);btn.classList.toggle('starred',!!fav[v]);btn.setAttribute('aria-label',fav[v]?'取消收藏':'收藏本题');btn.setAttribute('aria-pressed',String(!!fav[v]));break;
 case 'pick':pick(i);break;
 case 'reveal':run.reveal[current().id]=true;saveRun();quiz();seeAnswer();break;
 case 'rate':grade(v);break;
 case 'submit':if(run.pick[current().id])grade(run.pick[current().id]);break;
 case 'pad':showPad();break;
 case 'padprev':case 'padnext':setPage+=task==='padprev'?-1:1;if(sheet.open)showPad();else $('.pad').innerHTML=pad();break;
 case 'jump':jump(i);break;
 case 'leave':go(run.back||'home');if(user)syncSoon(5);break;
 case 'prev':jump(run.pos-1);break;
 case 'next':next();break;
 case 'firstBlank':run.finished=false;jump(run.ids.findIndex(id=>!run.answers[id]));break;
 case 'finish':finish();break;
 case 'end':finish(true);break;
 case 'again':start(run.ids.map(id=>by.get(id)),run.name);break;
 case 'retry':start(run.ids.filter(id=>run.answers[id]?.ok===false).map(id=>by.get(id)),'错题重练');break;
 }
});
document.addEventListener('input',e=>{
 if(sheet.open&&sheetName==='setup')countSetup();
 if(e.target.id==='query'){pageLimit=35;showResults()}
 if(e.target.id==='listquery'){
 listTerm=e.target.value;pageLimit=35;
 curList=matches((view==='wrong'?getMistakes():getStars()).filter(x=>listCh==='all'||x.ch==+listCh),listTerm);
 $('#listres').innerHTML=listHTML(curList,pageLimit);$('[data-do="listStart"]').disabled=!curList.length
 }
});
document.addEventListener('change',e=>{if(e.target.id==='listch'){listCh=e.target.value;pageLimit=35;showList()}});
document.addEventListener('keydown',e=>{
 if(sheet.open||e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.target.matches('input,select,textarea'))return;
 if(e.key==='/'){e.preventDefault();search();return}
 if(view!=='quiz')return;
 if(e.key==='ArrowRight'){e.preventDefault();next()}
 if(e.key==='ArrowLeft'){e.preventDefault();jump(run.pos-1)}
 if(e.key.toLowerCase()==='s')$('[data-do="star"]').click();
 if(/^[1-6]$/.test(e.key))pick(+e.key-1);
 if(e.key==='Enter'&&!e.target.closest('button')){e.preventDefault();$('[data-do="submit"],[data-do="reveal"],[data-do="next"]')?.click()}
});
go('home');if(user)syncSoon(20);else if((mobileOrigin&&location.pathname.startsWith('/login'))||new URLSearchParams(location.search).get('login')==='1')account();if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
