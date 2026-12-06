'use strict';
const $=id=>document.getElementById(id);
// Fisher-Yates: MIR Universal Library 2.0, 07_diagram_sequence/engine.js, unchanged.
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const ns='http://www.w3.org/2000/svg';
const make=(name,attrs={},parent)=>{const e=document.createElementNS(ns,name);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));if(parent)parent.append(e);return e};
const color=['#f00018','#239c43','#211cf2'];
let step=0, selected=null, assignments={}, checked=false, firstScore=null, order=[], animating=false, token=0, keys=null;
const diagram=$('diagram'), bank=$('bank'), status=$('status');
const terms=DATA.terms, anatomy=DATA.anatomy;
const current=()=>step===0?terms:anatomy;
function text(parent,x,y,lines,cls=''){const e=make('text',{x,y,class:cls},parent);lines.forEach((line,i)=>{let p=make('tspan',{x,dy:i?'1.13em':0},e);p.textContent=line});return e}
function renderBank(){bank.replaceChildren();order.forEach(id=>{let t=current().find(x=>x.id===id);let b=document.createElement('button');b.className='tile'+(selected===id?' chosen':'')+(Object.values(assignments).includes(id)?' placed':'');b.textContent=t.name;b.dataset.term=id;b.disabled=checked||animating;b.draggable=!b.disabled;b.setAttribute('aria-pressed',String(selected===id));b.onclick=()=>{selected=selected===id?null:id;renderBank();renderSlots()};b.ondragstart=e=>{e.dataTransfer.setData('text/plain',id);e.dataTransfer.effectAllowed='move';selected=id};bank.append(b)});}
function assign(slot,id){if(checked||animating||!current().some(t=>t.id===id))return;for(let k of Object.keys(assignments))if(assignments[k]===id)delete assignments[k];assignments[slot]=id;selected=null;renderBank();renderSlots();updateStatus();}
function labelBox(g,slot,i){let [x,y]=slot.box;let [tx,ty]=slot.tip;const w=step===0?260:302,h=50;const edge=Math.max(x,Math.min(tx,x+w)), ey=Math.max(y,Math.min(ty,y+h));const assigned=assignments[slot.slot];const t=current().find(v=>v.id===assigned);const expected=checked?keys[step][slot.slot]:null;const isRight=checked&&assigned===expected;const red=step===1;const group=make('g',{class:'slot '+(checked?(isRight?'right':'wrong'):(selected?'ready':'')),tabindex:checked?-1:0,role:'button','aria-label':'Метка '+(i+1)+(t?' — '+t.name:''),'data-slot':slot.slot},g);
  make('path',{d:`M${edge} ${ey} L${tx} ${ty}`,class:red?'line anatomyLine':'line'},group);
  make('circle',{cx:tx,cy:ty,r:red?5:6,class:red?'tip anatomyTip':'tip'},group);
  make('rect',{x,y,width:w,height:h,rx:10,class:red?'slotrect anatomyRect':'slotrect'},group);
  if(t){text(group,x+13,y+(t.lines.length===1?30:20),t.lines,'slottext');if(checked)text(group,x+w-20,y+29,[isRight?'✓':'×'],'verdict')}
  else text(group,x+w/2,y+31,[red?String.fromCharCode(1040+i):String(i+1)],'emptytext');
  group.onclick=()=>{if(selected)assign(slot.slot,selected);else if(!checked&&assigned){delete assignments[slot.slot];renderBank();renderSlots();updateStatus()}};
  group.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();group.onclick()}};
  group.ondragover=e=>{if(!checked)e.preventDefault()};group.ondrop=e=>{e.preventDefault();assign(slot.slot,e.dataTransfer.getData('text/plain'))};
}
const pairings={
 dorsal:{term:'sensaxon',relation:'=',lines:['Аксон чувствительного','нейрона (участок)']},
 gang:{term:'sensbody',relation:'=',lines:['Тело чувствительного нейрона']},
 nerve:{relation:'=',lines:['Чувствительные и','эфферентные волокна']},
 ventral:{relation:'=',lines:['Аксон вставочного','нейрона (участок)']},
 lateralhorn:{term:'interbody',relation:'=',lines:['Тело вставочного нейрона']},
 veggang:{term:'motorbody',relation:'=',lines:['Тело двигательного нейрона']},
 pre:{term:'interaxon',relation:'=',lines:['Аксон вставочного нейрона']},
 post:{term:'motoraxon',relation:'=',lines:['Аксон двигательного нейрона']}
};
function pairBox(g,s,i){
 const p=pairings[s.id], [x,y]=s.pairBox,[tx,ty]=s.tip,w=302,h=110;
 const ok=assignments[s.slot]===keys[1][s.slot];
 const group=make('g',{class:'pairbox '+(ok?'right':'wrong'),'data-pair':s.id},g);
 const edge=Math.max(x,Math.min(tx,x+w)), ey=Math.max(y,Math.min(ty,y+h));
 make('path',{d:`M${edge} ${ey} L${tx} ${ty}`,class:'line anatomyLine'},group);
 make('circle',{cx:tx,cy:ty,r:5,class:'tip anatomyTip'},group);
 make('rect',{x,y,width:w,height:h,rx:10,class:'pairrect'},group);
 text(group,x+12,y+20,s.lines,'pairAnatomy');
 text(group,x+w/2,y+63,[p.relation],'pairRelation');
 text(group,x+12,y+84,p.lines,'pairNeuron');
 text(group,x+w-19,y+23,[ok?'✓':'×'],'pairVerdict');
}
function renderSlots(){const g=$('slots');g.replaceChildren();const merged=step===1&&checked;current().forEach((s,i)=>merged?pairBox(g,s,i):labelBox(g,s,i));
 if(step===1){const black=$('blackmarkers');if(black)black.querySelectorAll('[data-term]').forEach(el=>{el.style.display=merged&&Object.values(pairings).some(p=>p.term===el.dataset.term)?'none':''});
 $('legend').hidden=false;Array.from($('legend').children).forEach((el,i)=>{el.hidden=merged&&Object.values(pairings).some(p=>p.term===terms[i].id)});$('focusName').textContent=merged?'Красным — анатомическая структура, чёрным — соответствующая часть дуги.':'Части дуги сохранены под чёрными номерами.';
 $('stage2note').textContent=merged?'Знак «=» показывает соответствие на схеме: где находится тело нейрона или проходит участок его отростка. × — ошибка при расстановке.':'Чёрные цифры — уже изученные части дуги. Красные выноски — новые анатомические названия.';
 }}
function drawBody(g,p,col,r=12){make('circle',{cx:p[0],cy:p[1],r,fill:'#fff4a6',stroke:col,'stroke-width':5},g);make('circle',{cx:p[0],cy:p[1],r:3.5,fill:col},g)}
function gland(g,x,y){const e=make('g',{transform:`translate(${x} ${y})`},g);make('ellipse',{cx:0,cy:0,rx:25,ry:29,fill:'#e6bdcf',stroke:'#a25279','stroke-width':2},e);for(const [a,b] of [[-10,-10],[10,-10],[-10,10],[10,10],[0,0]])make('circle',{cx:a,cy:b,r:7,fill:'#f7dce7',stroke:'#b96d90','stroke-width':1.5},e);}
function baseImage(href,id,opacity){const g=make('g',{id,opacity},diagram);make('image',{href,x:0,y:0,width:1280,height:720,transform:id==='neurons'?'translate(1350 35) scale(-0.859375 0.859375)':'translate(20 35) scale(0.859375)'},g);if(id==='neurons'){const q=make('g',{transform:'translate(250 35) scale(0.859375)'},g);make('rect',{x:512,y:518,width:58,height:150,fill:'white'},q);gland(q,542,591);make('path',{d:'M474 558 Q494 563 518 584',stroke:'#b1a05a','stroke-width':3,fill:'none'},q);}return g;}
function gangOutline(g){}
function blackMarkers(){const g=make('g',{id:'blackmarkers'},diagram);terms.forEach((t,i)=>{const p=t.final,b=t.tag;const wrap=make('g',{'data-term':t.id},g);make('path',{d:`M${p[0]} ${p[1]} L${b[0]} ${b[1]}`,stroke:'#354658','stroke-width':1.6,fill:'none'},wrap);const gg=make('g',{class:'blackmarker',tabindex:0,role:'button','aria-label':t.name},wrap);make('circle',{cx:b[0],cy:b[1],r:14,fill:'#344456',stroke:'white','stroke-width':2},gg);text(gg,b[0],b[1]+5,[String(i+1)],'number');const title=make('title',{},gg);title.textContent=t.name;gg.onclick=()=>{ $('focusName').textContent=(i+1)+'. '+t.name;};gg.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();gg.onclick()}}});}
function drawEndpoints(g){const r=DATA.terms[0].final;make('path',{d:`M${r[0]} ${r[1]} l18 -12 m-18 12 l22 1 m-22 -1 l12 16`,stroke:color[0],'stroke-width':4,fill:'none','stroke-linecap':'round'},g);const o=DATA.terms[8].final;gland(g,o[0],o[1]);}
function drawFinal(){diagram.replaceChildren();baseImage(ASSETS.cord,'cord',1);let g=make('g',{},diagram);gangOutline(g);DATA.paths.forEach((p,i)=>make('path',{d:p.to,stroke:color[p.color],fill:'none','stroke-width':8,'stroke-linecap':'round','stroke-linejoin':'round'},g));DATA.bodies.forEach((b,i)=>drawBody(g,b.to,color[i]));drawEndpoints(g);blackMarkers();make('g',{id:'slots'},diagram);renderSlots()}
function drawFirst(){diagram.replaceChildren();baseImage(ASSETS.neurons,'neurons',1);make('g',{id:'slots'},diagram);renderSlots()}
function updateStatus(){const n=Object.keys(assignments).length;status.textContent=`Расставлено: ${n} из ${current().length}`;$('check').disabled=checked||animating||n!==current().length;}
function updateHeader(){ document.querySelector('.sidebar').classList.remove('is-checked','has-errors');$('stepLabel').textContent=step===0?'1 / 4 · Рефлекторная дуга':'2 / 4 · Анатомическое расположение';$('instruction').textContent=step===0?'Подпишите части рефлекторной дуги.':'На том же пути отметьте анатомические структуры.';$('bankTitle').textContent=step===0?'Части рефлекторной дуги':'Анатомические названия';$('next').hidden=true;$('legend').hidden=step===0;$('focusName').hidden=step===0;$('stage2note').hidden=step===0;$('check').hidden=false;$('retry').hidden=true;$('review').hidden=true;$('review').replaceChildren();}
function start(){token++;step=0;selected=null;assignments={};checked=false;animating=false;firstScore=null;keys=null;order=shuffle(terms.map(t=>t.id));updateHeader();drawFirst();renderBank();updateStatus();}
async function check(){if(checked||animating||Object.keys(assignments).length!==current().length)return;$('check').disabled=true;try{keys=await GET_KEYS()}catch(e){status.textContent='Не удалось загрузить ключ. Попробуйте снова.';$('check').disabled=false;return;}checked=true;let count=current().filter(t=>assignments[t.slot]===keys[step][t.slot]).length;if(step===0&&firstScore===null)firstScore=count;renderBank();renderSlots();status.textContent=`Верно: ${count} из ${current().length}`;$('check').hidden=true;$('next').hidden=false;$('next').textContent=step===0?'Наложить на строение спинного мозга':'Найти пары';document.querySelector('.sidebar').classList.add('is-checked');document.querySelector('.sidebar').classList.toggle('has-errors',count!==current().length);$('bankTitle').textContent='Результат проверки';$('retry').hidden=count===current().length;const rev=$('review');rev.replaceChildren();if(count!==current().length){rev.hidden=false;const h=document.createElement('div');h.className='review-heading';h.textContent='Исправьте неверные соответствия';rev.append(h);current().filter(t=>assignments[t.slot]!==keys[step][t.slot]).forEach(t=>{const p=document.createElement('div');p.className='review-entry';const num=step===1?String.fromCharCode(1040+current().indexOf(t)):current().indexOf(t)+1;const right=document.createElement('span');right.className='review-correct';right.textContent=num+'. '+current().find(x=>x.id===keys[step][t.slot]).name;if(step===1){const before=document.createElement('span');before.className='review-before';before.textContent='Было: '+(current().find(x=>x.id===assignments[t.slot])?.name||'—');p.append(before)}p.append(right);rev.append(p)})}if(step===1)status.textContent+=` · Дуга: ${firstScore} из ${terms.length}`;}
function sample(d){const p=make('path',{d},diagram);let len=p.getTotalLength();const a=Array.from({length:65},(_,i)=>{let q=p.getPointAtLength(len*i/64);return [q.x,q.y]});p.remove();return a}
function animate(){let my=++token;animating=true;step=1;assignments={};checked=false;selected=null;order=shuffle(anatomy.map(t=>t.id));updateHeader();renderBank();$('check').disabled=true;status.textContent='Совмещаем дугу с рисунком спинного мозга…';diagram.replaceChildren();const a=baseImage(ASSETS.neurons,'neurons',1),b=baseImage(ASSETS.cord,'cord',0);let g=make('g',{},diagram);let tracks=DATA.paths.map(p=>({a:sample(p.from),b:sample(p.to),el:make('path',{stroke:color[p.color],fill:'none','stroke-width':8,'stroke-linecap':'round','stroke-linejoin':'round'},g)}));let bodies=DATA.bodies.map((v,i)=>{let e=make('circle',{r:12,fill:'#fff4a6',stroke:color[i],'stroke-width':5},g);return {e,...v}});let tags=terms.map((t,i)=>{let gg=make('g',{},g);make('circle',{r:14,fill:'#344456',stroke:'white','stroke-width':2},gg);text(gg,0,5,[String(i+1)],'number');return {e:gg,t}});let begin=performance.now();let duration=matchMedia('(prefers-reduced-motion: reduce)').matches?1:1800;function frame(now){if(my!==token)return;let t=Math.min(1,(now-begin)/duration);let z=t*t*(3-2*t);a.setAttribute('opacity',Math.max(0,1-t*2));b.setAttribute('opacity',z);g.setAttribute('opacity',Math.min(1,.4+t*3));tracks.forEach(p=>p.el.setAttribute('d',p.a.map((v,i)=>`${i?'L':'M'}${v[0]+(p.b[i][0]-v[0])*z} ${v[1]+(p.b[i][1]-v[1])*z}`).join(' ')));bodies.forEach(p=>{p.e.setAttribute('cx',p.from[0]+(p.to[0]-p.from[0])*z);p.e.setAttribute('cy',p.from[1]+(p.to[1]-p.from[1])*z)});tags.forEach(({e,t})=>e.setAttribute('transform',`translate(${t.tip[0]+(t.tag[0]-t.tip[0])*z} ${t.tip[1]+(t.tag[1]-t.tip[1])*z})`));if(t<1)requestAnimationFrame(frame);else{animating=false;drawFinal();renderBank();updateStatus()}}requestAnimationFrame(frame)}
$('check').onclick=check;$('next').onclick=()=>step===0?animate():start();$('reset').onclick=start;$('retry').onclick=()=>{checked=false;selected=null;current().forEach(t=>{if(assignments[t.slot]!==keys[step][t.slot])delete assignments[t.slot]});updateHeader();renderBank();renderSlots();updateStatus()};
terms.forEach((t,i)=>{let e=document.createElement('button');e.textContent=`${i+1}. ${t.name}`;e.onclick=()=>{$('focusName').textContent=e.textContent};$('legend').append(e)});start();
