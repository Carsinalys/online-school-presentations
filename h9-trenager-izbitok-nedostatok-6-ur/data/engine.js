const $=id=>document.getElementById(id),AUTHOR=false,KEY='mir_puzzle_6_calc_v1'+(AUTHOR?'_author':'_student');
const BANK=MIR_BANK,ANS=Object.create(null);
const MIR_PENDING=new Map();async function mirAnswer(i){if(ANS[i])return ANS[i];if(!MIR_PENDING.has(i))MIR_PENDING.set(i,fetch('data/answer_'+(i+1)+'.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()}).then(a=>{ANS[i]=a;return a}).finally(()=>MIR_PENDING.delete(i)));return MIR_PENDING.get(i)}
let mirChecking=false;

const fresh=()=>({i:0,started:false,phase:'work',entries:{},results:{},retryIds:null,resultGroup:0});let state=fresh();try{const v=JSON.parse(localStorage.getItem(KEY));if(v&&Number.isInteger(v.i)&&v.i>=0&&v.i<18&&v.entries&&v.results)state=v}catch(e){};
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}}
function scale(){const z=Math.min(innerWidth/1600,innerHeight/900);Object.assign($('slide').style,{left:(innerWidth-1600*z)/2+'px',top:(innerHeight-900*z)/2+'px',transformOrigin:'top left',transform:`scale(${z})`})}addEventListener('resize',scale);scale();
function show(id){for(const k of ['home','work','solutionPage','result','comparison'])$(k).hidden=k!==id}
function entry(){return state.entries[state.i]??=( {wrong:0,hint:false,value:'',phase:'work'} )}
const groups=Array.from({length:6},(_,g)=>[g*3,g*3+1,g*3+2]);const has=i=>Object.hasOwn(state.results,i);const done=g=>groups[g].filter(has).length;const total=()=>Object.keys(state.results).length;const text=d=>d.parts.map(x=>Array.isArray(x)?x[1]:x).join('');
function home(){save();show('home');$('homeGrid').innerHTML=groups.map((ids,g)=>{const d=BANK[ids[0]],n=done(g);return `<button class="seriesCard ${n===3?'groupDone':''}" data-group="${g}"><span class="seriesHeading">${g+1}. ${d.seriesName}</span><span class="eqline">${d.equation}</span><span class="seriesDesc">Растворы · Примеси · Кристаллогидраты</span><span class="seriesAction"><span>Задачи ${ids[0]+1}–${ids[2]+1}</span><span>${n}/3 ${n===3?'✓':''}</span></span></button>`}).join('');$('homeGrid').querySelectorAll('button').forEach(b=>b.onclick=()=>openGroup(+b.dataset.group));$('homeStatus').textContent=`Выполнено ${total()} из 18 задач. Выбери любую группу.`;$('start').textContent=total()===18?'Общий итог':state.started?'Продолжить':'Начать';$('restart').hidden=!state.started;}
function openGroup(g){state.retryIds=null;const i=groups[g].find(i=>!has(i));if(i===undefined){result(g+1);return}open(i)}
function open(i){state.i=i;state.started=true;state.phase='work';render()}
function result(g){state.resultGroup=g;state.phase='result';save();show('result');const ids=g?groups[g-1]:BANK.map((_,i)=>i), completed=ids.filter(has), first=completed.filter(i=>state.results[i]===1).length, later=completed.filter(i=>state.results[i]===2).length, reviewed=completed.filter(i=>state.results[i]===3).length;$('resultTitle').textContent=g?'Итоги задач '+(ids[0]+1)+'–'+(ids.at(-1)+1):'Тренажёр завершён!';$('resultSub').textContent=g?BANK[ids[0]].seriesName:`Выполнено ${completed.length} из 18 задач`;$('stats').innerHTML=[[first,'С первой попытки'],[later,'После повторной попытки'],[reviewed,'С разбором']].map(([n,t])=>`<div class="stat"><b>${n}</b>${t}</div>`).join('');$('resultNote').textContent='Ты использовал знакомую логическую схему и выполнил расчёты. Нажми «Сравнить логические схемы» и убедись: меняются вещества и числа, а логика решения остаётся прежней.';$('retry').hidden=!completed.some(i=>state.results[i]===3);$('resultNext').textContent=total()===18?(g?'Общий итог':'Главная'):'Следующая группа';}
function next(){const i=state.i,g=Math.floor(i/3);if(state.retryIds){const j=state.retryIds.indexOf(i);if(j<state.retryIds.length-1){open(state.retryIds[j+1]);return}state.retryIds=null;result(total()===18?0:g+1);return}if(i%3<2&&!has(i+1)){open(i+1);return}const missing=groups[g].find(i=>!has(i));if(missing!==undefined){open(missing);return}result(g+1)}
const labels={m:'Масса вещества',V:'Объём газа',N:'Число структурных единиц',n:'Химическое количество вещества'};
function nodeValueFromTileText(text){let p=text.split(' · ');return p.length>1?p[p.length-1]:''}function kindClass(k){return k==='core'?'core':k==='m'?'m':k==='V'?'V':k==='N'?'N':'n'}function outputSymbol(kind,formula){return `${kind}(${formula})`}
let st;function draw(){
  let d=BANK[st.i],showNew=st.s>=6,done=st.s===8,missing=st.s>=5&&st.missing,full=done;
  let P={},nodes=[],edges=[];
  const pos=(id,x,y,w,h)=>P[id]=[x,y,w,h];
  for(let j=0;j<2;j++){let t=j*224;['m','V','N'].forEach((k,i)=>pos(j+k,8,38+t+i*66,224,65));pos(j+'n',306,86+t,220,96)}
  pos('cmp',558,194,185,106);pos('lim',758,194,176,106);pos('sto',949,194,157,106);pos('2n',1122,198,174,98);['m','V','N'].forEach((k,i)=>pos('2'+k,1324,112+i*100,176,72));
  const chosenVals={reagent2:nodeValueFromTileText(d.tiles[2][1]),mass:nodeValueFromTileText(d.tiles[0][1]),fraction:nodeValueFromTileText(d.tiles[1][1])};
  const dimSet = new Set(full ? ['0V','0N','1V','1N', ...['m','V','N'].filter(k=>k!==d.outKind).map(k=>'2'+k)] : []);
  function node(id,k,text,sym,val=null,chosen=false){let [x,y,w,h]=P[id],dim=dimSet.has(id);nodes.push(`<button class="mapNode ${kindClass(k)} ${chosen?'chosen':''} ${dim?'dim':''}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" data-target="${id}"><span>${text}</span>${sym?`<b>${sym}${val?` · ${val}`:''}</b>`:''}</button>`)}
  function edge(a,b,on,mid=null){let [x,y,w,h]=P[a],[u,v,z,t]=P[b],x1=x+w,y1=y+h/2,x2=u,y2=v+t/2,m=mid??(x1+x2)/2;edges.push(`<path d="M${x1} ${y1} H${m} V${y2} H${x2-5}" class="${on?'routeOn':full?'routeDim':'routeOff'}" marker-end="url(#${on?'red':'grey'})"/>`)}
  for(let j=0;j<2;j++){
    let formula=j===0?d.first:d.second;
    for(let k of ['m','V','N']){
      let chosen=(j===1 && k==='m' && st.placed.includes('reagent2'));
      let val=(j===1 && k==='m' && st.placed.includes('reagent2'))?chosenVals.reagent2:null;
      let missingChosen=(j===0 && k==='m' && missing);
      node(j+k,k,labels[k],k==='m'?`m(${formula})`:k+(['₁','₂'][j]),missingChosen?'':val,chosen||missingChosen);
      edge(j+k,j+'n',full&&k==='m');
    }
    node(j+'n','n',labels.n,`n(${formula})`); edge(j+'n','cmp',full,542);
  }
  node('cmp','core','Сопоставление химических количеств с коэффициентами уравнения','');
  node('lim','core','Определение избытка и недостатка','');
  node('sto','core','По уравнению реакции','');
  node('2n','n',labels.n,`n(${d.product})`);
  edge('cmp','lim',full);edge('lim','sto',full);edge('sto','2n',full);
  for(let k of ['m','V','N']){
     let chosen=(k===d.outKind && st.placed.includes('out'));
     let val=chosen?'?':null;
     node('2'+k,k,labels[k],outputSymbol(k,d.product),val,chosen); edge('2n','2'+k,full&&k===d.outKind);
  }
  let branch='';
  if(showNew){
    let der=!!d.derive;
    function newNode(id,cls,x,y,w,h,label,sym,val){return `<button class="newNode ${cls}" data-target="${id}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><span>${label}</span><b>${sym}</b>${val?`<small>${val}</small>`:''}</button>`}
    let mass=st.placed.includes('mass')?chosenVals.mass:'';
    let frac=st.placed.includes('fraction')&&(d.fractionValueShown!==false)?chosenVals.fraction:'';
    let fclass=d.fractionNodeClass || 'omega';
    let branchHtml=`<span class="branchTitle">Новый внешний слой</span>${newNode('newMass','',16,47,240,80,d.massLabel,d.massSym,mass)}${newNode('newFraction',fclass,16,150,240,83,d.fractionLabel,d.fractionSym,frac)}`;
    if(der&&st.derived) branchHtml += newNode('derived','omega',16,257,240,76,d.derivedLabel||'Дополнительная величина',d.derivedSym||'', '');
    let red=st.linked?'#d52232':'#899a90',mark=st.linked?'newRed':'newGrey';
    branch=`<svg viewBox="0 0 1508 410"><defs><marker id="newGrey" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="#899a90"/></marker><marker id="newRed" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="#d52232"/></marker></defs><rect x="3" y="1" width="1502" height="407" rx="13" class="outerFrame"/><rect x="292" y="15" width="1210" height="385" rx="12" fill="none" stroke="#aab69c" stroke-width="2"/><path d="M256 87 H280 V75 H303" fill="none" stroke="${red}" stroke-width="${st.linked?4:2}" marker-end="url(#${mark})"/>${der?(st.derived?`<path d="M136 233 V252" stroke="${red}" fill="none" stroke-width="3" marker-end="url(#${mark})"/><path d="M256 295 H280 V75" stroke="${red}" fill="none" stroke-width="3"/>`:''):`<path d="M256 191 H280 V75" stroke="${red}" fill="none" stroke-width="3"/>`}</svg>`+branchHtml;
  }
  $('graph').innerHTML=branch+`<div id="oldmap"><svg viewBox="0 0 1508 466"><defs><marker id="grey" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="#899a90"/></marker><marker id="red" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="#d52232"/></marker></defs><rect x="284" y="78" width="1021" height="330" rx="14" class="coreFrame"/>${edges.sort((a,b)=>Number(a.includes('routeOn'))-Number(b.includes('routeOn'))).join('')}</svg><span class="groupLabel" style="left:8px;top:4px">1-е вещество · ${d.first}</span><span class="groupLabel" style="left:8px;top:228px">2-е вещество · ${d.second}</span><span class="groupLabel" style="left:1122px;top:75px;width:378px;text-align:center">Продукт реакции · ${d.product}</span>${nodes.join('')}</div>`;
  $('graph').querySelectorAll('button').forEach(b=>{b.tabIndex=-1;b.style.pointerEvents='none';});
}

function renderHintFormulas(d){
  const fraction=(top,bottom)=>`<span class="frac"><span>${top}</span><span>${bottom}</span></span>`;
  const line=s=>`<div class="formulaLine">${s}</div>`;
  const fmt=s=>{if(!s.includes(' / '))return s;const [lhs,rhs]=s.split(' = ');const [top,bottom]=rhs.split(' / ');return `${lhs} = ${fraction(top,bottom)}`;};
  const n=f=>`n(${f}) = ${fraction(`m(${f})`,`M(${f})`)}`;
  $('formula').innerHTML=`<div class="formulaGroup">${d.derive?line(fmt(d.derive)):''}${line(d.formula)}</div><div class="formulaGroup">${line(n(d.first))}${line(n(d.second))}</div><div class="formulaGroup ${d.outKind==='V'?'gas':''}">${line(d.outFormula)}</div>`;
}
function fitHintLayout(){const g=$('graph');g.style.transform='';g.style.marginBottom='';if(g.hidden)return;const b=document.querySelector('.calcBottom').getBoundingClientRect(),end=$('slide').getBoundingClientRect().bottom,scale=$('slide').getBoundingClientRect().width/1600;const overflow=Math.max(0,(b.bottom-end)/scale+20);if(overflow>0){const h=410;const reduction=Math.min(100,overflow);g.style.transform=`scaleY(${(h-reduction)/h})`;g.style.marginBottom=`-${reduction}px`;}}
function render(){show('work');state.phase='work';const i=state.i,d=BANK[i],e=entry(),a={unit:d.unit},review=e.phase==='review',correct=e.phase==='correct',hint=e.hint||review; $('work').classList.toggle('hintOpen',hint);$('work').classList.toggle('reviewing',review);$('position').textContent=`Задача ${i+1} из 18 · ${d.seriesName}`;$('attempt').textContent=review?'Разбор':correct?'Задача решена':`Попытка ${Math.min(e.wrong+1,3)} из 3`;$('meter').innerHTML=BANK.map((_,j)=>`<span class="${state.results[j]===3?'reviewed':has(j)?'correct':''} ${j===i?'current':''}"></span>`).join('');$('task').textContent=text(d);$('equation').hidden=!hint;$('equation').textContent=d.equation;$('instruction').textContent=review?'Разбор задачи: знакомая логическая схема':hint?'По этой схеме выполни расчёты.':'Реши задачу в тетради и введи числовой ответ.';$('graph').hidden=!hint;$('formula').hidden=!hint;if(hint){st={i,s:8,missing:true,derived:true,linked:true,placed:['mass','fraction','reagent2','out']};draw();renderHintFormulas(d)}$('answerArea').hidden=review;$('num').value=e.value;$('num').disabled=correct;$('unit').textContent=a.unit;$('check').hidden=correct;$('next').hidden=!correct;$('hint').hidden=review;$('hint').textContent=hint?'Скрыть подсказку':'Подсказка';$('solutionBtn').hidden=!review;$('feedback').textContent=review?'Сравни свою схему с готовой, затем посмотри расчёты.':correct?'Верно! Задача решена.':e.wrong?'Проверь расчёты и попробуй ещё раз.':'';$('feedback').className=correct?'ok':'';$('authorTools').hidden=!AUTHOR;$('jumpTask').value=i;fitHintLayout();save()}
function parse(s){s=s.trim().replace(',','.');return /^[-+]?\d+(?:\.\d+)?$/.test(s)?Number(s):NaN}
async function check(){const i=state.i,e=entry();if(mirChecking)return;if(e.phase!=='work')return;const v=parse($('num').value);if(!Number.isFinite(v)){$('feedback').textContent='Введи числовое значение ответа.';return}e.value=$('num').value;mirChecking=true;const btn=$('check');btn.disabled=true;let a;try{a=await mirAnswer(i)}catch(err){if(state.i===i)$('feedback').textContent='Не удалось загрузить ответ. Проверь соединение и повтори попытку.';return}finally{mirChecking=false;btn.disabled=false}if(state.i!==i||entry()!==e||e.phase!=='work'||$('work').hidden)return;if(Math.abs(v-a.answer)<1e-7){state.results[state.i]=e.wrong?2:1;e.phase='correct'}else{e.wrong++;if(e.wrong>=3){state.results[state.i]=3;e.phase='review';e.hint=true}}render()}
async function solution(){const i=state.i,d=BANK[i];let a;try{a=await mirAnswer(i)}catch(err){alert('Не удалось загрузить разбор. Повтори попытку.');return}if(state.i!==i)return;state.phase='solution';save();show('solutionPage');$('solutionTask').textContent=text(d);$('solutionEq').textContent=d.equation;$('steps').innerHTML=a.lines.map((l,i)=>`<div class="step"><b>${i+1}.</b> ${l}</div>`).join('');$('finalAnswer').textContent=`Ответ: ${a.display} ${a.unit}.`}
$('num').oninput=()=>{entry().value=$('num').value;save()};$('num').onkeydown=e=>{if(e.key==='Enter')check()};$('check').onclick=check;$('next').onclick=next;$('nextSolution').onclick=next;$('hint').onclick=()=>{entry().hint=!entry().hint;render()};$('solutionBtn').onclick=solution;$('backReview').onclick=render;$('menu').onclick=home;$('solutionHome').onclick=home;$('resultHome').onclick=home;$('start').onclick=()=>{if(total()===18){result(0);return}if(state.phase==='result'){result(state.resultGroup);return}if(state.phase==='solution'){solution();return}open(state.i)};$('restart').onclick=()=>{if(confirm('Начать новую тренировку? Текущие результаты будут сброшены.')){state=fresh();open(0)}};$('resultNext').onclick=()=>{if(total()===18){if(state.resultGroup)result(0);else home();return}let g=Array.from({length:6},(_,j)=>(state.resultGroup+j)%6).find(g=>done(g)<3);openGroup(g)};$('retry').onclick=()=>{const ids=(state.resultGroup?groups[state.resultGroup-1]:BANK.map((_,i)=>i)).filter(i=>state.results[i]===3);for(const i of ids){delete state.entries[i];delete state.results[i]}state.retryIds=ids;if(ids.length)open(ids[0]);else home()};$('jumpTask').innerHTML=BANK.map((d,i)=>`<option value="${i}">${i+1}. ${d.seriesName} · ${d.variant}</option>`).join('');$('jump').onclick=()=>open(+$('jumpTask').value);home();
function compRow(d,index,generic){
 const first=generic?'A':d.first, second=generic?'B':d.second, product=generic?'C':d.product;
 const m1=d.variantType==='solution'?'m(раствора)':d.variantType==='impurities'?'m(образца)':generic?'m(кристаллогидрата)':d.massSym;
 const fval=d.variantType==='solution'?(generic?'Дана в условии':nodeValueFromTileText(d.tiles[1][1])):d.variantType==='impurities'?'1 − ω(примесей)':generic?'M(соли) / M(кристаллогидрата)':`M(${first}) / M(${d.fractionSym})`;
 const fdetail=d.variantType==='solution'?'':d.variantType==='impurities'?(generic?'Из массовой доли примесей':nodeValueFromTileText(d.tiles[1][1])+' примесей'):(generic?'По формуле кристаллогидрата':d.fractionSym);
 const qty=generic?'m, V, N, n':outputSymbol(d.outKind,product);
 const out=generic?'Что спрашивается?':d.outKind==='V'?'Объём газа (н. у.)':'Масса продукта';
 const massVal=generic?'':nodeValueFromTileText(d.tiles[0][1]), secondVal=generic?'':nodeValueFromTileText(d.tiles[2][1]);
 let nodes=[];const add=(x,y,w,h,cl,label,sym,detail='')=>nodes.push(`<div class="cn ${cl}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><span>${label}</span><b class="${sym.length>24?'long':''}">${sym}</b>${detail?`<small>${detail}</small>`:''}</div>`);
 add(9,31,222,60,'',d.variantType==='hydrate'?'Масса кристаллогидрата':d.massLabel,m1,massVal); add(9,98,222,84,'omega','Массовая доля',`ω(${first})`,d.variantType==='solution'?fval:fval);
 add(260,48,154,73,'common','Масса вещества',`m(${first})`);add(260,125,154,57,'','Масса вещества',`m(${second})`,secondVal);
 add(447,31,166,73,'n','Химическое количество',`n(${first})`);add(447,113,166,69,'n','Химическое количество',`n(${second})`);
 add(641,64,180,94,'core','Сопоставление с коэффициентами','n(A) / a; n(B) / b'.replace('A',first).replace('B',second));add(842,64,160,94,'core','Определение','избытка и недостатка');add(1023,64,144,94,'core','Переход','по уравнению');add(1188,64,146,94,'n','Химическое количество',`n(${product})`);add(1355,64,144,94,generic?'common':d.outKind==='V'?'V':'',out,generic?qty:qty+' · ?');
 const paths=['M231 61 H245 V84 H260','M231 140 H245 V84 H260','M414 84 H431 V67 H447','M414 156 H431 V148 H447','M613 67 H626 V111 H641','M613 148 H626 V111 H641','M821 111 H842','M1002 111 H1023','M1167 111 H1188','M1334 111 H1355'];
 return `<div class="compareRow"><svg viewBox="0 0 1508 190"><defs><marker id="cmpArrow${index}" markerWidth="6" markerHeight="6" refX="5.5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="#d52232"/></marker></defs><rect class="newFrame" x="2" y="26" width="423" height="161" rx="10"/><rect class="commonFrame" x="438" y="25" width="1066" height="162" rx="10"/>${paths.map(p=>`<path class="arrow" d="${p}" marker-end="url(#cmpArrow${index})"/>`).join('')}</svg><span class="ctitle">${d.variant==='Примеси'?'Вещества с примесями':d.variant}</span>${nodes.join('')}</div>`;
}

function compare(g){show('comparison');const gs=groups.map((_,i)=>i+1).filter(k=>done(k-1)===3);if(!gs.includes(g))g=gs[0];if(!g){result(state.resultGroup);return}const ds=BANK.slice((g-1)*3,g*3),other=gs.find(k=>k!==g);$('compareProgress').textContent=`Задачи ${g*3-2}–${g*3} · ${ds[0].seriesName}`;$('compareEquation').textContent=ds[0].equation;$('compareRows').innerHTML=ds.map((d,i)=>compRow(d,i,false)).join('');$('compareConclusion').innerHTML=`Разные условия — единая логика!<small>Посмотри: на экране три схемы. Они одинаковые!</small><small class="compareInvite">${other?`Нажми «Задачи ${other*3-2}–${other*3}» и сравни! Все ${gs.length*3} задач — по сути, одна и та же задача!`:'Три разных условия, а задача по своей логике одна!'}</small>`;$('compareTabs').innerHTML=gs.map(k=>`<button data-group="${k}" class="${k===g?'current':k===other?'suggestCompare':''}">Задачи ${k*3-2}–${k*3}</button>`).join('');$('compareTabs').querySelectorAll('button').forEach(b=>b.onclick=()=>compare(+b.dataset.group))}
$('compareOpen').onclick=()=>compare(state.resultGroup);$('compareHome').onclick=()=>result(state.resultGroup);$('compareNext').onclick=()=>$('resultNext').click();
