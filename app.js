import {landscape,progress} from './scenery.js'
import {icon as I} from './icons.js'
import {chapters,bank} from './data.js'

const $=s=>document.querySelector(s)
const main=$('main'),header=$('header'),modal=$('dialog')
const KEY='xisi.study.v1', abc='ABCDEF'
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const idx=Object.fromEntries(bank.map(q=>[q.id,q]))
const types=['单选题','多选题','判断题']
const names=['导论',...'一 二 三 四 五 六 七 八 九 十 十一 十二 十三 十四 十五 十六 十七'.split(' ').map(x=>'第'+x+'章')]
const icons='home compass peak building people globe chart cap vote scale pen heart leaf shield flag pin globe layers'.split(' ')
const palettes=[0,1,2,3,4,5,1,0,3,2,4,5,2,0,3,4,1,5]
const groups=chapters.map((title,i)=>({title,i,items:bank.filter(q=>q.ch===i)}))
const empty=()=>({answers:{},stars:[],last:null,layout:'grid',font:1,version:1})
let db=empty(),available=true
try{ db=JSON.parse(localStorage.getItem(KEY))||empty() }catch{available=false}
let filter='all',view='home',current,toastTimer,searchTerm=''
function notify(msg){
 const t=$('#toast');if(modal.open&&t.parentNode!==modal)modal.append(t);t.textContent=msg;t.className='on';clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.className='',2600)
}
function save(){
 try{localStorage.setItem(KEY,JSON.stringify(db))}catch{available=false;notify('当前浏览器无法保存，请导出进度备份')}
}
const btn=(act,content,cls='',label='')=>`<button type="button" data-a="${act}" class="${cls}" ${label?'aria-label="'+label+'" title="'+label+'"':''}>${content}</button>`
const ico=(act,key,label,cls='')=>btn(act,I(key,21),'icon '+cls,label)
const solved=q=>!!db.answers[q.id]
const wrong=q=>solved(q)&&db.answers[q.id]!==q.a
const starred=q=>db.stars.includes(q.id)
const percent=(n,d)=>d?Math.round(n/d*100)+'%':'—'
const info=g=>{
 const done=g.items.filter(solved).length,total=g.items.length
 return {...g,done,total,status:total===0?'empty':done===0?'new':done===total?'done':'active'}
}
const chapterName=i=>i?names[i]+' · '+chapters[i]:'导论'
function displayHeader(){
 const tabs=[['home','章节练习'],['wrong','错题本'],['star','我的收藏']]
 header.innerHTML=`<div class="top wrap">${btn('home','<img src="icon.svg" width="36" height="36" alt="">习思研习室','brand')}
 <nav>${tabs.map(([k,t])=>btn(k,I(k,19)+t,view===k?'selected':'')).join('')}</nav>
 <div class="tools">${btn('search',I('search',19)+'<span>搜索题目</span>','search','搜索题目')}${ico('settings','settings','学习设置')}</div></div>`
 header.hidden=view==='quiz'
 document.documentElement.style.setProperty('--scale',db.font)
}
function navigate(page){
 if(modal.open)modal.close()
 if(page===view){render();return}
 if(view==='quiz')history.replaceState({},'',location.pathname+location.search+(page==='home'?'':'#'+page))
 else history.pushState({quiz:page==='quiz'},'',location.pathname+location.search+(page==='home'?'':'#'+page))
 view=page;render()
}
function render(){
 if(view!=='quiz'&&!modal.open)$('#toast').className=''
 displayHeader()
 if(view==='home')dashboard()
 else if(view==='quiz')question()
 else collection()
 window.scrollTo(0,0)
}
function dashboard(){
 const n=bank.filter(solved).length, correct=n-bank.filter(wrong).length
 const active=groups.map(info).filter(g=>g.total),completed=active.filter(g=>g.status==='done').length
 const last=idx[db.last],next=(last&&groups[last.ch].items.find(q=>!solved(q)))||active.flatMap(g=>g.items).find(q=>!solved(q))
 const target=next||active[0]?.items[0]
 main.innerHTML=`<div class="wrap home">
 <section class="hero"><div class="land" aria-hidden="true"></div>
 <div class="overview"><div class="eyebrow">${I('home',17)}2023 年版教材</div>
 <h1>习近平新时代<br class="phoneBreak">中国特色社会主义思想概论</h1>
 <div class="stats"><span>已练题数 <b>${n}</b><em>/ ${bank.length}</em></span><i></i><span>正确率 <b>${percent(correct,n)}</b></span><i></i><span>完成章节 <b>${completed}</b><em>/ ${active.length}</em></span></div>
 <div class="start">${target?btn('go:'+target.ch,I('play',16,true)+(n===0?'开始练习':next?'继续练习':'重新练习'),'primary'):''}
 ${n&&next?'<small>'+names[next.ch]+' · 第 '+(groups[next.ch].items.indexOf(next)+1)+' 题</small>':''}</div></div></section>
 <div class="section"><h2>章节目录</h2><div class="filters">
 <label><select aria-label="筛选章节" id="filter">${Object.entries({all:'全部章节',new:'未开始',active:'进行中',done:'已完成'}).map(([k,t])=>'<option value="'+k+'" '+(filter===k?'selected':'')+'>'+t+'</option>').join('')}</select>${I('down',15)}</label>
 <div class="switch">${['grid','list'].map((k,i)=>ico('layout:'+k,k,i?'列表视图':'网格视图',db.layout===k?'on':'')).join('')}</div>
 </div></div>
 <div id="chapters"></div>
 <p class="foot">习思研习室 · 2023 年版教材配套练习 ${btn('about','题源与校订说明','text')}</p></div>`
 landscape($('.land'),n/bank.length);cards()
}
function cards(){
 const items=groups.map(info).filter(g=>filter==='all'||filter===g.status)
 const box=$('#chapters');box.className=db.layout
 box.innerHTML=items.map(({title,i,done,total,status})=>{
  const color='c'+palettes[i]
  return btn(total?'go:'+i:'empty',
   `<span class="symbol">${I(icons[i],23)}</span><span class="cap">${i?names[i]:'导论'}</span>
   <strong>${i?title:'思想的创立、科学体系与历史地位'}</strong>
   <span class="numbers">${status==='done'?I('check',15)+' 已完成':total?`<b>${done}</b> / ${total} 题`:'暂无题目'}</span>
   <span class="bar"><i style="width:${percent(done,total)}"></i></span><span class="enter">${I('next',17)}</span>`,'card '+color+' '+status)
 }).join('')||`<div class="empty">没有符合条件的章节${btn('all','查看全部章节','text')}</div>`
}
function listHTML(items,source){
 return items.map(q=>btn('open:'+q.id+':'+source,`<span class="meta">${names[q.ch]}<i>·</i>${types[q.t]} ${wrong(q)?'<span class="bad">上次答错</span>':solved(q)?'<span class="good">已答对</span>':''}</span><strong>${esc(q.q)}</strong>`,'row')).join('')
}
function collection(){
 const isWrong=view==='wrong',items=bank.filter(isWrong?wrong:starred).sort((a,b)=>a.ch-b.ch)
 const title=isWrong?'错题本':'我的收藏'
 main.innerHTML=`<div class="narrow"><div class="section"><h2>${title} <small>${items.length} 题</small></h2>${items.length?btn('review',isWrong?'重练错题':'练习收藏','primary'):''}</div>
 ${items.length?'<p class="hint">'+(isWrong?'重新答对后，该题会自动移出错题本。':'点击题目进入练习，点击星标可取消收藏。')+'</p>'+listHTML(items,view):
 `<div class="empty panel">${I(view,38)}<h3>${isWrong?'暂无错题':'还没有收藏题目'}</h3><p>${isWrong?'练习中答错的题目会收录在这里。':'答题时点击星标，就能在这里找到这道题。'}</p>${btn('home','去练习','primary')}</div>`}</div>`
}
function dialog(title,html,cls=''){
 document.body.append($('#toast'));modal.className=cls
 modal.innerHTML=`<div class="dialogTitle"><h2 id="modalTitle">${title}</h2>${ico('close','close','关闭')}</div><div class="inside">${html}</div>`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function search(){
 dialog('搜索题目',`<label class="input">${I('search')}<input id="term" type="search" autocomplete="off" placeholder="搜索题干、选项、解析" aria-label="关键词"></label><div id="results"></div>`,'finder')
 $('#term').value=searchTerm;$('#term').focus();results()
}
function results(){
 searchTerm=$('#term').value.trim()
 const items=matches()
 $('#results').innerHTML=searchTerm?`<p class="hint">找到 ${items.length} 道题</p>${listHTML(items,'search')}`:'<p class="hint">输入关键词，例如「新发展理念」</p>'
}
const matches=()=>bank.filter(q=>(q.q+q.o.join('')+q.e).toLowerCase().includes(searchTerm.toLowerCase()))
function settings(){
 dialog('学习设置',`<h3>答题字号</h3><div class="group">${[1,1.15,1.3].map((s,i)=>btn('font:'+s,['标准','较大','特大'][i],s===db.font?'on':'')).join('')}</div>
 <h3>学习进度</h3><p class="hint">${available?'答题记录、错题和收藏保存在此浏览器。换设备前请导出进度，再到新设备上导入。':'浏览器存储不可用，请及时导出进度。'}</p>
 <div class="group">${btn('export','导出进度')}${btn('import','导入进度')}</div>
 ${btn('about','题源与校订说明','setting')}${btn('reset','清空学习记录','setting bad')}`)
}
function about(){
 dialog('题源与校订说明',`<h3>题库与教材</h3><p>433 道练习对应《25习思题库（打印店）》的三组题号，按《习近平新时代中国特色社会主义思想概论》（2023 年版）的导论与 17 章重新编排。相似题保留原题号。</p><h3>校订方式</h3><p>扫描件经文字识别、勘误和排版整理。跨页缺字、缺项及明显答案冲突按教材或题意校订，部分残缺题根据选项和答案重拟题干。第一组 51、72，第二组 68、73，第三组 20 的题干无法还原，已用同章补充练习替代。解析是对相关考点的归纳，教材页码供复习定位，单页定位包含关键词匹配结果。请结合原卷及任课教师要求核对。</p><h3>进度与错题</h3><p>按最近一次提交统计每道题的对错。多选题须全部选对，重练答对后自动移出错题本。重新练习会在提交后更新原记录。</p>`)
}
function exportData(){
 const url=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}))
 const a=document.createElement('a');a.href=url;a.download='习思研习室-进度-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000)
}
let incoming
$('#import').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return
 try{
  if(f.size>200000)throw Error()
  const data=JSON.parse(await f.text())
  if(data.version!==1||!Array.isArray(data.stars)||!data.answers||typeof data.answers!=='object'||Array.isArray(data.answers))throw Error()
  const x=empty()
  for(let [k,v] of Object.entries(data.answers)){
   const q=Object.hasOwn(idx,k)&&idx[k]
   if(!q?.o||typeof v!=='string'||!v||v.length>q.o.length||(q.t!==1&&v.length!==1)||[...new Set(v)].sort().join('')!==v||[...v].some(c=>!abc.slice(0,q.o.length).includes(c)))throw Error()
   x.answers[k]=v
  }
  x.stars=[...new Set(data.stars.filter(k=>typeof k==='string'&&Object.hasOwn(idx,k)))]
  x.last=typeof data.last==='string'&&Object.hasOwn(idx,data.last)?data.last:null
  incoming=x
  dialog('确认导入',`<p>将用备份里的 ${Object.keys(x.answers).length} 条答题记录和 ${x.stars.length} 道收藏覆盖当前进度。</p>${btn('restore','确认覆盖','primary')}`)
 }catch{notify('无法识别此文件，请选择本站导出的进度文件')}
}
function start(items,title,source='home',at=0,review=false){
 if(!items.length)return notify('暂无可练习的题目')
 const answers={}
 if(!review)for(const q of items)if(solved(q))answers[q.id]=db.answers[q.id]
 current={items,title,source,at,answers,pick:'',finished:false}
 navigate('quiz')
}
function go(i,fresh=false){
 const g=groups[i],at=g.items.findIndex(q=>!solved(q))
 start(g.items,chapterName(i),'home',Math.max(0,at),fresh||at===-1)
}
function jump(n){
 if(n<0||n>=current.items.length)return
 current.at=n;current.pick='';current.finished=false
 if(modal.open)modal.close()
 question();window.scrollTo(0,0)
}
function question(){
 const {items,title,at,answers,pick,finished}=current
 if(finished)return finish()
 const q=items[at],a=answers[q.id],right=q.a===a,multi=q.t===1
 const isEnd=items.every(x=>answers[x.id])
 const fmt=s=>q.t===2?q.o[abc.indexOf(s)]:[...s].join('、')
 main.innerHTML=`<div class="quiz">
 <div class="qtop">${ico('leave','back','返回')}<h2>${title}</h2>${btn('sheet',I('grid',18)+'答题卡','sheet')}</div>
 <div class="panel exercise">
 <div class="qmeta"><span class="type">${types[q.t]}</span><b>${at+1} <em>/ ${items.length}</em></b><span class="spacer"></span>
 ${btn('fontCycle','Aa','icon','调整答题字号')}
 ${btn('fav',I('star',23,starred(q)),'icon '+(starred(q)?'marked':''),starred(q)?'取消收藏':'收藏本题')}</div>
 <div class="bar"><i style="width:${(at+1)*100/items.length}%"></i></div>
 <div class="content">
 ${q.note.includes('替代练习')?'<span class="substitute">补充练习 · 原题干缺失</span>':''}
 <h1>${esc(q.q).replace(/\s*([①-⑩])/g,'<br>$1')}</h1>
 ${multi?'<div class="hint">可选择多项，全部选对才得分</div>':''}
 <div class="options">${q.o.map((o,i)=>{
 const c=abc[i],chosen=(a||pick).includes(c),ok=q.a.includes(c)
 return `<button class="option ${a?ok?'correct':chosen?'incorrect':'':chosen?'chosen':''}" aria-pressed="${chosen}" data-a="pick:${c}" ${a?'disabled':''}><span class="letter">${c}</span><span>${esc(o)}</span>${a&&(ok||chosen)?I(ok?'check':'close',21):''}</button>`
 }).join('')}</div>
 ${a?`<section class="explain" aria-live="polite">
 <div class="result ${right?'good':'bad'}">${I(right?'check':'close',21)}${right?'回答正确':'回答错误'}<span>正确答案 <b>${fmt(q.a)}</b></span>${right?'':'<span>你的答案 <b>'+fmt(a)+'</b></span>'}</div>
 <h3>答案解析</h3><p>${esc(q.e)}</p>
 <div class="reference">${I('home',17)}<span>教材 · ${chapterName(q.ch)}<br>第 ${q.ref} 页${String(q.ref).includes('–')?'（章节范围）':'（相关考点）'}</span></div>
 ${q.note?'<p class="note">校订说明　'+esc(q.note)+'</p>':''}
 ${['C88','C100'].includes(q.id)?'<a class="source" href="'+(q.id==='C88'?'https://nb.mof.gov.cn/ddjs/lianzhengjianshe/202207/t20220721_3828334.htm':'https://www.fmprc.gov.cn/web/gjhdq_676201/gjhdqzz_681964/lhg_681986/zwbd_681986/201611/t20161118_9382400.shtml')+'" target="_blank" rel="noopener noreferrer">'+(q.id==='C88'?'查看早期表述 · 财政部':'查看决议说明 · 外交部')+'</a>':''}
 <div class="origin">题库第 ${q.p} 页 · 第 ${1+'ABC'.indexOf(q.id[0])} 组 · 原题号 ${q.id.slice(1)}</div>
 </section>`:''}
 </div></div>
 <div class="actions"><div><button data-a="prev" class="outline" ${at===0?'disabled':''}>上一题</button>
 ${a?btn('redo','重答','text')+btn('next',at===items.length-1?(isEnd?'查看结果':'继续未答'):'下一题','primary'):multi?`<button class="primary" data-a="submit" ${pick?'':'disabled'}>提交答案</button>`:'<span class="pickHelp">选择选项后自动判分</span>'}</div></div></div>`
 progress($('.exercise .bar'),(at+1)/items.length,a?(right?1:2):0)
}
function submit(){
 const {pick,items,answers,at}=current,q=items[at]
 if(!pick||answers[q.id])return
 db.answers[q.id]=answers[q.id]=pick;db.last=q.id;save()
 question()
 const section=$('.explain')
 if(section.getBoundingClientRect().bottom>innerHeight-90)section.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
function sheet(){
 const {items,answers,at}=current
 const done=items.filter(q=>answers[q.id]).length
 dialog('答题卡',`<p class="hint">已答 ${done} / ${items.length}　<span class="good">答对 ${items.filter(q=>answers[q.id]===q.a).length}</span>　<span class="bad">答错 ${items.filter(q=>answers[q.id]&&answers[q.id]!==q.a).length}</span></p><div class="sheetGrid">${items.map((q,i)=>btn('jump:'+i,i+1,(answers[q.id]?answers[q.id]===q.a?'correct':'incorrect':'')+(i===at?' here':''))).join('')}</div>`)
}
function finish(){
 current.finished=true
 const {items,answers,title,source}=current,errors=items.filter(q=>answers[q.id]!==q.a)
 const next=groups.find(g=>g.i>items[0].ch&&g.items.length)
 main.innerHTML=`<div class="narrow"><div class="panel empty summary">${I('check',44)}<h2>练习完成</h2><p>${title}</p><strong>${percent(items.length-errors.length,items.length)}</strong><p>共 ${items.length} 题　答对 ${items.length-errors.length} 题　答错 ${errors.length} 题</p>
 ${errors.length?btn('errors','重练本次错题','primary'):''}${source==='home'&&next?btn('go:'+next.i,'练习下一章',errors.length?'outline':'primary'):''}${btn('home','返回章节目录','text')}</div></div>`
 window.scrollTo(0,0)
}
function back(){
 if(view==='quiz'&&history.state?.quiz){history.back();return}
 navigate(current.source==='search'?'home':current.source)
 if(current.source==='search')search()
}
document.addEventListener('click',event=>{
 const el=event.target.closest('button[data-a]')
 if(!el||el.disabled)return
 const [act,arg,source]=el.dataset.a.split(':')
 switch(act){
 case 'home':case 'wrong':case 'star':navigate(act);break
 case 'settings':settings();break
 case 'search':search();break
 case 'close':modal.close();break
 case 'about':about();break
 case 'font':db.font=+arg;save();displayHeader();settings();break
 case 'fontCycle':{
  db.font=db.font===1?1.15:db.font===1.15?1.3:1
  document.documentElement.style.setProperty('--scale',db.font);save()
  notify('字号已调至 '+Math.round(db.font*100)+'%');break
 }
 case 'export':exportData();break
 case 'import':$('#import').click();break
 case 'reset':dialog('清空学习记录？','<p>所有答题进度、错题和收藏都将从本浏览器清除。此操作无法撤销。</p>'+btn('clear','确认清空','primary danger'));break
 case 'restore':case 'clear':db=act==='clear'?empty():incoming;save();modal.close();filter='all';current=null;navigate('home');notify(act==='clear'?'已清空学习记录':'已导入学习进度');break
 case 'layout':db.layout=arg;save();document.querySelectorAll('.switch button').forEach(b=>b.classList.toggle('on',b===el));cards();break
 case 'all':filter='all';$('#filter').value=filter;cards();break
 case 'empty':notify('原题库未收录本章题目');break
 case 'go':go(+arg);break
 case 'review':case 'open':{
  const src=source||view
  const list=src==='search'?matches():bank.filter(src==='wrong'?wrong:starred).sort((a,b)=>a.ch-b.ch)
  start(list,src==='wrong'?'错题重练':src==='star'?'我的收藏':'搜索练习',src,Math.max(0,list.findIndex(q=>q.id===arg)),true)
  break
 }
 case 'leave':back();break
 case 'pick':{
  let q=current.items[current.at]
  if(current.answers[q.id])return
  current.pick=q.t===1?(current.pick.includes(arg)?current.pick.replace(arg,''):[...current.pick,arg].sort().join('')):arg
  document.querySelectorAll('.option').forEach((b,i)=>{const on=current.pick.includes(abc[i]);b.classList.toggle('chosen',on);b.setAttribute('aria-pressed',on)})
  if(q.t===1)$('[data-a="submit"]').disabled=!current.pick
  else submit()
  break
 }
 case 'submit':submit();break
 case 'sheet':sheet();break
 case 'prev':jump(current.at-1);break
 case 'jump':jump(+arg);break
 case 'redo':delete current.answers[current.items[current.at].id];jump(current.at);break
 case 'next':{
  let n=current.at+1
  if(n===current.items.length)n=current.items.findIndex(q=>!current.answers[q.id])
  if(n===-1)finish();else jump(n)
  break
 }
 case 'fav':{
  const q=current.items[current.at]
  db.stars=starred(q)?db.stars.filter(id=>id!==q.id):[...db.stars,q.id]
  save();el.innerHTML=I('star',23,starred(q));el.classList.toggle('marked',starred(q));el.title=starred(q)?'取消收藏':'收藏本题';el.setAttribute('aria-label',el.title);notify(starred(q)?'已收藏':'已取消收藏');break
 }
 case 'errors':start(current.items.filter(q=>current.answers[q.id]!==q.a),'本次错题','wrong',0,true);break
 }
})
document.addEventListener('change',e=>{if(e.target.id==='filter'){filter=e.target.value;cards()}})
document.addEventListener('input',e=>{if(e.target.id==='term')results()})
modal.addEventListener('close',()=>document.body.append($('#toast')))
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}})
window.addEventListener('popstate',()=>{
 if(modal.open)modal.close()
 const restore=view==='quiz'&&current?.source==='search'
 view=['#wrong','#star'].includes(location.hash)?location.hash.slice(1):location.hash==='#quiz'&&current?'quiz':'home'
 render();if(restore)search()
})
if(location.hash==='#quiz')history.replaceState({},'',location.pathname)
view=['#wrong','#star'].includes(location.hash)?location.hash.slice(1):'home'
render()
