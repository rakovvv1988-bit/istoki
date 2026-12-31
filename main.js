const $=s=>document.querySelector(s), ids=Object.keys(people), full=k=>people[k].slice(0,2).join(' ').trim(), reduced=matchMedia('(prefers-reduced-motion: reduce)');
$('#stat').textContent='6 поколений   ·   '+ids.length+' человек   ·   '+Object.keys(branches).length+' фамилий';
for(let n=0;n<65;n++) $('#dust').insertAdjacentHTML('beforeend','<b style="left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;width:2px;height:2px;animation-delay:-'+Math.random()*10+'s"></b>');
const toggle=()=>document.body.classList.toggle('light');
try{if(localStorage.light==='true')toggle()}catch{}
$('#theme').onclick=()=>{toggle();try{localStorage.light=document.body.classList.contains('light')}catch{}};
$('#menu').onclick=()=>$('nav').classList.toggle('open');
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))$('nav').classList.remove('open')});
let groups=paternal;function populate(){ $('#rows').innerHTML=groups.map(g=>'<div class="row">'+g.map(k=>{
let [name,s,d]=people[k];return '<button class="person" data-k="'+k+'" id="p'+k+'" aria-label="'+full(k)+'">'+name.split(' ')[0]+'<em>'+s+'</em>'+(d?'<span>'+d.replace(' · ','<br>')+'</span>':'')+'</button>'}).join('')+'</div>').join('');
}
populate();
document.querySelectorAll('[data-line]').forEach(btn=>btn.onclick=()=>{
groups=btn.dataset.line==='r'?paternal:maternal;
document.querySelectorAll('[data-line]').forEach(el=>el.setAttribute('aria-pressed',el===btn));
$('#rows').className=groups===paternal?'paternal':'';
populate();draw()
});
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
$('#query').oninput=e=>{let terms=norm(e.target.value).trim().split(/\s+/);stack.at(-1)[1]=e.target.value;$('#results').innerHTML=list(ids.filter(id=>terms.every(t=>norm(full(id)+' '+(id==='lid'?'Лунёва':id==='val'?'Ракова':id==='aga'?'Дудина':id==='va'?'Ясаулова':id==='as'?'Долотова':id==='na'?'Емельянова':'')).includes(t))))||'<p>Совпадений нет</p>'};$('#query').value=k;$('#query').dispatchEvent(new Event('input'));
}else if(kind==='b'){content.innerHTML=title(k)+list(branches[k])+(k==='Раковы'?'<p>Версия о предках в Зауралье приведена отдельно под списком ветвей.</p>':'')}
else{
let [n,s,d,bio,parents]=people[k],children=ids.filter(id=>people[id][4].includes(k)),siblings=kin.find(g=>g.includes(k))?.filter(a=>a!==k)||[];
let block=(label,arr)=>arr.length?'<small>'+label+'</small>'+list(arr):'';
content.innerHTML=title(n+(s?'<br><i>'+s+'</i>':''))+(d?'<i>'+d+'</i>':'')+'<p>'+bio+'</p>'+(k==='av'?'<a href="https://gb3.mznso.ru/services/" target="_blank" rel="noreferrer">Городская больница № 3</a>':'')+block('Родители',parents)+block('Братья и сёстры',siblings)+block('Супруги',({mih:['lid'],lid:['mih'],ter:['aga'],aga:['ter'],sl:['na'],na:['sl'],dm:['as'],as:['dm'],va:['vs'],vs:['va']})[k]||[])+block('Дети',children);
}
if(!modal.open)modal.showModal();modal.scrollTop=0;if(kind==='search')$('#query').focus();else $('#closeBtn').focus({preventScroll:true})
}
$('#find').onclick=()=>openPage('search');$('#closeBtn').onclick=()=>modal.close();modal.onclose=()=>stack=[];
$('#back').onclick=()=>{stack.pop();openPage(...stack.at(-1),false)};
document.addEventListener('click',e=>{let a=e.target.closest('[data-k],[data-b]');if(a)openPage(a.dataset.k?'k':'b',a.dataset.k||a.dataset.b);if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
const board=$('#map'),svg=$('#threads');let wires=[];
function draw(){
let r=board.getBoundingClientRect(),mid=r.width/2;wires=[];svg.innerHTML='';
let pos=k=>{let b=$('#p'+k).getBoundingClientRect();return {x:b.left-r.left+b.width/2,t:b.top-r.top,y:b.bottom-r.top,l:b.left-r.left,w:b.width,h:b.height}};
function add(d,a,b){
let p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',d);p.setAttribute('opacity','.19');svg.append(p);p=p.cloneNode();svg.append(p);p.setAttribute('opacity','1');p.setAttribute('class','lit');let len=p.getTotalLength();p.style.strokeDasharray=len;wires.push({p,a,b,len})}
for(let g of groups)for(let k of g)for(let j of people[k][4]){
if(!groups.flat().includes(j))continue;
let a=pos(k),b=pos(j),y=a.y,t=b.t,x=a.x,z=b.x,m=(t+y)/2,d='M'+x+' '+y;
if(innerWidth<=850&&['fi','vs'].includes(j)){
let sign=j==='fi'?1:-1,u=mid-sign*r.width*.018;d+=' C'+x+' '+(y+48)+' '+u+' '+(y+25)+' '+u+' '+(y+105)+' V'+(t-36)+' Q'+u+' '+(t-23)+' '+(u-sign*16)+' '+(t-23)+' H'+(z+sign*20)+' Q'+z+' '+(t-23)+' '+z+' '+t
}else if(innerWidth<=850&&k==='ad'){
let u=mid;d+=' C'+x+' '+(y+30)+' '+u+' '+y+' '+u+' '+(y+40)+' V'+(t-75)+' C'+u+' '+(t-35)+' '+z+' '+(t-55)+' '+z+' '+t
}else d+=' C'+x+' '+(m+20)+' '+z+' '+(m-20)+' '+z+' '+t;
add(d,y,t)
}render()}
function render(){
let level=reduced.matches?Infinity:innerHeight*.76-board.getBoundingClientRect().top;
for(let {p,a,b,len} of wires)p.style.strokeDashoffset=len*(1-Math.max(0,Math.min(1,(level-a)/(b-a))));
}
new ResizeObserver(draw).observe(board);document.fonts.ready.then(draw);window.addEventListener('scroll',render,{passive:true});window.addEventListener('resize',draw);draw()
