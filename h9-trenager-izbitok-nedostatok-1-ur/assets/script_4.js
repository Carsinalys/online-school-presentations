
const bank=$('bank');bank.prepend($('practice').querySelector('.mir-watermark').cloneNode(true),$('practice').querySelector('.mir-brand').cloneNode(true));
// [equation, reactants, coefficients, amounts, product, coefficient]
const bankData=[
['1Fe + 1S = 1FeS','Fe','S',1,1,5,3,'FeS',1],
['2Mg + 1O₂ = 2MgO','Mg','O₂',2,1,3,2,'MgO',2],
['1Zn + 2HCl = 1ZnCl₂ + 1H₂↑','Zn','HCl',1,2,4,6,'H₂',1],
['2Na + 2H₂O = 2NaOH + 1H₂↑','Na','H₂O',2,2,4,4,'H₂',1],
['1N₂ + 3H₂ = 2NH₃','N₂','H₂',1,3,2,6,'NH₃',2],
['3Mg + 1N₂ = 1Mg₃N₂','Mg','N₂',3,1,6,3,'Mg₃N₂',1],
['2Al + 3Cl₂ = 2AlCl₃','Al','Cl₂',2,3,4,9,'AlCl₃',2],
['3BaCl₂ + 2Na₃PO₄ = 1Ba₃(PO₄)₂↓ + 6NaCl','BaCl₂','Na₃PO₄',3,2,9,4,'Ba₃(PO₄)₂',1],
['4Al + 3O₂ = 2Al₂O₃','Al','O₂',4,3,8,6,'Al₂O₃',2],
['3Fe + 4H₂O(пар) = 1Fe₃O₄ + 4H₂↑ (t°)','Fe','H₂O',3,4,9,8,'H₂',4]
];
const ids=bankData.map((_,i)=>String(i+1));const progress=MIRProgress.create({id:'mir-izbytok-bank',version:'6',taskIds:ids,onWarning:msg=>$('progressWarning').textContent=msg});let bi=0,bq=0,answered=false,restoring=false;
const fmt=n=>String(Math.round(n*1000)/1000).replace('.',',');
function numeric(n){return [...new Set([n,n+1,n+2,n===0?3:n/2])].map(x=>fmt(x)+' моль')}
function questions(i){
 const [eq,a,b,ca,cb,na,nb,product,cp]=bankData[i],r=Math.min(na/ca,nb/cb),leftA=na-r*ca,leftB=nb-r*cb;
 const equal=Math.abs(na/ca-nb/cb)<1e-9,lim=equal?'Ни одного':na/ca<nb/cb?a:b,exc=equal?'Ни одного':lim===a?b:a;
 const num=(q,n,given='')=>({q,o:numeric(n),a:fmt(n)+' моль',given});
 const pair=(x,y)=>`${fmt(x)} моль ${a} и ${fmt(y)} моль ${b}`;
 const correct=pair(ca,cb), pairs=[correct,pair(cb,ca),pair(ca,cb+1),pair(ca+1,cb),pair(ca,cb+2)];
 const k=2+i%3, j=3+i%2;
 const given=`Взяли <b>${fmt(na)} моль ${a}</b> и <b>${fmt(nb)} моль ${b}</b>.`;
 const missing=equal?0:lim===a?nb*ca/cb-na:na*cb/ca-nb;
 const needed=lim===a?nb*ca/cb:na*cb/ca, have=lim===a?na:nb;
 const productGiven=equal?given:`Взяли <b class="${exc===a?'excess-cut':''}">${fmt(na)} моль ${a}</b> и <b class="${exc===b?'excess-cut':''}">${fmt(nb)} моль ${b}</b>.`;
 const productCalc=lim===b?`${fmt(nb)} · ${cp} / ${cb}`:`${fmt(na)} · ${cp} / ${ca}`;
 const explain=(x,t)=>({...x,explanation:t});
 const needB=na*cb/ca,needA=nb*ca/cb;
 const compare=lim===a?`Для полного расходования ${fmt(nb)} моль ${b} нужно ${fmt(needA)} моль ${a}, а есть ${fmt(na)} моль.`:lim===b?`Для полного расходования ${fmt(na)} моль ${a} нужно ${fmt(needB)} моль ${b}, а есть ${fmt(nb)} моль.`:`Для ${fmt(na)} моль ${a} требуется ровно ${fmt(nb)} моль ${b}.`;
 return [
 {q:'Какие химические количества реагентов непосредственно соответствуют коэффициентам уравнения?',o:[...new Set(pairs)].slice(0,4),a:correct,given:'',explanation:`Коэффициенты перед ${a} и ${b} равны ${ca} и ${cb}. Поэтому вещества могут прореагировать только в соотношении ${ca} : ${cb}.`},
 explain(num(`Если взять ${fmt(ca*k)} моль ${a}, сколько моль ${b} потребуется для полного взаимодействия?`,cb*k,`Дано: <b>${fmt(ca*k)} моль ${a}</b>`),`На ${ca} моль ${a} требуется ${cb} моль ${b}. Поэтому n(${b}) = ${fmt(ca*k)} · ${cb} / ${ca} = ${fmt(cb*k)} моль.`),
 explain(num(`Если взять ${fmt(cb*j)} моль ${b}, сколько моль ${a} потребуется для полного взаимодействия?`,ca*j,`Дано: <b>${fmt(cb*j)} моль ${b}</b>`),`На ${cb} моль ${b} требуется ${ca} моль ${a}. Поэтому n(${a}) = ${fmt(cb*j)} · ${ca} / ${cb} = ${fmt(ca*j)} моль.`),
 {q:'Какое вещество взято в избытке?',o:[a,b,'Ни одного'],a:exc,given,explanation:equal?compare+' Оба реагента расходуются полностью.':compare+` Поэтому ${exc} взято в избытке.`},
 explain(num(equal?'Какое химическое количество исходных веществ останется после реакции?':`Какое химическое количество ${exc} останется после реакции?`,equal?0:exc===a?leftA:leftB,given),equal?compare+' Остаток равен 0 моль.':`Полностью расходуется ${fmt(lim===a?na:nb)} моль ${lim}. При этом прореагирует ${fmt(exc===a?r*ca:r*cb)} моль ${exc}. Остаток: ${fmt(exc===a?na:nb)} − ${fmt(exc===a?r*ca:r*cb)} = ${fmt(exc===a?leftA:leftB)} моль.`),
 {q:'Какого вещества не хватит для полного расходования другого реагента?',o:[a,b,'Ни одного'],a:lim,given,explanation:equal?compare+' Недостатка нет.':compare+` Следовательно, не хватает ${lim}.`},
 ...(!equal?[{...num(`Какого химического количества ${lim} не хватает для полного расходования ${exc}?`,missing,given),explanation:compare,calc:`n(недост. ${lim}) = ${fmt(needed)} − ${fmt(have)} = ${fmt(missing)} моль`}]:[]),
 {...num(`Какое химическое количество ${product} образуется?`,r*cp,productGiven),explanation:equal?`Оба реагента расходуются полностью. Рассчитываем по ${a}: на ${ca} моль ${a} образуется ${cp} моль ${product}.`:`Расчёт проводим по ${lim}, взятому в недостатке. На ${lim===a?ca:cb} моль ${lim} образуется ${cp} моль ${product}.`,calc:`n(${product}) = ${productCalc} = ${fmt(r*cp)} моль`}
 ];
}
function saveBank(){if(restoring)return;progress.save({screen:'task',taskId:ids[bi],step:bq,data:{answered}});if(bq>=questions(bi).length)progress.complete(ids[bi]);navBank()}
function navBank(){progress.renderNav($('bankNums'),state=>restorePosition(state.position));$('bankLabel').textContent=`Задача ${bi+1} из ${ids.length}`}
function renderBank(){const [eq,a,b,ca,cb,na,nb]=bankData[bi],qs=questions(bi),q=qs[bq];$('bankEq').textContent=eq;$('bankEq').style.fontSize=eq.length>38?'48px':'';$('bankGiven').innerHTML=q?.given||'';$('bankChoices').replaceChildren();$('bankChoices').classList.toggle('pairOptions',bq===0);$('bankFeedback').textContent='';$('bankFeedback').classList.remove('solution','solution-wrong');$('bankNext').hidden=true;$('bankQuestion').classList.remove('writing');if(!q){saveBank();$('bankQuestion').textContent='Задача выполнена!';$('bankNext').textContent=progress.snapshot().tasks.every(t=>t.done)?'Завершить тренировку':'Следующая задача';$('bankNext').hidden=false;return}$('bankQuestion').textContent=q.q;void $('bankQuestion').offsetWidth;$('bankQuestion').classList.add('writing');$('bankNext').textContent='Дальше';const opts=[...q.o];for(let j=opts.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[opts[j],opts[k]]=[opts[k],opts[j]]}for(const v of opts){const btn=document.createElement('button');btn.textContent=v;btn.onclick=()=>{if(v!==q.a){btn.className='bad';$('bankFeedback').classList.add('solution','solution-wrong');$('bankFeedback').textContent='Разберёмся. '+q.explanation+(q.calc?' '+q.calc:'')+' Правильный ответ: '+q.a+'.';$('bankFeedback').style.color='#8b3036';return}answered=true;for(const x of $('bankChoices').children)x.disabled=true;btn.className='good';$('bankFeedback').style.color='#246a54';$('bankFeedback').classList.remove('solution-wrong');$('bankFeedback').classList.add('solution');$('bankFeedback').textContent='Верно! '+q.explanation+(q.calc?' '+q.calc: '');$('bankNext').hidden=false;saveBank()};$('bankChoices').append(btn)}if(answered){[...$('bankChoices').children].find(x=>x.textContent===q.a)?.click()}saveBank()}
function openBank(){const st=progress.snapshot();if(st.tasks.every(t=>t.done)){showFinish();return;}const t=st.tasks.find(t=>!t.done)||st.tasks[0];restorePosition({screen:'task',taskId:t.id,step:t.step,data:t.data})}
$('bankNext').onclick=()=>{if(bq>=questions(bi).length){const tasks=progress.snapshot().tasks;const pending=tasks.slice(bi+1).find(t=>!t.done)||tasks.find(t=>!t.done);if(pending)restorePosition({screen:'task',taskId:pending.id,step:pending.step,data:pending.data});else showFinish();return}bq++;answered=false;renderBank()};
const theoryRender=renderPractice;renderPractice=function(){theoryRender();if(pi>=practiceSteps.length){$('practiceNext').textContent='К задачам';$('practiceNext').hidden=false}else $('practiceNext').textContent='Дальше';queueMicrotask(saveTheory)};$('practiceNext').onclick=()=>{if(pi>=practiceSteps.length){openBank();return}pi++;renderPractice()};
function saveTheory(){if(restoring||!$('bank').hidden)return;let screen=['lab','explain','practice'].find(k=>!$(k).hidden);if(!screen)return;let data={},step=0;if(screen==='practice'){step=pi;data.answered=pi<practiceSteps.length&&!$('practiceNext').hidden}else if(screen==='explain')step=current;else{step=scenario;data.completed=finished&&!$('meaning').hidden}progress.save({screen,taskId:null,step,data})}
function restorePosition(pos){restoring=true;try{if(pos.screen==='finish'){showFinish()}else if(pos.screen==='task'){bi=Math.max(0,ids.indexOf(pos.taskId));bq=Math.min(pos.step,questions(bi).length);answered=!!pos.data.answered;show('bank');renderBank()}else if(pos.screen==='practice'){pi=Math.min(pos.step,practiceSteps.length);$('knownRows').replaceChildren();$('ratioLine').hidden=pi===0;for(let j=pi>=4?4:1;j<pi&&pi<7;j++){const row=practiceSteps[j]?.row;if(row)addKnown(...row)}show('practice');renderPractice();if(pos.data.answered&&pi<practiceSteps.length){const correct=practiceSteps[pi].o[practiceSteps[pi].a];[...$('taskOptions').children].find(b=>b.textContent===correct)?.click()}}else if(pos.screen==='explain'){show('explain');slide(Math.max(1,Math.min(4,pos.step)))}else if(pos.screen==='lab'){scenario=Math.min(2,pos.step);reset();show('lab');if(pos.data.completed){const [m,h]=configs[scenario];gas=Math.min(m,h/2);stockMg=0;queueMg=m-gas;acid=h-2*gas;finished=true;render();for(let i=0;i<3;i++)revealProcess(i);showResult();let correct=queueMg?'Магний':acid?'Хлороводород':'Ни одно';[...$('choices').children].find(b=>b.textContent===correct)?.click()}}else show('intro')}finally{restoring=false}if(pos.screen==='task')saveBank();else saveTheory()}
const origShow=show;show=function(id){origShow(id);if(id!=='intro'&&id!=='bank')queueMicrotask(saveTheory)};const origSlide=slide;slide=function(n){origSlide(n);queueMicrotask(saveTheory)};document.addEventListener('click',e=>{if(e.target.closest('button'))queueMicrotask(saveTheory)});
$('finishScreen').prepend($('practice').querySelector('.mir-watermark').cloneNode(true),$('practice').querySelector('.mir-brand').cloneNode(true));
function showFinish(){show('finishScreen');progress.save({screen:'finish',taskId:null,step:0,data:{}})}
function restartTraining(){progress.restart();home()}
const stored=progress.restore();if(stored){const p=stored.position;$('resumeLabel').textContent=p.screen==='finish'?'Тренировка завершена':p.screen==='task'?`Задача ${p.taskId} · ${p.step>=questions(Number(p.taskId)-1).length?'выполнена':'вопрос '+(p.step+1)}`:p.screen==='practice'?`Разбор примера · шаг ${p.step+1}`:p.screen==='lab'?`Опыт ${p.step+1}`:`Объяснения · слайд ${p.step}`;$('resumeDialog').hidden=false}$('resumeContinue').onclick=()=>{$('resumeDialog').hidden=true;const st=progress.restore();if(st)restorePosition(st.position)};$('resumeRestart').onclick=()=>{progress.restart();$('resumeDialog').hidden=true;home()};
