const $=s=>document.querySelector(s), ids=Object.keys(people), full=k=>people[k].slice(0,2).join(' ').trim(), reduced=matchMedia('(prefers-reduced-motion: reduce)');
$('#stat').textContent='13 поколений   ·   '+ids.length+' человек   ·   '+Object.keys(branches).length+' фамилий';
for(let n=0;n<65;n++) $('#dust').insertAdjacentHTML('beforeend','<b style="left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;width:2px;height:2px;animation-delay:-'+Math.random()*10+'s"></b>');
const toggle=()=>document.body.classList.toggle('light');
try{if(localStorage.light==='true')toggle()}catch{}
$('#theme').onclick=()=>{toggle();try{localStorage.light=document.body.classList.contains('light')}catch{}};
$('#menu').onclick=()=>$('nav').classList.toggle('open');
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))$('nav').classList.remove('open')});
const link=(v,key='k',label=full(v)+(v==='evd_old'?' · ок. 1916':v==='evd_young'?' · 1932':v==='vl'?' · сын Александра':v==='vla'?' · брат Валентины':v==='ana'?' · имя уточняется':''))=>'<button class="link" data-'+key+'="'+v+'">'+label+'</button>',list=arr=>arr.map(k=>link(k)).join('');
$('#names').innerHTML=Object.keys(branches).map(b=>link(b,'b',b)).join('');
let events=ids.filter(k=>people[k][5]).map(k=>[people[k][5],k,full(k)+(people[k][2].includes('уточняется')?' · дата уточняется':'')]);
events.push([2015,'na','Свадьба Вячеслава и Анастасии']);
$('#dates').innerHTML=events.sort((a,b)=>a[0]-b[0]).map(([y,k,l])=>'<button class="date" data-k="'+k+'"><span class="year">'+y+'</span><span>'+l+'</span></button>').join('');
const modal=$('#panel'),content=$('#content');let stack=[];
function openPage(kind,k='',push=true){
if(push)stack.push([kind,k]);$('#back').style.visibility=stack.length>1?'visible':'hidden';
let title=t=>'<h2 id="heading">'+t+'</h2>';
if(kind==='search'){
content.innerHTML=title('Поиск по семье')+'<input id="query" type="search" placeholder="Имя или фамилия" aria-label="Имя или фамилия"><div id="results"></div>';
const norm=s=>s.toLowerCase().replaceAll('ё','е');
$('#query').oninput=e=>{let terms=norm(e.target.value).trim().split(/\s+/);stack.at(-1)[1]=e.target.value;$('#results').innerHTML=list(ids.filter(id=>terms.every(t=>norm(full(id)+' '+(id==='mik'?'Никита':id==='mha'?'Михаил':id==='ivn'?'Микитин':id==='lid'?'Лунёва':id==='val'?'Ракова':id==='aga'?'Дудина':id==='va'?'Ясаулова':id==='as'?'Долотова':id==='na'?'Емельянова':'')).includes(t))))||'<p>Совпадений нет</p>'};$('#query').value=k;$('#query').dispatchEvent(new Event('input'));
}else if(kind==='b'){content.innerHTML=title(k)+list(branches[k])+(k==='Раковы'?'<p>Версия о предках в Зауралье приведена отдельно под списком ветвей.</p>':'')}
else{
let [n,s,d,bio,parents]=people[k],children=ids.filter(id=>people[id][4].includes(k)),siblings=kin.find(g=>g.includes(k))?.filter(a=>a!==k)||[];
let block=(label,arr)=>arr.length?'<small>'+label+'</small>'+list(arr):'';
content.innerHTML=title(n+(s?'<br><i>'+s+'</i>':''))+(d?'<i>'+d+'</i>':'')+'<p>'+bio+'</p>'+(k==='ter'?chapter:'')+sourceNote(k)+(k==='av'?'<a href="https://gb3.mznso.ru/services/" target="_blank" rel="noreferrer">Городская больница № 3</a>':'')+block('Родители',parents)+(parents.length===2?'':'<p class="unknown">'+(!parents.length?'Сведения о родителях пока не найдены.':knownMothers.has(parents[0])?'Сведения об отце пока не найдены.':'Сведения о матери пока не найдены.')+'</p>')+block('Братья и сёстры',siblings)+block('Супруги',({...partners,mih:['lid'],lid:['mih'],ter:['aga'],aga:['ter'],sl:['na'],na:['sl'],dm:['as'],as:['dm'],va:['vs'],vs:['va']})[k]||[])+block('Дети',children)+block('Троюродные братья и сёстры',({ks:['sl','bro'],sl:['ks'],bro:['ks']})[k]||[]);
}
if(!modal.open)modal.showModal();modal.scrollTop=0;if(kind==='search')$('#query').focus();else $('#closeBtn').focus({preventScroll:true})
}
$('#find').onclick=()=>openPage('search');$('#closeBtn').onclick=()=>modal.close();modal.onclose=()=>stack=[];
$('#back').onclick=()=>{stack.pop();openPage(...stack.at(-1),false)};
document.addEventListener('click',e=>{let a=e.target.closest('[data-k],[data-b]');if(a)openPage(a.dataset.k?'k':'b',a.dataset.k||a.dataset.b);if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
const board=$('#map'),svg=$('#threads');
const levels=[
 [['art'],['ali'],['mil']],
 [['sl'],['na']],
 [['vik'],['ta'],['av']],
 [['mih','lid'],['ad','fi'],['va','vs']],
 [['ter'],['aga'],['dm','as']],
 [['tar','tp'],['dud'],['dan']],
 [['mha','matr']],
 [['and','luk']],
 [['sem','pra']],
 [['ig','sp']],
 [['gor','dar'],['mtv','maxim','abram']],
 [['ivn'],['stn']],
 [['mik']]
];
const node=k=>{let [n,s,d]=people[k];return '<button class="relative" id="p'+k+'" data-k="'+k+'" aria-label="'+full(k)+'"><strong>'+(['ivn','stn','gor','dar','mtv'].includes(k)?n:n.split(' ')[0])+'</strong>'+(s?'<em>'+s+'</em>':'')+(d?'<span>'+d.replace(' · ','<br>')+'</span>':'')+'<span class="read"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20"/></svg>'+(stories[k]?'История':'О человеке')+'</span></button>'};
const captions={
sl:'Родители детей',na:'Родители детей',vik:'Отец Вячеслава',ta:'Мать Анастасии',av:'Отец Анастасии',
mih:'Родители Виктора',ad:'Родители Татьяны',va:'Родители Александра',
ter:'Отец Михаила',aga:'Мать Михаила',dm:'Родители Александры',
tar:'Родители Терентия',dud:'Отец Агафьи',dan:'Мать Анастасии Сергеевны',
mha:'Родители Тарасия',and:'Родители Михаила Андреевича',sem:'Родители Андрея',ig:'Родители Семёна',
gor:'Родители Ивана Гордеевича',mtv:'Сыновья Степана',ivn:'Отец Гордея',stn:'Отец Матвея, Максима и Абрама',mik:'Предполагаемый отец Ивана и Степана'
};
const knownMothers=new Set([...researchMotherIds,'dan','ta','ad','va','aga','lid','as','tp','matr','luk','pra','sp','dar','na']);
const groupFor={},paths=[];
levels.forEach(level=>level.forEach(group=>group.forEach(k=>groupFor[k]=group[0])));
const sideOf=k=>['art','ali','mil'].includes(k)?'all':['na','ta','av','ad','va','dm','dan'].includes(groupFor[k])?'e':'r';
for(const from of Object.keys(groupFor)){
 const targets=[...new Set(people[from][4].map(p=>groupFor[p]))];
 for(const to of targets){
 if(!to)throw Error('Missing parent group for '+from);
 if(sideOf(from)==='all'&&to==='na')continue;
 paths.push([from,to,sideOf(from)]);
 }
}
function statusFor(k){
 const par=people[k][4];
 if(!par.length)return '<span class="stop">Родители неизвестны</span>';
 const mom=knownMothers.has(par[0]);
 const label=par.length===2?'Оба родителя':par[0]==='mik'?'Предполагаемый отец':mom?'Мать':'Отец';
 return '<button class="trace" data-trace="'+k+'" aria-label="Показать родителей · '+full(k)+'">'+label+'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2v7M4 17v-5q0-3 3-3h6q3 0 3 3v5"/></svg></button>'+(par.length===1?'<span class="missing">'+(mom?'Отец неизвестен':'Мать неизвестна')+'</span>':'');
}
function card(k){return '<div class="member" id="m'+k+'">'+node(k)+statusFor(k)+'</div>'}
function unit(pair){
 const k=pair[0];
 return '<div class="house" id="g'+k+'" data-side="'+sideOf(k)+'">'+(captions[k]?'<div class="whose">'+captions[k]+'</div>':'')+'<div class="members">'+pair.map(card).join('')+'</div></div>'
}
$('#rows').innerHTML=levels.map((level,i)=>'<div class="tier t'+i+'">'+level.map(unit).join('')+'</div>').join('');
function trace(k){
 const selected=people[k][4];
 if(!selected.length)return;
 focusLine('all');
 board.querySelectorAll('.traced').forEach(n=>n.classList.remove('traced'));
 $('#m'+k).classList.add('traced');
 selected.forEach(id=>$('#m'+id).classList.add('traced'));
 wires.forEach(w=>w.p.parentNode.classList.toggle('traced',w.from===k));
 const target=$('#g'+groupFor[selected[0]]);
 target.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});
}
board.addEventListener('click',event=>{const btn=event.target.closest('[data-trace]');if(btn)trace(btn.dataset.trace)});
$('.t1').after($('.lines'));
$('.jump').onclick=()=>focusLine('r');
let wires=[],active='all';
const controls=[...document.querySelectorAll('[data-line]')];
function focusLine(key){
 board.querySelectorAll('.traced').forEach(el=>el.classList.remove('traced'));active=key;board.dataset.focus=key;
 controls.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.line===key)));
}
controls.forEach(b=>b.onclick=()=>{
 const next=b.dataset.line===active?'all':b.dataset.line;
 focusLine(next);
 if(next!=='all'&&$('.t2').getBoundingClientRect().top>innerHeight*.55)
 $('.t2').scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});
});
let finger;
board.addEventListener('touchstart',e=>{finger=e.touches.length===1?e.touches[0]:null},{passive:true});
board.addEventListener('touchcancel',()=>finger=null);
board.addEventListener('touchend',e=>{
 if(!finger)return;
 const t=e.changedTouches[0],x=t.clientX-finger.clientX,y=t.clientY-finger.clientY;finger=null;
 if(Math.abs(x)>46&&Math.abs(x)>Math.abs(y)*1.6)focusLine(x<0?'e':'r');
},{passive:true});
function draw(){
 const r=board.getBoundingClientRect();
 const box=id=>{let b=$(id).getBoundingClientRect();return {x:b.left+b.width/2-r.left,y:b.bottom-r.top,t:b.top-r.top,w:b.width}};
 svg.replaceChildren();wires=[];
 const el=(name,attrs)=>{let o=document.createElementNS(svg.namespaceURI,name);for(let k in attrs)o.setAttribute(k,attrs[k]);return o};
 paths.forEach(([from,to,side])=>{
 let a=box('#m'+from),b=box('#g'+to);
 let x=a.x,z=b.x,y=a.y,t=b.t,m=(y+t)/2;
 if(['mtv','maxim'].includes(from)){
 x=a.x+a.w/2;y=(a.t+a.y)/2;
 }
 let d='M'+x+' '+y+' C'+x+' '+(m+8)+' '+z+' '+(m-8)+' '+z+' '+t;
 if(['mtv','maxim'].includes(from)){
 const end=box('#mabram').y+18,edge=x+7;
 d='M'+x+' '+y+' Q'+edge+' '+y+' '+edge+' '+(y+10)+' V'+end+' Q'+edge+' '+(end+15)+' '+(edge-14)+' '+(end+15)+' H'+(z+15)+' Q'+z+' '+(end+15)+' '+z+' '+t;
 }
 if(side==='all'){
 z=r.width/2;d='M'+x+' '+y+' C'+x+' '+(m-5)+' '+z+' '+(m-22)+' '+z+' '+m;
 if(from==='ali')for(let k of ['sl','na']){let u=box('#g'+k).x;d+=' M'+z+' '+m+' C'+z+' '+(m+22)+' '+u+' '+(m+5)+' '+u+' '+t}
 }
 let g=el('g',{'data-side':side,...(to==='mik'?{'data-hypothesis':'true'}:{})}),bg=el('path',{d,opacity:.23}),p=el('path',{d,class:'lit'}),hit=el('path',{d,stroke:'transparent','stroke-width':24,class:'hit'});
 const star=el('circle',{r:3.3,fill:'currentColor',stroke:'none',class:'comet',opacity:0});
 g.append(bg,p,star,hit);svg.append(g);
 hit.onclick=()=>trace(from);
 let len=p.getTotalLength();p.style.strokeDasharray=len;wires.push({p,y,t,len,star,from});
 });
 render()
}
function render(){
 let h=reduced.matches?Infinity:innerHeight*.79-board.getBoundingClientRect().top;
 for(let {p,y,t,len,star} of wires){
 let u=Math.max(0,Math.min(1,(h-y)/(t-y)));
 p.style.strokeDashoffset=len*(1-u);
 star.style.opacity=u>0&&u<1?1:0;
 if(u>0&&u<1){const pt=p.getPointAtLength(len*u);star.setAttribute('cx',pt.x);star.setAttribute('cy',pt.y)}
 }
}
new ResizeObserver(draw).observe(board);document.fonts.ready.then(draw);window.addEventListener('scroll',render,{passive:true});window.addEventListener('resize',draw);draw();

;(()=>{
const panel=document.createElement('section');
panel.id='atlas';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Карта рода');panel.setAttribute('aria-modal','true');
panel.innerHTML='<div class="atlasBar"><b>Карта рода</b><button id="fitAll">Всё древо</button><button id="leaveMap" aria-label="Закрыть карту">×</button></div><div id="view"><div id="world"><svg id="edges" aria-hidden="true"></svg></div></div><div class="atlasFoot"><div>Масштаб пальцами или колесом<br>Нажмите на имя для истории</div><div class="zoomPanel"><button id="less" aria-label="Отдалить">−</button><output id="percent"></output><button id="more" aria-label="Приблизить">+</button></div></div>';
document.body.append(panel);
const view=$('#view'),world=$('#world'),edges=$('#edges');
const rows=[
 {art:4,ali:5,mil:6},
 {ks:0,bro:2.6,sl:4,na:6,so:7.25,an:8.5,vl:9.75},
 {vt:0,yul:1.55,vik:2.8,ta:5.25,av:8.4},
 {val:0,mih:1.2,lid:2.4,tam:3.6,eli:4.8,ad:6,fi:7.2,vs:8.4,va:9.6,ant:10.7,vla:11.8,ana:12.9},
 {ter:1.1,aga:2.4,dm:4.6,as:6},
 {tar:.4,tp:1.7,dud:3.05,dan:6},
 {mha:1.2,matr:2.55},{and:1.9,luk:3.25},{sem:2.6,pra:3.95},{ig:3.3,sp:4.65},
 {gor:4,dar:5.35,mtv:6.8,maxim:8.15,abram:9.5},
 {ivn:4,stn:8.15},{mik:6}
];
for(const [i,r] of Object.entries(researchAtlasRows))Object.assign(rows[+i],r);
const offset=3.0;for(const row of rows)for(const k of Object.keys(row))row[k]+=offset;
const pos={},W=(Math.max(...rows.flatMap(r=>Object.values(r)))+1.15)*167,H=12*148+108;
Object.assign(world.style,{width:W+'px',height:H+'px'});
function place(k,col,i){
 if(!people[k])return;
 const [n,s,date]=people[k],x=88+col*167,y=54+i*148;
 pos[k]={x,y};
 const btn=document.createElement('button');btn.className='pin';btn.dataset.k=k;btn.setAttribute('aria-label',full(k));
 btn.style.left=x+'px';btn.style.top=y+'px';
 const extra={evd_old:'ок. 1916 · мать неизвестна',evd_young:'1932',vl:'сын Александра',vla:'брат Валентины',ana:'имя уточняется'};
 btn.innerHTML='<strong>'+n.split(' ')[0]+'</strong>'+(s?'<em>'+s+'</em>':'')+'<span>'+(extra[k]||date.replace(/\d{2}\.\d{2}\./g,'').replace(/ · .*/,' ?'))+'</span>';
 world.append(btn)
}
rows.forEach((row,i)=>Object.entries(row).forEach(([k,col])=>place(k,col,i)));
let lines='';
function path(d,extra=''){lines+='<path d="'+d+'" '+extra+'/>'}
for(const [k,a] of Object.entries(pos)){
 for(const parent of people[k][4]){
 const b=pos[parent];if(!b)continue;
 const y=a.y+46,t=b.y-46;
 path('M'+a.x+' '+y+' C'+a.x+' '+(y+32)+' '+b.x+' '+(t-32)+' '+b.x+' '+t,'data-child="'+k+'" data-parent="'+parent+'"'+(parent==='mik'?' stroke-dasharray="7 6" data-hypothesis="true"':''));
 }
}
for(const k of ['va','ant','vla','ana']){
 const p=pos[k];path('M'+p.x+' '+(p.y+46)+'v28','stroke-dasharray="5 5"')
}
path('M'+pos.va.x+' '+(pos.va.y+74)+'H'+pos.ana.x,'stroke-dasharray="5 5"');
edges.innerHTML=lines+'<text x="'+((pos.va.x+pos.ana.x)/2)+'" y="'+(pos.va.y+100)+'" fill="currentColor" stroke="none" text-anchor="middle" font-size="17">Братья и сёстры</text>';
let x=0,y=0,z=1,min=0.1,prev,origin,drag,blocked=false,lastFocus=null;
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
function paint(){
 const w=view.clientWidth,h=view.clientHeight;
 x=clamp(x,Math.min(w/2,w/2-W*z),w/2);y=clamp(y,h/2-H*z,h/2);
 world.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+z+')';
 world.classList.toggle('overview',z<.38);$('#percent').textContent=Math.round(z*100)+'%';
 $('#less').disabled=z<=min+.0001;$('#more').disabled=z>=3;
}
function focusAtlas(k){
 world.classList.toggle('has-focus',!!k);
 const relatives=new Set(k?[k,...people[k][4],...ids.filter(id=>people[id][4].includes(k))]:[]);
 for(const pin of world.querySelectorAll('.pin'))pin.classList.toggle('related',relatives.has(pin.dataset.k));
 for(const edge of edges.querySelectorAll('path'))edge.classList.toggle('related',!!k&&(edge.dataset.child===k||edge.dataset.parent===k));
}
function fit(){
 focusAtlas(null);
 min=Math.min((view.clientWidth-16)/W,(view.clientHeight-16)/H,1);
 z=min;x=(view.clientWidth-W*z)/2;y=(view.clientHeight-H*z)/2;paint()
}
function adjust(scale,cx=view.clientWidth/2,cy=view.clientHeight/2,dx=0,dy=0){
 const next=clamp(scale,min,3);x=cx-(cx-x)*next/z+dx;y=cy-(cy-y)*next/z+dy;z=next;paint()
}
function enter(){
 if(!panel.hidden)return;
 lastFocus=document.activeElement;panel.hidden=false;document.body.classList.add('mapping');
 document.querySelectorAll('body>header,body>main,body>footer').forEach(el=>el.inert=true);
 fit();$('#leaveMap').focus({preventScroll:true});
}
function exit(){
 if(location.hash==='#atlas')history.replaceState(null,'','#tree');panel.hidden=true;document.body.classList.remove('mapping');prev=drag=null;
 document.querySelectorAll('body>header,body>main,body>footer').forEach(el=>el.inert=false);
 lastFocus?.focus({preventScroll:true})
}
document.querySelectorAll('.openMap').forEach(b=>b.onclick=()=>enter());
$('#fitAll').onclick=fit;$('#leaveMap').onclick=exit;
$('#more').onclick=()=>adjust(z*1.6);$('#less').onclick=()=>adjust(z/1.6);
function gesture(touches){
 let a=touches[0],b=touches[1]||a,r=view.getBoundingClientRect();
 return {x:(a.clientX+b.clientX)/2-r.left,y:(a.clientY+b.clientY)/2-r.top,d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),n:touches.length}
}
function move(t){
 if(prev&&prev.n===t.n){
 if(t.n>=2||Math.hypot(t.x-origin.x,t.y-origin.y)>5)blocked=true;
 if(blocked)adjust(t.d&&prev.d?z*t.d/prev.d:z,prev.x,prev.y,t.x-prev.x,t.y-prev.y)
 }
 prev=t
}
function start(e){
 if(!modal.open&&panel.hidden&&e.touches.length===2){
 e.preventDefault();finger=null;
 const a=e.touches[0],b=e.touches[1],cx=(a.clientX+b.clientX)/2,cy=(a.clientY+b.clientY)/2;
 let nearest,dist=Infinity;
 for(const btn of board.querySelectorAll('.relative')){
 const r=btn.getBoundingClientRect(),d=Math.hypot(r.left+r.width/2-cx,r.top+r.height/2-cy);
 if(d<dist){dist=d;nearest=btn.dataset.k}
 }
 enter();const p=gesture(e.touches);z=Math.max(1,min);x=p.x-pos[nearest].x*z;y=p.y-pos[nearest].y*z;paint()
 }
 if(panel.hidden||modal.open)return;
 origin=prev=gesture(e.touches);blocked=e.touches.length>1;
}
function handle(e){
 if(panel.hidden||modal.open)return;
 if(e.cancelable)e.preventDefault();
 move(gesture(e.touches))
}
function end(e){
 if(panel.hidden)return;
 origin=prev=e.touches.length?gesture(e.touches):null
}
for(const region of [board,view]){
 for(const [type,fn] of Object.entries({touchstart:start,touchmove:handle,touchend:end,touchcancel:end}))
 region.addEventListener(type,fn,{passive:false});
 region.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false})
}
view.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'||e.button!==0)return;
 blocked=false;drag=e.pointerId;origin=prev=gesture([e])
});
view.addEventListener('pointermove',e=>{
 if(e.pointerId!==drag)return;
 move(gesture([e]));if(blocked)view.setPointerCapture(e.pointerId)
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(type,e=>{if(e.pointerId===drag)drag=prev=null});
view.addEventListener('click',e=>{
 if(blocked&&e.detail){e.stopPropagation();e.preventDefault();return}
 const btn=e.target.closest('.pin');
 if(btn)focusAtlas(btn.dataset.k);
 if(btn&&z<.64){
 e.stopPropagation();const k=btn.dataset.k;z=.94;x=view.clientWidth/2-pos[k].x*z;y=view.clientHeight/2-pos[k].y*z;paint()
 }
},true);
view.addEventListener('wheel',e=>{
 e.preventDefault();const p=gesture([e]);adjust(z*Math.exp(-e.deltaY*(e.deltaMode ? .04 : .0025)),p.x,p.y)
},{passive:false});
window.addEventListener('resize',()=>{if(!panel.hidden){const full=z<=min+.0001;min=Math.min((view.clientWidth-16)/W,(view.clientHeight-16)/H,1);if(full)fit();else adjust(z)}});
document.addEventListener('keydown',e=>{
 if(panel.hidden||modal.open)return;
 if(e.key==='Escape')exit();
 if(e.key==='+'||e.key==='=')adjust(z*1.6);
 if(e.key==='-')adjust(z/1.6);
 if(e.key==='0')fit();
});
if(location.hash==='#atlas')enter();window.addEventListener('hashchange',()=>{if(location.hash==='#atlas')enter()});
view.addEventListener('focusin',e=>{if(e.target.matches('.pin:focus-visible')){focusAtlas(e.target.dataset.k);const p=pos[e.target.dataset.k];z=Math.max(.86,z);x=view.clientWidth/2-p.x*z;y=view.clientHeight/2-p.y*z;paint()}})
})();

const frames=[
 ['terenty','Портрет прадеда из рассказа Ксении', '00:25'],
 ['studio','Фотография в полный рост', '00:27'],
 ['name','Фамилия, имя, отчество и возраст', '00:31'],
 ['verdict','Фрагмент приговора', '00:32'],
 ['manuscript','Рукописные страницы', '00:19'],
 ['register','Ревизская сказка. Мужской пол', '00:21'],
 ['revision','Ревизская сказка. Разворот', '00:23']
];
const plate=i=>'<button class="plate" data-photo="'+i+'" aria-label="Увеличить — '+frames[i][1]+'"><img alt="'+frames[i][1]+'" src="'+frames[i][0]+'.webp"><span>⤢</span></button>';
const chapter=`<article class="chapter"><div class="duo">${plate(0)}${plate(1)}</div>
<aside>Два снимка из рассказа семьи. Нажмите на любой кадр, чтобы рассмотреть его.</aside>
<h3>Что помнила Валентина</h3>
<p>По датам семейной схемы, когда Терентий умер, его дочери Валентине ещё не исполнилось двух лет. Спустя много лет её внучка Ксения стала собирать историю семьи. По её словам, бабушка почти ничего не помнила об отце.</p>
<h3>Строка в деле</h3>${plate(2)}
<p>«Ракова Терентия Тарасовича… 24 л.» — так начинается один из фрагментов, которые показала Ксения.</p>
${plate(3)}
<p>В архивном кадре читаются ФИО, возраст 24 года и формулировка смертной меры. Это документальное свидетельство формулировки, а не исполнения наказания.</p>
<p>По рассказу Ксении, смертный приговор позднее заменили заключением в концлагере. Решения о замене наказания в этих кадрах нет. Когда и где Терентий отбывал наказание, пока неизвестно.</p>
<h3>В поисках предков</h3>
<p>На кадрах 00:21 и 00:23 виден двор № 3: Андрей Семёнов Раков назван братом Захара, среди сыновей Андрея виден Михайло. Это поддерживает сопоставление с семейной схемой. Мать Захара в кадре не указана. Архивный шифр не читается.</p>
<div class="trio">${plate(4)}${plate(5)}${plate(6)}</div>
<aside>Источник — видеорассказ семьи, 00:19–00:37. На кадрах сохранились титры ролика. Дата приговора и архивный шифр требуют уточнения.</aside></article>`;
const viewer=$('#viewer');let current=0;
function showFrame(i){
 current=(i+frames.length)%frames.length;
 const [src,caption,time]=frames[current],img=viewer.querySelector('img');
 img.src=src+'.webp';img.alt=caption;
 viewer.querySelector('p').textContent=caption+' · '+time;
 viewer.querySelector('span').textContent=(current+1)+' / '+frames.length;
 if(!viewer.open)viewer.showModal();
}
content.addEventListener('click',e=>{let b=e.target.closest('[data-photo]');if(b)showFrame(+b.dataset.photo)});
$('#prevPhoto').onclick=()=>showFrame(current-1);
$('#nextPhoto').onclick=()=>showFrame(current+1);
viewer.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.stopPropagation();showFrame(current+(e.key==='ArrowRight'?1:-1))}};

// Research dossier, separate from the original ancestral layout.
const evidenceLinks=keys=>keys.map(k=>{const s=researchSources[k];return `<a class="research-source" href="${s.url}" target="_blank" rel="noreferrer"><span>${s.type}</span>${s.label}</a>`}).join('');
$('#research-count').textContent=addedResearch.length+' новых карточек · '+ids.length+' человек в копии';
$('#research-people').innerHTML=addedResearch.map(k=>`<button class="research-person" data-k="${k}"><strong>${full(k)}</strong><span>${people[k][2]||'Даты уточняются'}</span><small>${archivalPrimaryIds.has(k)?'Архивный снимок':k.startsWith('tre_')?'Семейная схема':'Семейная родословная'}</small></button>`).join('');
$('#research-leads').innerHTML=researchHypotheses.map(([t,d,ks])=>`<article class="research-card"><small>Требует сверки</small><h3>${t}</h3><p>${d}</p>${evidenceLinks(ks)}</article>`).join('');
$('#research-sources').innerHTML=Object.values(researchSources).map(s=>`<article class="research-card"><small>${s.type}</small><h3><a href="${s.url}" target="_blank" rel="noreferrer">${s.label}</a></h3><p>${s.detail}</p></article>`).join('');
