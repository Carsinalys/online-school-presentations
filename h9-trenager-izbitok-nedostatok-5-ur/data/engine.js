'use strict';
const $=id=>document.getElementById(id), AUTHOR=false, KEY='mir_puzzle_stage5_v7'+(AUTHOR?'_author':'_web');
const BANK=MIR_BANK;
const instructions=['Прочитай условие задачи.','Что дано в задаче? Выдели в тексте известные величины.','О каком продукте реакции спрашивается в задаче?','Что спрашивается в задаче?','Разложи известные величины на знакомой схеме.','Чего не хватает? Найди недостающую величину на схеме.','Добавим новый блок. Размести оставшиеся данные.','Как связаны новые величины?','Задача решена! Осталось только провести расчёты.'];
const fresh=(i=0)=>({i,s:0,selected:[],product:false,quantity:false,placed:[],missing:false,derived:false,linked:false,started:false,finished:false,doneTasks:[]});
let st=fresh(),active=null,feedback='',lastInstruction='',drag=null,ignoreUntil=0,groupStates={};
try{let v=JSON.parse(localStorage.getItem(KEY)||localStorage.getItem(KEY.replace('v7','v6')));if(v&&v.i>=0&&v.i<BANK.length&&v.s>=0&&v.s<=8&&Array.isArray(v.placed)&&Array.isArray(v.selected)){st=v;groupStates=v.groupStates||{};delete st.groupStates;st.doneTasks=Array.isArray(st.doneTasks)?st.doneTasks:[];if(st.doneTasks.length!==BANK.length)st.finished=false}}catch(e){}
function carry(i){return {...fresh(i),started:true,doneTasks:[...(st.doneTasks||[])]}}
function finishedGroups(){return Array.from({length:6},(_,i)=>i+1).filter(g=>[g*3-3,g*3-2,g*3-1].every(i=>(st.doneTasks||[]).includes(i)))}
function save(){try{if(st.started){const {doneTasks,finished,summary,...snapshot}=st;groupStates[Math.floor(st.i/3)+1]=snapshot;}localStorage.setItem(KEY,JSON.stringify({...st,groupStates}))}catch(e){}}
function scale(){const z=Math.min(innerWidth/1600,innerHeight/900);Object.assign($('slide').style,{left:(innerWidth-1600*z)/2+'px',top:(innerHeight-900*z)/2+'px',transformOrigin:'top left',transform:`scale(${z})`})}addEventListener('resize',scale);scale();
function updateHomeCards(){
 const groups=[...new Map(BANK.map(d=>[d.series,d])).values()];
 $('homeGrid').innerHTML=groups.map(d=>{const g=d.series,n=[g*3-3,g*3-2,g*3-1].filter(i=>st.doneTasks.includes(i)).length, label=n===3?'Посмотреть итог':n||groupStates[g]?'Продолжить':'Начать задачи';return `<button type="button" class="seriesCard ${n===3?'groupDone':''}" data-open-group="${g}"><span class="seriesHeading">Серия ${g}. ${d.seriesName}</span><span class="eqline">${d.equation}</span><span class="seriesDesc">Растворы · Примеси · Кристаллогидраты</span><span class="seriesAction"><span>${label} →</span><span>${n} из 3</span></span></button>`}).join('');
 $('homeGrid').querySelectorAll('[data-open-group]').forEach(b=>b.onclick=()=>openGroup(+b.dataset.openGroup));
}
function openGroup(g){
 save(); active=null;feedback='';lastInstruction='';previewOnly=false;
 const done=[...st.doneTasks], complete=finishedGroups().includes(g), all=done.length===BANK.length;
 if(complete){st={...carry(g*3-1),s:8,finished:all,summary:g};save();showComparison(g);return;}
 const i=[g*3-3,g*3-2,g*3-1].find(i=>!done.includes(i));
 const snap=groupStates[g];st={...fresh(i),...(snap&&snap.i===i?snap:{}),i,started:true,doneTasks:done,finished:false};render();
}
function home(){save();$('home').hidden=false;$('work').hidden=true;$('comparison').hidden=true;updateHomeCards();$('start').textContent=st.finished?'Посмотреть общий итог':st.started?'Продолжить с места остановки':'Начать';$('restart').hidden=!st.started;$('homeStatus').textContent=st.started?`Выполнено задач: ${st.doneTasks.length} из ${BANK.length}. Выбери любую группу.`:`18 задач. Выбери любую группу или начни по порядку.`;}
let viewGroup=0, previewOnly=false, previewLimit=6;
function showFinal(){showComparison(0,false)}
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
function showComparison(group,preview=false,limit=null){
 if(preview && limit!==null) previewLimit=limit;
 if(preview && !previewOnly && limit===null) previewLimit=group||6;
 viewGroup=group;previewOnly=preview;
 $('home').hidden=true;$('work').hidden=true;$('comparison').hidden=false;
 const generic=group===0, anchor=preview?previewLimit:(st.summary||group); 
 const groups=preview?Array.from({length:previewLimit},(_,i)=>i+1):finishedGroups();
 if(!generic&&!groups.includes(group))groups.push(group);
 const count=preview?previewLimit*3:(st.doneTasks||[]).length;
 const ds=BANK.slice(generic?0:(group-1)*3,generic?3:group*3);
 $('compareTitle').textContent=generic?'Одна закономерность — три варианта условий':'Сравним логические схемы';
 $('compareEquation').textContent=generic?'Растворы · Вещества с примесями · Кристаллогидраты':ds[0].equation;
 $('compareProgress').textContent=generic?(preview?'Общий итог · авторский просмотр':'Общий итог тренажёра'):`Задачи ${group*3-2}–${group*3} · ${ds[0].seriesName}${preview?' · авторский просмотр':''}`;
 $('compareRows').innerHTML=ds.map((d,i)=>compRow(d,i,generic)).join('');
 const other=groups.find(g=>g!==group);
 const taskRange=g=>`Задачи ${g*3-2}–${g*3}`;
 const observation=generic?'Сравни три варианта условий. Логика решения одна!':'Посмотри: на экране три схемы. Они одинаковые!';
 const invitation=groups.length>1?`Нажми «${taskRange(other)}» и сравни! Ты увидишь: все ${count} решённых тобой задач — по сути, одна и та же задача!`:'Три разных условия, а задача по своей логике одна!';
 $('compareConclusion').innerHTML=`<span>Разные условия — единая логика!</span><small>${observation}</small><small class="compareInvite">${invitation}</small>`;
 const tabs=groups.map(g=>`<button type="button" data-group="${g}" aria-pressed="${group===g}" class="${group===g?'current':g===other?'suggestCompare':''}">${taskRange(g)}</button>`);
 if(generic||st.finished||(preview&&previewLimit===6))tabs.push(`<button type="button" data-group="0" aria-pressed="${generic}" class="${generic?'current':''}">Общий итог</button>`);
 $('compareTabs').innerHTML=tabs.join('');$('compareTabs').querySelectorAll('button').forEach(b=>b.onclick=()=>showComparison(+b.dataset.group,preview,preview?previewLimit:null));
 $('compareSelect').hidden=true;
 $('compareNext').hidden=preview;
 $('compareNext').textContent=generic?'Пройти ещё раз':st.doneTasks.length===BANK.length?'Общий итог':'Следующие задачи';
 $('compareBack').hidden=preview||st.finished||!st.summary;
 $('compareHome').textContent='Главная';
}
function nextComparison(){if(previewOnly){home();return}if(viewGroup===0&&st.finished){groupStates={};st=fresh();st.started=true;render();return}if(st.doneTasks.length===BANK.length){st.finished=true;st.summary=0;save();showFinal();return}const anchor=st.summary||viewGroup||1;const next=Array.from({length:6},(_,j)=>(anchor+j)%6+1).find(g=>!finishedGroups().includes(g));if(next)openGroup(next);else home();}

function tell(t,ok=false){feedback=t;$('feedback').textContent=t;$('feedback').className=ok?'ok':''}
function ready(){switch(st.s){case 0:return true;case 1:return st.selected.length===3;case 2:return st.product;case 3:return st.quantity;case 4:return st.placed.includes('reagent2')&&st.placed.includes('out');case 5:return st.missing;case 6:return ['mass','fraction'].every(k=>st.placed.includes(k));case 7:return st.linked;case 8:return true;default:return false;}}
function advance(){if(!ready())return;active=null;feedback='';if(st.s===8&&!st.doneTasks.includes(st.i))st.doneTasks.push(st.i);if(st.s<8)st.s++;else if((st.i+1)%3===0){st.summary=(st.i+1)/3;save();showComparison(st.summary);return}else if(st.i<BANK.length-1){const i=st.i+1;st=carry(i);}else{st.finished=true;showFinal();return}render()}
function setStep(s){let i=st.i,d=BANK[i];st={...carry(i),i,s,started:true,selected:s>=2?['mass','fraction','reagent2']:[],product:s>=3,quantity:s>=4,placed:s>=7?['reagent2','out','mass','fraction']:s>=5?['reagent2','out']:[],missing:s>=6,derived:s>=8&&!!d.derive,linked:s>=8};active=null;feedback='';render()}
function choosePart(k){if(st.s!==1)return;if(k==='question'){tell('Этот фрагмент — вопрос задачи. Найди то, что дано.');return}if(!st.selected.includes(k))st.selected.push(k);feedback='';render();}
function selectProduct(k){const d=BANK[st.i];if(st.s!==2)return;if(k===d.product){st.product=true;feedback='';render()}else tell('В условии спрашивается о другом продукте реакции.');}
function quantity(k){const d=BANK[st.i];if(st.s!==3)return;if(k===d.outKind){st.quantity=true;feedback='';render()}else tell('Посмотри, какую величину просят определить в условии.');}
function tileClick(k){if(st.placed.includes(k)||performance.now()<ignoreUntil)return;active=active===k?null:k;feedback='';render();}
function targetFor(k){const d=BANK[st.i];return {reagent2:'1m',out:'2'+d.outKind,mass:'newMass',fraction:'newFraction'}[k];}
function drop(k,t){if(!k||st.placed.includes(k))return;if(targetFor(k)!==t){tell('Эта величина относится к другой плашке. Попробуй ещё раз.');return}if((k==='mass'||k==='fraction')&&st.s!==6){tell('Для этой величины пока нет места в знакомой схеме.');return}if((k==='reagent2'||k==='out')&&st.s!==4)return;st.placed.push(k);active=null;feedback='';render()}
const labels={m:'Масса вещества',V:'Объём газа',N:'Число структурных единиц',n:'Химическое количество вещества'};
function clickNode(id){const d=BANK[st.i];if(st.s===5){if(id==='0m'){st.missing=true;feedback='';render()}else {const hint=d.variantType==='solution'?'Зная массу раствора и массовую долю растворённого вещества, какую величину можно определить?':d.variantType==='impurities'?'Зная массу образца и массовую долю примесей, какую величину чистого вещества можно определить?':'Зная массу и формулу кристаллогидрата, какую величину безводной соли можно определить через массовую долю?';tell(hint);}return}if(active)drop(active,id);else if(st.s===4||st.s===6)tell('Сначала выбери плашку с данными, затем её место на схеме.');}
function nodeValueFromTileText(text){let p=text.split(' · ');return p.length>1?p[p.length-1]:''}
function kindClass(k){return k==='core'?'core':k==='m'?'m':k==='V'?'V':k==='N'?'N':'n'}
function outputSymbol(kind,formula){return kind==='m'?`m(${formula})`:kind==='V'?`V(${formula})`:kind==='N'?`N(${formula})`:kind==='n'?`n(${formula})`:'';}
function draw(){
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
  $('graph').querySelectorAll('[data-target]').forEach(b=>b.onclick=()=>clickNode(b.dataset.target));
}
function render(){
  const d=BANK[st.i];$('home').hidden=true;$('work').hidden=false;$('comparison').hidden=true;$('work').classList.toggle('early',st.s<4);$('work').classList.toggle('done',st.s===8);$('work').classList.toggle('largeMap',st.s===4||st.s===5);
  $('series').textContent=`Серия ${d.series} · ${d.seriesName} · ${d.variant}`;
  $('progress').textContent=`Задача ${st.i+1} из ${BANK.length}`;
  if(lastInstruction!==st.i+':'+st.s){$('instruction').textContent=instructions[st.s];$('instruction').style.animation='none';void $('instruction').offsetWidth;$('instruction').style.animation='';lastInstruction=st.i+':'+st.s}
  $('task').innerHTML=d.parts.map(p=>Array.isArray(p)?`<button data-part="${p[0]}" ${st.s!==1?'disabled':''} class="${st.selected.includes(p[0])||p[0]==='question'&&st.quantity?'selected':''}">${p[1]}</button>`:p).join('');
  $('task').querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>choosePart(b.dataset.part));
  $('equation').hidden=st.s<2;
  if(st.s===2){
    $('equation').innerHTML=`${d.reactants} = `+d.products.map(p=>`<button data-product="${p.key}" ${st.product&&p.key===d.product?'style="background:#e1ecd2"':''}>${p.label}</button>`).join(' + ');
    $('equation').querySelectorAll('[data-product]').forEach(b=>b.onclick=()=>selectProduct(b.dataset.product));
  } else $('equation').textContent=d.equation;
  let choices=[];
  if(st.s===3) choices=[['m','Масса вещества'],['V','Объём газа'],['n','Химическое количество вещества'],['N','Число структурных единиц']];
  if(st.s===7){
    if(d.derive && !st.derived) choices=[['yes',d.derive],['no',d.wrongDerive]];
    else if(!st.linked) choices=[['yes',d.formula],['no',d.wrongFormula]];
  }
  $('choices').innerHTML=choices.map(([k,t])=>`<button data-choice="${k}">${t}</button>`).join('');
  $('choices').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(st.s===3)quantity(b.dataset.choice);else if(b.dataset.choice==='yes'){if(d.derive&&!st.derived)st.derived=true;else st.linked=true;feedback='';render()}else tell('Вспомни смысл массовой доли и выбери другую зависимость.');});
  let tiles=d.tiles.filter(t=>st.selected.includes(t[0]));
  const outClass=d.outKind==='m'?'mTile':d.outKind==='V'?'vTile':'nTile';
  const outTextMap={m:`Масса ${d.product} · ?`,V:`Объём ${d.product} · ?`,N:`Число частиц ${d.product} · ?`};
  if(st.quantity) tiles.push(['out',d.outLabel || outTextMap[d.outKind] || `Величина ${d.product} · ?`,outClass]);
  $('tray').innerHTML=st.s>=7?'':tiles.map(([k,t,c])=>`<button data-tile="${k}" class="${c} ${st.placed.includes(k)?'placed':''} ${active===k?'active':''}" ${st.placed.includes(k)||st.s<4?'disabled':''}>${t}</button>`).join('');
  $('tray').querySelectorAll('[data-tile]').forEach(b=>{b.onclick=()=>tileClick(b.dataset.tile);b.onpointerdown=e=>{if(b.disabled||e.button!==0)return;drag={k:b.dataset.tile,x:e.clientX,y:e.clientY,ghost:null};}});
  $('graph').hidden=st.s<4; if(st.s>=4) draw();
  const tail = d.outKind==='m'?d.outFormula:d.outKind==='V'?d.outFormula:d.outKind==='N'?d.outFormula:d.outFormula;
  $('formula').textContent=st.s>=7?(st.linked?[d.derive,d.formula,'n = m / M',tail].filter(Boolean).join('   •   '):st.derived?d.derive:''):'';
  $('feedback').textContent=feedback;
  $('next').disabled=!ready();$('next').textContent=st.s===8?((st.i+1)%3===0?'Сравнить три схемы':'Следующая задача'):'Дальше';
  $('back').disabled=false;
  $('authorTools').hidden=!AUTHOR; if(AUTHOR){$('jumpTask').value=st.i;$('jumpStep').value=st.s;}
  save();
}
window.addEventListener('pointermove',e=>{if(!drag)return;if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7){drag.ghost=document.createElement('div');drag.ghost.className='ghost5';drag.ghost.textContent=$('tray').querySelector(`[data-tile="${drag.k}"]`).textContent;document.body.append(drag.ghost)}if(drag.ghost){e.preventDefault();Object.assign(drag.ghost.style,{left:e.clientX+'px',top:e.clientY+'px'})}},{passive:false});
window.addEventListener('pointerup',e=>{if(!drag)return;let d=drag;drag=null;if(d.ghost){d.ghost.remove();ignoreUntil=performance.now()+400;const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-target]');if(el)drop(d.k,el.dataset.target);else tell('Перенеси плашку на соответствующую величину схемы.')}});
window.addEventListener('pointercancel',()=>{drag?.ghost?.remove();drag=null});
$('start').onclick=()=>{st.started=true;if(st.finished)showFinal();else if(st.summary)showComparison(st.summary);else render()};
$('restart').onclick=()=>{groupStates={};st=fresh();st.started=true;feedback='';active=null;render()};
$('menu').onclick=home; $('next').onclick=advance; $('back').onclick=()=>{if(st.s>0)setStep(st.s-1);else if(st.i%3>0){st.i--;setStep(8)}else home()};
$('compareHome').onclick=home;$('compareNext').onclick=nextComparison;$('compareBack').onclick=()=>{delete st.summary;st.finished=false;setStep(8)};const compareOptions='<option value="0">Общий итог — все серии</option>'+Array.from({length:6},(_,i)=>`<option value="${i+1}">Задачи ${i*3+1}–${i*3+3} · ${BANK[i*3].seriesName}</option>`).join('');$('previewSelect').innerHTML=compareOptions;$('compareSelect').innerHTML=compareOptions;$('previewControls').hidden=!AUTHOR;$('previewOpen').onclick=()=>{const g=+$('previewSelect').value;showComparison(g,true,g||6)};
$('jumpTask').innerHTML=BANK.map((d,i)=>`<option value="${i}">${i+1}. Серия ${d.series} · ${d.variant}</option>`).join('');
$('jumpStep').innerHTML=instructions.map((s,i)=>`<option value="${i}">${i+1}. ${s}</option>`).join('');
$('jump').onclick=()=>{st.i=+$('jumpTask').value;setStep(+$('jumpStep').value)};
updateHomeCards(); home();if(AUTHOR&&location.hash==='#final')showComparison(0,true,6);else if(AUTHOR&&/^#series[1-6]$/.test(location.hash)){const g=+location.hash.slice(-1);showComparison(g,true,g);}
