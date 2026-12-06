
'use strict';
/* М.И.Р. — Выбор и порядок, уровень 4.2. Самостоятельный офлайн-тренажёр. */
const BANK = window.QUESTIONS;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle = xs => {const a=[...xs];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a};
const same = (a,b) => a.length===b.length && a.every((x,i)=>x===b[i]);
const state = {mode:'main',queue:[],cursor:0,results:[],selected:[],numberOrder:[],swap:null,errors:[],mainStats:null};
let drag=null,ignoreClicksUntil=0;
let waiting=false;
async function getKey(q){if(window.OFFLINE_KEYS)return window.OFFLINE_KEYS[q.id];const r=await fetch('answers/'+encodeURIComponent(q.id)+'.json',{cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);return r.json();}
function loadError(){ $('status').textContent='Ответ не загрузился. Нажмите «Проверить» ещё раз.'; }
function notify(action){parent.postMessage({mir:action,stage:STAGE},'*');}

const directive='Выберите необходимые элементы и расположите их в правильном порядке.';
function current(){return state.queue[state.cursor]}
function numberFor(id){return state.numberOrder.indexOf(id)+1}
function byNum(a,b){return numberFor(a)-numberFor(b)}
function startSession(ids,mode){
 state.mode=mode;
 state.queue=shuffle(ids.map(id=>BANK.find(q=>q.id===id)));if(mode==='main'){
 const n=Math.random()<.5?7:8, ns=Math.random()<.5?1:2;
 const pick=(type,count,extra)=>{const group=state.queue.filter(q=>q.id.includes(type));const newer=group.filter(q=>q.brainstem).slice(0,extra);return [...newer,...group.filter(q=>!q.brainstem).slice(0,count-newer.length)];};
 state.queue=shuffle([...pick('-S-',n,ns),...pick('-A-',ATTEMPT_COUNT-n,3-ns)]);
 }
 state.cursor=0;state.results=[];state.errors=[];
 if(mode==='main')state.mainStats=null;
 newProblem();
}
function newProblem(){
 $('stage').classList.toggle('brainstem-task',!!current().brainstem);
 state.selected=[];state.swap=null;
 state.numberOrder=shuffle([...Array(current().options.length).keys()]);
 showOnly('practice');renderPractice();
}
function showOnly(name){
 ['intro','practice','reviewScreen','finish'].forEach(x=>$(x).hidden=(x!==name));
 $('bottom').hidden=!['practice','reviewScreen'].includes(name);
 $('stage').dataset.view=name;
 $('meta').textContent=name==='intro'?'':name==='finish'?'Итоги':`Задание ${state.cursor+1} из ${state.queue.length}`;$('helpButton').hidden=!['practice','reviewScreen'].includes(name);$('homeButton').hidden=name==='intro';
 $('progressWrap').hidden=(name==='intro');
 updateProgress();
 if(name==='intro')$('bottom').hidden=true;
}
function updateProgress(){
 const total=state.queue.length||BANK.length;
 const done=state.results.length;
 $('progressTop').textContent=(state.mode==='errors'?'Работа над ошибками · ':'')+`Пройдено: ${done} из ${total} · Осталось: ${total-done}`;
 $('progressFill').style.width=(100*done/total)+'%';
}
function renderPractice(){
 const q=current();
 $('workarea').style.setProperty('--rows',q.options.length);$('workarea').style.setProperty('--mobile-rows',Math.ceil(q.options.length/2));$('choiceCount').textContent='';
 $('heading').textContent='Выбор и порядок';$('category').textContent=q.category;
 $('progress').textContent='';
 updateProgress();
 let [situ,dir]=q.question.split(directive);
 if(dir===undefined){situ=q.question;dir='';}else{dir=directive+dir}
 $('question').innerHTML='<span class="situation">'+esc(situ.trim())+'</span>'+(dir?'<span class="directive">'+esc(dir.trim())+'</span>':'');
 $('choiceList').innerHTML=state.numberOrder.map((id,i)=>{
  const used=state.selected.includes(id);
  return `<button type="button" class="choice ${used?'is-used':''}" data-kind="choice" data-id="${id}" aria-label="Вариант ${i+1}: ${esc(q.options[id])}. ${used?'Убрать из маршрута':'Добавить в маршрут'}"><span class="num">${i+1}</span><span class="name">${esc(q.options[id])}</span></button>`;
 }).join('');
 const r=[];
 for(let i=0;i<5;i++){
  if(i>=state.selected.length){r.push('<div class="route-empty" aria-hidden="true"></div>');continue}
  const id=state.selected[i];
  r.push(`<div class="route-item ${state.swap===id?'tap-selected':''}" data-kind="route" data-id="${id}" data-pos="${i}">
    <button type="button" class="move" data-action="swap" data-id="${id}" aria-label="Поменять местами: ${esc(q.options[id])}"><span class="position">${i+1}.</span><span class="num">${numberFor(id)}</span><span class="name">${esc(q.options[id])}</span></button>
    <button type="button" class="remove" data-action="remove" data-id="${id}" aria-label="Убрать элемент ${esc(q.options[id])} из маршрута" title="Убрать из маршрута">×</button></div>`);
 }
 $('routeList').innerHTML=r.join('');$('routeList').classList.toggle('has-items',state.selected.length>0);
 $('routeCounter').textContent=`${state.selected.length} из 5`;
 $('status').textContent=state.swap===null?'Две плашки — обмен; × — убрать.':'Нажмите вторую плашку для обмена.';
 $('reset').hidden=false;$('next').hidden=true;$('check').hidden=false;$('check').disabled=state.selected.length!==5||waiting;
 $('hint').hidden=false;
 adaptPractice();
}
function adaptPractice(){ }
function addItem(id,where){
 if(waiting)return;const old=state.selected.indexOf(id);if(old<0&&state.selected.length>=5)return;
 if(old>=0){state.selected.splice(old,1)} else if(where===undefined){state.selected.push(id)} else {state.selected.splice(where,0,id)}
 state.swap=null;renderPractice();
}
function removeItem(id){if(waiting)return;const i=state.selected.indexOf(id);if(i>=0)state.selected.splice(i,1);state.swap=null;renderPractice()}
function swapItem(id){if(waiting)return;
 if(state.swap===null){state.swap=id}
 else if(state.swap===id){state.swap=null}
 else {const a=state.selected.indexOf(state.swap),b=state.selected.indexOf(id);if(a!==-1&&b!==-1)[state.selected[a],state.selected[b]]=[state.selected[b],state.selected[a]];state.swap=null}
 renderPractice();
}
async function checkAnswer(){
 if(state.selected.length!==5||waiting||$('practice').hidden)return;
 const q=current(),picked=[...state.selected];waiting=true;$('check').disabled=true;$('reset').disabled=true;$('homeButton').disabled=true;
 try{const k=await getKey(q);if(!k||!Array.isArray(k.answer)||k.answer.length!==5)throw Error('invalid key');Object.assign(q,k);}catch(e){loadError();return;}finally{waiting=false;$('check').disabled=false;$('reset').disabled=false;$('homeButton').disabled=false;}
 const answer=q.answer;
 const extra=picked.filter(id=>!answer.includes(id));const missing=answer.filter(id=>!picked.includes(id));
 const inPlace=picked.filter((id,i)=>id===answer[i]).length;
 const selectedCorrect=answer.length-missing.length;
 const allCorrect=same(picked,answer);
 const orderError=picked.some((id,i)=>answer.includes(id)&&id!==answer[i]);
 const info={id:q.id,correct:allCorrect,choiceError:!!(extra.length||missing.length),orderError,chosen:[...picked],extra,missing,inPlace,selectedCorrect};
 state.results.push(info);
 if(!info.correct)state.errors.push(q.id);
 renderReview(info);
}
function renderReview(info){
 const q=current(),a=q.answer,p=info.chosen;
 showOnly('reviewScreen');
 $('reviewQuestion').textContent=q.question;
 updateProgress();
 $('reviewVerdict').textContent=info.correct?'Всё верно!':'Есть ошибки';
 $('reviewVerdict').classList.toggle('correct',info.correct);
 $('reviewSummary').textContent='Зелёный — верно. Красный × — лишний; ↔ — не на своём месте.';
 $('yourCode').innerHTML=p.map((id,i)=>`<span class="digit ${id===a[i]?'green':'red'}" title="${!a.includes(id)?'Лишний элемент':id===a[i]?'На своём месте':'Неправильная позиция'}">${numberFor(id)}${id===a[i]?' ✓':!a.includes(id)?' ×':' ↔'}</span>`).join('');
 $('correctCode').innerHTML=a.map(id=>`<span class="digit correct-answer">${numberFor(id)}</span>`).join('');
 const notes=[];
 if(info.extra.length)notes.push(`<span class="extra">Лишние элементы: ${info.extra.map(id=>`${numberFor(id)} — ${esc(q.options[id])}`).join('; ')}.</span>`);
 if(info.missing.length)notes.push(`<span class="miss">Пропущены: ${info.missing.map(id=>`${numberFor(id)} — ${esc(q.options[id])}`).join('; ')}.</span>`);
 if(!info.choiceError&&!info.correct)notes.push('Все необходимые элементы выбраны, но их порядок нарушен.');
 if(info.correct)notes.push('Все необходимые элементы выбраны и расположены в правильном порядке.');
 $('reviewErrors').textContent='';
 $('correctRoute').innerHTML=`<strong>Правильная последовательность: </strong>${esc(q.route)}`;
 $('explainText').textContent=q.explanation;const d=document.createElement('p');d.id='extraText';d.textContent='Лишние: '+q.distractors.join(' ');$('extraText')?.remove();$('explainText').after(d);
 $('reset').hidden=true;$('check').hidden=true;$('next').hidden=false;
 $('status').textContent='';
 requestAnimationFrame(fitReview);
}
function fitReview(){ }
function advance(){
 if(state.cursor+1<state.queue.length){state.cursor++;newProblem()}
 else renderFinish();
}
function renderFinish(){
 showOnly('finish');
 const n=state.results.length,correct=state.results.filter(x=>x.correct).length,wrong=n-correct;
 const ch=state.results.filter(x=>x.choiceError).length,ord=state.results.filter(x=>x.orderError).length;
 if(state.mode==='main')state.mainStats={n,correct,wrong,ch,ord};
 $('finishHeading').textContent=state.mode==='errors'?'Работа над ошибками завершена!':'Ещё один этап пройден!';
 $('score').textContent=`Правильно: ${correct} из ${n}`;
 $('subscore').textContent=`Ошибки выбора: ${ch}. Ошибки порядка: ${ord}.`;
 updateProgress();
 $('repeat').hidden=wrong===0;
 $('repeat').disabled=wrong===0;
}
function resetProblem(){if(waiting)return;state.selected=[];state.swap=null;renderPractice()}
function handleClick(event){
 if(Date.now()<ignoreClicksUntil)return;
 const target=event.target.closest('[data-action],[data-kind]');if(!target||$('practice').hidden)return;
 if(target.dataset.action==='remove'){removeItem(Number(target.dataset.id));return}
 if(target.dataset.action==='swap'){swapItem(Number(target.dataset.id));return}
 if(target.dataset.kind==='choice'){addItem(Number(target.dataset.id));return}
}
function startDrag(event){
 if(waiting||$('practice').hidden||event.button!==0)return;
 if(event.target.closest('.remove'))return;
 const t=event.target.closest('.choice,.route-item');if(!t)return;
 drag={from:t.dataset.kind,id:Number(t.dataset.id),startX:event.clientX,startY:event.clientY,x:event.clientX,y:event.clientY,active:false,ghost:null};
}
function moveDrag(event){
 if(!drag)return;
 const d=drag;d.x=event.clientX;d.y=event.clientY;
 if(!d.active && Math.hypot(d.x-d.startX,d.y-d.startY)>9){
  d.active=true;const n=document.createElement('div');n.className='ghost';n.textContent=`${numberFor(d.id)}. ${current().options[d.id]}`;document.body.appendChild(n);d.ghost=n;
 }
 if(d.active){
  event.preventDefault();d.ghost.style.left=d.x+'px';d.ghost.style.top=d.y+'px';
  document.querySelectorAll('.drop-target').forEach(x=>x.classList.remove('drop-target'));
  const target=document.elementFromPoint(d.x,d.y)?.closest('.choice,.route-item,#routeList,#choiceList');
  if(target)target.classList.add('drop-target');
 }
}
function endDrag(event){
 if(!drag)return;
 const d=drag;drag=null;if(d.ghost)d.ghost.remove();
 document.querySelectorAll('.drop-target').forEach(x=>x.classList.remove('drop-target'));
 if(!d.active)return;
 ignoreClicksUntil=Date.now()+350;
 const target=document.elementFromPoint(d.x,d.y)?.closest('.choice,.route-item,#routeList,#choiceList');
 if(!target)return;
 if(target.matches('#choiceList,.choice')){if(d.from==='route')removeItem(d.id);else if(!state.selected.includes(d.id))addItem(d.id);return}
 if(target.matches('#routeList,.route-item')){
  if(d.from==='choice'&&(state.selected.includes(d.id)||state.selected.length>=5))return;
  const to=target.matches('.route-item')?Number(target.dataset.pos):state.selected.length;
  const fresh=state.selected.filter(x=>x!==d.id);
  fresh.splice(Math.min(to,fresh.length),0,d.id);state.selected=fresh;state.swap=null;renderPractice();
 }
}
function onKeydown(event){
 if(waiting||$('practice').hidden)return;
 const t=event.target.closest('[data-action="swap"]');if(!t||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key))return;
 const id=Number(t.dataset.id),i=state.selected.indexOf(id),step=(event.key==='ArrowUp'||event.key==='ArrowLeft')?-1:1,j=i+step;
 if(j<0||j>=state.selected.length)return;
 event.preventDefault();[state.selected[i],state.selected[j]]=[state.selected[j],state.selected[i]];renderPractice();
 const b=document.querySelector(`[data-action="swap"][data-id="${id}"]`);b?.focus();
}
let helpFirst=false;
function openHelp(first=false){
 helpFirst=first;
 $('helpLayer').hidden=false;
 $('helpClose').textContent=first?'Понятно, начать тренировку':'Вернуться к заданию';
 $('helpClose').focus();
}
function closeHelp(){
 $('helpLayer').hidden=true;
 if(helpFirst){helpFirst=false;startSession(BANK.map(q=>q.id),'main')}
 else $('helpButton').focus();
}
$('start').addEventListener('click',()=>{ $('resume').hidden=true;startSession(BANK.map(q=>q.id),'main');});
$('helpButton').addEventListener('click',()=>{const q=current();if(!q)return;const brain=!!q.brainstem;$('hintImage').hidden=brain;$('brainstemHint').hidden=!brain;if(brain){$('brainstemHint').textContent=q.id.includes('-S-')?'Вспомни общий путь: рецептор → чувствительное звено → нервный центр → двигательное звено → рабочий орган. Определи, в каком отделе ЦНС находится центр этого рефлекса. Выбери только предложенные звенья в границах задания.':'Вспомни общий путь автономного рефлекса: рецептор → чувствительное звено → нервный центр → преганглионарное волокно → автономный ганглий → постганглионарное волокно → рабочий орган. Выбери только предложенные звенья в границах задания.';}else{$('hintImage').src=q.id.includes('-S-')?ASSETS.somatic:ASSETS.autonomic;}openHelp();});
$('helpClose').addEventListener('click',closeHelp);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('helpLayer').hidden&&!helpFirst)closeHelp()});
$('reset').addEventListener('click',resetProblem);
$('check').addEventListener('click',checkAnswer);
$('next').addEventListener('click',advance);
$('repeat').addEventListener('click',()=>{if(state.errors.length)startSession([...state.errors],'errors')});
$('restart').addEventListener('click',()=>startSession(BANK.map(q=>q.id),'main'));let pausedView=null;$('homeButton').addEventListener('click',()=>{if(waiting)return;pausedView=$('stage').dataset.view;showOnly('intro');$('resume').hidden=false;});$('resume').addEventListener('click',()=>{if(pausedView)showOnly(pausedView);});
$('workarea').addEventListener('click',handleClick);
$('workarea').addEventListener('pointerdown',startDrag);
window.addEventListener('pointermove',moveDrag,{passive:false});
window.addEventListener('pointerup',endDrag);
window.addEventListener('pointercancel',()=>{if(drag?.ghost)drag.ghost.remove();drag=null});
document.addEventListener('keydown',onKeydown);
window.addEventListener('resize',()=>{if(!$('reviewScreen').hidden)requestAnimationFrame(fitReview);if(!$('practice').hidden)adaptPractice()});
showOnly('intro');


