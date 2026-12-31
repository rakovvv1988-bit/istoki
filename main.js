const $=s=>document.querySelector(s), ids=Object.keys(people), full=k=>people[k].slice(0,2).join(' ').trim(), reduced=matchMedia('(prefers-reduced-motion: reduce)');
$('#stat').textContent='13 поколений   ·   '+ids.length+' человек   ·   '+Object.keys(branches).length+' фамилий';
for(let n=0;n<65;n++) $('#dust').insertAdjacentHTML('beforeend','<b style="left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;width:2px;height:2px;animation-delay:-'+Math.random()*10+'s"></b>');
const toggle=()=>document.body.classList.toggle('light');
try{if(localStorage.light==='true')toggle()}catch{}
$('#theme').onclick=()=>{toggle();try{localStorage.light=document.body.classList.contains('light')}catch{}};
$('#menu').onclick=()=>$('nav').classList.toggle('open');
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))$('nav').classList.remove('open')});
const link=(v,key='k',label=full(v)+(v==='vl'?' · сын Александра':v==='vla'?' · брат Валентины':v==='ana'?' · имя уточняется':''))=>'<button class="link" data-'+key+'="'+v+'">'+label+'</button>',list=arr=>arr.map(k=>link(k)).join('');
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
content.innerHTML=title(n+(s?'<br><i>'+s+'</i>':''))+(d?'<i>'+d+'</i>':'')+'<p>'+bio+'</p>'+sourceNote(k)+(k==='av'?'<a href="https://gb3.mznso.ru/services/" target="_blank" rel="noreferrer">Городская больница № 3</a>':'')+block('Родители',parents)+block('Братья и сёстры',siblings)+block('Супруги',({...partners,mih:['lid'],lid:['mih'],ter:['aga'],aga:['ter'],sl:['na'],na:['sl'],dm:['as'],as:['dm'],va:['vs'],vs:['va']})[k]||[])+block('Дети',children);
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
 [['ter','aga'],['dm','as']],
 [['tar','tp'],['dud'],['dan']],
 [['mha','matr']],
 [['and','luk']],
 [['sem','pra']],
 [['ig','sp']],
 [['gor','dar'],['mtv','maxim','abram']],
 [['ivn'],['stn']],
 [['mik']]
];
const paths=[
 ['art','sl','all'],['ali','sl','all'],['mil','sl','all'],
 ['sl','vik','r'],['na','ta','e'],['na','av','e'],
 ['vik','mih','r'],['ta','ad','e'],['av','va','e'],
 ['mih','ter','r'],['ad','dm','e'],['as','dan','e'],
 ['ter','tar','r'],['aga','dud','r'],['tar','mha','r'],['mha','and','r'],['and','sem','r'],['sem','ig','r'],['ig','gor','r'],['gor','ivn','r'],['abram','stn','r'],['ivn','mik','r'],['stn','mik','r']
];
const node=k=>{let [n,s,d]=people[k];return '<button class="relative" id="p'+k+'" data-k="'+k+'" aria-label="'+full(k)+'"><strong>'+(['ivn','stn','gor','dar','mtv'].includes(k)?n:n.split(' ')[0])+'</strong>'+(s?'<em>'+s+'</em>':'')+(d?'<span>'+d.replace(' · ','<br>')+'</span>':'')+'<span class="read"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20"/></svg>'+(stories[k]?'История':'О человеке')+'</span></button>'};
$('#rows').innerHTML=levels.map((level,i)=>'<div class="tier t'+i+(i>5?' heritage':'')+'">'+level.map((pair,j)=>'<div id="g'+pair[0]+'" data-side="'+(!i?'all':i>5?'r':i===5?(j===2?'e':'r'):j?'e':'r')+'" class="unit">'+pair.map(node).join('')+'</div>').join('')+'</div>').join('');
$('.t1').after($('.lines'));
$('.jump').onclick=()=>focusLine('r');
let wires=[],active='all';
const controls=[...document.querySelectorAll('[data-line]')];
function focusLine(key){
 active=key;board.dataset.focus=key;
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
 let a=box('#p'+from),b=box('#g'+to);
 if(['mih','ad','as','ter','aga','tar','gor','abram'].includes(from)){
 let g=box(from==='as'?'#gdm':from==='aga'?'#gter':from==='abram'?'#gmtv':'#g'+from);
 a.y=g.y;if(g.w<1.6*a.w)a.x=g.x;
 }
 let x=a.x,z=b.x,y=a.y,t=b.t,m=(y+t)/2;
 if((from==='ter'||from==='aga')&&box('#gter').w<1.6*a.w)x+=a.w*(from==='ter'?-.22:.22);let d='M'+x+' '+y+' C'+x+' '+(m+8)+' '+z+' '+(m-8)+' '+z+' '+t;
 if(side==='all'){
 z=r.width/2;d='M'+x+' '+y+' C'+x+' '+(m-5)+' '+z+' '+(m-22)+' '+z+' '+m;
 if(from==='ali')for(let k of ['sl','na']){let u=box('#g'+k).x;d+=' M'+z+' '+m+' C'+z+' '+(m+22)+' '+u+' '+(m+5)+' '+u+' '+t}
 }
 let g=el('g',{'data-side':side}),bg=el('path',{d,opacity:.23}),p=el('path',{d,class:'lit'}),hit=el('path',{d,stroke:'transparent','stroke-width':24,class:'hit'});
 const star=el('circle',{r:3.3,fill:'currentColor',stroke:'none',class:'comet',opacity:0});
 g.append(bg,p,star,hit);svg.append(g);
 if(side!=='all')hit.onclick=()=>{focusLine(side);$('#g'+to).scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'})};
 let len=p.getTotalLength();p.style.strokeDasharray=len;wires.push({p,y,t,len,star});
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
