
'use strict';
// Банк заданий проверяется при сборке. Он хранится в документе для работы без интернета.

const $ = id => document.getElementById(id);
const stage=$('stage'),tiles=$('tiles'),review=$('review'),status=$('status'),meta=$('meta');
const randomInt = n => {if(globalThis.crypto&&crypto.getRandomValues){const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n;}return Math.floor(Math.random()*n);};
function shuffle(source){const a=[...source];for(let i=a.length-1;i>0;i--){const j=randomInt(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
const indexById=new Map(TASKS.map((t,i)=>[t.id,i]));
let queue=[],taskIndex=0,task=null,initial=[],order=[],displayNumber=[],checked=false,tapFrom=null,drag=null,skipClickUntil=0;
let attempts=new Map();
let waiting=false;
async function getKey(q){if(window.OFFLINE_KEYS)return window.OFFLINE_KEYS[q.id];const r=await fetch('answers/'+encodeURIComponent(q.id)+'.json',{cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);return r.json();}
function loadError(){ $('status').textContent='Ответ не загрузился. Нажмите «Проверить» ещё раз.'; }
function notify(action){parent.postMessage({mir:action,stage:STAGE},'*');}

function setVisible(which){$('intro').hidden=which!=='intro';$('practice').hidden=which!=='practice';$('bottom').hidden=which!=='practice';stage.classList.toggle('finished',which==='finish');stage.classList.toggle('reviewing',false);}
function startSession(ids){queue=shuffle(ids||TASKS.map(x=>x.id));if(!ids)queue=queue.slice(0,ATTEMPT_COUNT);attempts=new Map();taskIndex=0;setVisible('practice');loadTask();}
function loadTask(){
  task=TASKS[indexById.get(queue[taskIndex])];
  const n=task.route.length;
  task.answer=null; review.style.removeProperty('zoom');
  initial=shuffle([...Array(n).keys()]);order=[...initial];displayNumber=Array(n);
  initial.forEach((uid,index)=>displayNumber[uid]=index+1);
  checked=false;tapFrom=null;drag=null;
  stage.classList.remove('reviewing');review.replaceChildren();review.className='review';
  tiles.style.setProperty('--count',n);
  $('prompt').replaceChildren();
  const [scene, instructionText]=task.prompt.split('\n');
  const a=document.createElement('span');a.className='situation';a.textContent=scene;
  const b=document.createElement('strong');b.className='task-order';b.textContent=instructionText;
  $('prompt').append(a,b);$('category').textContent=task.type;
  meta.textContent='Задание '+(taskIndex+1)+' из '+queue.length;
  $('primary').textContent='Проверить';$('primary').disabled=false;$('reset').hidden=false;
  renderTiles();updateStatus();
}
function updateStatus(){
  if(checked){const correct=order.reduce((count,uid,i)=>count+(uid===task.answer[i]),0);status.innerHTML='Ответ проверен · <strong>'+correct+' из '+order.length+'</strong> позиций верны';}
  else{status.textContent='Ваш порядок: '+order.map(uid=>displayNumber[uid]).join(' → ');}
}
function renderTiles(focusIndex=-1){
  tiles.replaceChildren();
  order.forEach((uid,i)=>{
    const tile=document.createElement('div');tile.className='tile';tile.tabIndex=checked?-1:0;tile.dataset.index=i;tile.setAttribute('role','button');
    tile.setAttribute('aria-label',task.route[uid]+'. Позиция '+(i+1)+'. '+(checked?'Ответ проверен.':'Стрелки вверх и вниз меняют позицию.'));
    if(tapFrom===i&&!checked)tile.classList.add('tap-selected');
    if(checked)tile.classList.add(uid===task.answer[i]?'correct':'incorrect');
    const num=document.createElement('span');num.className='num';num.textContent=displayNumber[uid];
    const name=document.createElement('span');name.className='name';name.textContent=task.route[uid];
    tile.append(num,name);
    if(checked){const result=document.createElement('span');result.className='verdict';result.textContent=uid===task.answer[i]?'✓':'✕';tile.append(result);}
    else{const handle=document.createElement('span');handle.className='handle';handle.textContent='⠿';handle.setAttribute('aria-hidden','true');tile.append(handle);}
    tile.addEventListener('pointerdown',onPointerDown);tile.addEventListener('pointermove',onPointerMove);tile.addEventListener('pointerup',onPointerUp);tile.addEventListener('pointercancel',onPointerCancel);
    tile.addEventListener('click',()=>onTileClick(i));
    tile.addEventListener('keydown',e=>{
      if(checked)return;
      if(e.key==='ArrowUp'||e.key==='ArrowDown'){
        e.preventDefault();const destination=Math.max(0,Math.min(order.length-1,i+(e.key==='ArrowUp'?-1:1)));
        if(i!==destination){move(i,destination);tiles.children[destination]?.focus();}
      }else if(e.key==='Escape'){tapFrom=null;renderTiles(i);}
      else if(e.key==='Enter'||e.key===' '){e.preventDefault();onTileClick(i);}
    });
    tiles.append(tile);
  });
  if(focusIndex>=0)tiles.children[focusIndex]?.focus();
}
function move(from,to){if(checked||waiting||from===to||from<0||to<0||to>=order.length)return;
 const [uid]=order.splice(from,1);order.splice(to,0,uid);tapFrom=null;renderTiles();updateStatus();}
function onTileClick(index){
  if(checked||waiting||performance.now()<skipClickUntil)return;
  if(tapFrom===null){tapFrom=index;renderTiles(index);return;}
  if(tapFrom===index){tapFrom=null;renderTiles(index);return;}
  const a=tapFrom;[order[a],order[index]]=[order[index],order[a]];tapFrom=null;renderTiles(index);updateStatus();
}
function onPointerDown(e){if(checked||waiting||drag||(e.pointerType==='mouse'&&e.button!==0))return;
  const el=e.currentTarget;drag={id:e.pointerId,el,from:Number(el.dataset.index),to:Number(el.dataset.index),x:e.clientX,y:e.clientY,moved:false,ghost:null};
  try{el.setPointerCapture(e.pointerId);}catch(_){}
}
function onPointerMove(e){
  if(!drag||e.pointerId!==drag.id||checked)return;
  const d=drag;
  if(!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>8){
    d.moved=true;tapFrom=null;d.el.classList.add('drag-source');
    d.ghost=document.createElement('div');d.ghost.className='ghost';
    const n=document.createElement('span');n.className='n';n.textContent=displayNumber[order[d.from]];
    const label=document.createElement('span');label.textContent=task.route[order[d.from]];
    d.ghost.append(n,label);document.body.append(d.ghost);
  }
  if(!d.moved)return;
  e.preventDefault();d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px';
  let best=d.from,distance=Infinity;
  Array.from(tiles.children).forEach((el,i)=>{const r=el.getBoundingClientRect();const delta=Math.abs((r.top+r.bottom)/2-e.clientY);if(delta<distance){distance=delta;best=i;}});
  d.to=best;Array.from(tiles.children).forEach((el,i)=>el.classList.toggle('drop-target',i===best));
}
function finishDrag(e,cancel){
 if(!drag||drag.id!==e.pointerId)return;
 const d=drag;try{d.el.releasePointerCapture(e.pointerId);}catch(_){}
 d.ghost?.remove();drag=null;
 if(d.moved){skipClickUntil=performance.now()+350;if(!cancel&&d.to!==d.from)move(d.from,d.to);else renderTiles();}
}
function onPointerUp(e){finishDrag(e,false);}
function onPointerCancel(e){finishDrag(e,true);}
function addLine(parent,cls,value){const el=document.createElement('div');el.className=cls;el.textContent=value;parent.append(el);return el;}
async function verify(){
 if(!task||checked||waiting)return;
 waiting=true;$('primary').disabled=true;$('reset').disabled=true;
 try{const k=await getKey(task);task.answer=k.answer;task.note=k.explanation;}catch(e){loadError();return;}finally{waiting=false;$('primary').disabled=false;$('reset').disabled=false;}
 checked=true;tapFrom=null;
 const n=order.length,correct=order.reduce((c,uid,i)=>c+(uid===task.answer[i]),0),perfect=correct===n;
 if(!attempts.has(task.id))attempts.set(task.id,perfect);
 stage.classList.add('reviewing');review.className='review'+(perfect?' good':'');review.replaceChildren();
 const head=document.createElement('div');head.className='review-head';
 const heading=document.createElement('h2');heading.textContent=perfect?'Всё верно!':'Разбор задания';
 const score=document.createElement('div');score.className='review-score';
 score.textContent=perfect?'Все позиции верны · ':'Есть ошибки · Правильных позиций: ';
 const scoreN=document.createElement('strong');scoreN.textContent=correct+' из '+n;score.append(scoreN);head.append(heading,score);review.append(head);
 const legend=addLine(review,'review-legend','Зелёный — элемент на правильном месте. Красный — элемент расположен неправильно.');
 const matrix=document.createElement('div');matrix.className='review-answer-grid';
 function answerRow(title, sequence, isKey){
  const titleNode=document.createElement('div');titleNode.className='review-answer-title'+(isKey?' key-label':'');titleNode.textContent=title;
  const digits=document.createElement('div');digits.className='review-digits';digits.style.gridTemplateColumns='repeat('+n+',minmax(0,1fr))';
  sequence.forEach((uid,pos)=>{
   const good=uid===task.answer[pos];
   const el=document.createElement('div');el.className='review-digit '+(isKey?'key':(good?'good':'bad'));
   const number=document.createElement('strong');number.textContent=displayNumber[uid];el.append(number);
   if(!isKey){const sign=document.createElement('span');sign.className='sign';sign.textContent=good?'✓':'×';el.append(sign);}
   el.setAttribute('aria-label',`Позиция ${pos+1}, вариант ${displayNumber[uid]}${isKey?'':(good?', верно':', неверно')}`);
   digits.append(el);
  });
  matrix.append(titleNode,digits);
 }
 answerRow('Твой ответ:',order,false);
 answerRow('Правильный ответ:',task.answer,true);
 review.append(matrix);
 const route=document.createElement('p');route.className='review-path';
 const routeTitle=document.createElement('strong');routeTitle.textContent='Правильная последовательность: ';
 route.append(routeTitle,document.createTextNode(task.answer.map(i=>task.route[i]).join(' → ')+'.'));review.append(route);
 addLine(review,'review-exp-title','Объяснение');
 addLine(review,'review-explanation',task.note);
 $('primary').textContent=taskIndex+1<queue.length?'Дальше':'К результатам';
 updateStatus();renderTiles();$('reset').hidden=true;
 fitReview();
}
/* Автоматическая компоновка для длинных условий и коротких экранов без прокрутки. */
function fitReview(){
 if(!stage.classList.contains('reviewing'))return;
 // Сбрасываем размер перед проверкой (обязателен для каждого нового задания).
 review.style.removeProperty('zoom');
 const maxHeight=review.clientHeight;
 if(!maxHeight)return;
 let scale=1;
 // Уменьшаем лишь при реальном переполнении. В остальных случаях объяснение крупное.
 for(let step=0;step<24;step++){
  if(review.scrollHeight<=review.clientHeight+1)break;
  scale=Math.max(.64,scale-.018);
  review.style.zoom=String(scale);
  if(scale<=.64)break;
 }
 // При особо длинных текстах сохраняем всю информацию, включая последний ряд.
}
function resetCurrent(){if(!task||waiting||checked)return;checked=false;tapFrom=null;drag=null;order=[...initial];stage.classList.remove('reviewing');review.className='review';review.replaceChildren();$('primary').textContent='Проверить';renderTiles();updateStatus();}
function next(){if(taskIndex+1<queue.length){taskIndex++;loadTask();}else finishSession();}
function finishSession(){const total=queue.length,passed=[...attempts.values()].filter(Boolean).length,wrong=queue.filter(id=>attempts.get(id)!==true);
 setVisible('finish');meta.textContent='Итоги';$('score').textContent=passed+' из '+total+' — правильно с первой попытки';
 $('subscore').textContent=wrong.length?'Ошибки можно повторить отдельно. В зачёт идёт именно первая проверка каждого задания.':'Все задания решены правильно с первой попытки!';
 $('repeat').disabled=wrong.length===0;$('repeat').hidden=wrong.length===0;$('repeat').dataset.ids=JSON.stringify(wrong);
}
$('start').addEventListener('click',()=>startSession());

$('restart').textContent='Новая тренировка';
$('primary').addEventListener('click',()=>checked?next():verify());
$('reset').addEventListener('click',resetCurrent);
$('repeat').addEventListener('click',()=>{const ids=JSON.parse($('repeat').dataset.ids);if(ids.length)startSession(ids);});
$('restart').addEventListener('click',()=>notify('restartAll'));
setVisible('intro');
startSession();
window.addEventListener('resize',fitReview);

