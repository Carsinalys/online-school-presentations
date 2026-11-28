const $=id=>document.getElementById(id);
const labels={m:'Масса вещества',V:'Объём газа',N:'Число структурных единиц',n:'Химическое количество вещества'};
const st={sel:[null,null,null]};
function scale(){let z=Math.min(innerWidth/1600,innerHeight/900),e=$('mapSlide'); e.style.left=(innerWidth-1600*z)/2+'px';e.style.top=(innerHeight-900*z)/2+'px';e.style.transformOrigin='top left';e.style.transform=`scale(${z})`}
addEventListener('resize',scale);
function formula(k,i,out=false){
 let x=['₁','₂','₃'][i],f={m:'M'+x,V:'V<sub>m</sub>',N:'N<sub>A</sub>'}[k];
 if(k==='n'||!k)return '';
 let expr=out?`<span class="formulaPart">${k}${x} = n${x} · <span>${f}</span></span>`:`<span class="formulaPart">n${x} = <span class="frac"><span>${k}${x}</span><span>${f}</span></span></span>`;
 let constant=k==='V'?'<span class="formulaConstant">V<sub>m</sub> = 22,4 дм³/моль<br>(н. у.)</span>':k==='N'?'<span class="formulaConstant">N<sub>A</sub> = 6,02 · 10²³ моль⁻¹</span>':'';
 return `<div class="localFormula formula-${i}" aria-label="Формула расчёта">${expr}${constant}</div>`;
}
function drawHint(){let sel=st.sel,full=sel.every(Boolean),g=$('hintGraph'),nodes=[],edges=[],P={};const pos=(id,x,y,w,h)=>P[id]=[x,y,w,h];
 for(let j=0;j<2;j++){let t=j*224-(j===0?10:0);['m','V','N'].forEach((k,i)=>pos(j+k,8,38+t+i*66,224,65));pos(j+'n',306,86+t,220,96)}
 pos('cmp',558,194,185,106);pos('lim',758,194,176,106);pos('sto',949,194,157,106);pos('2n',1122,198,174,98);['m','V','N'].forEach((k,i)=>pos('2'+k,1324,112+i*100,176,72));
 function node(id,k,text,sym,group=null){let [x,y,w,h]=P[id],selected=group!==null&&sel[group]===k,active=group===null||k==='n'||selected,dim=full&&!active;let cl=`mapNode ${k} ${selected?'chosen':''} ${dim?'dim':''}`;let style=`left:${x}px;top:${y}px;width:${w}px;height:${h}px`;let inner=`<span>${text}</span>${sym?`<b>${sym}</b>`:''}`;nodes.push(group===null?`<div class="${cl}" style="${style}">${inner}</div>`:`<button type="button" class="${cl}" style="${style}" data-g="${group}" data-k="${k}" aria-pressed="${selected}" aria-label="${['Первое вещество','Второе вещество','Продукт реакции'][group]}: ${labels[k]}">${inner}</button>`)}
 function edge(a,b,on,mid=null){let [x,y,w,h]=P[a],[u,v,z,t]=P[b],x1=x+w,y1=y+h/2,x2=u,y2=v+t/2,m=mid??(x1+x2)/2;edges.push(`<path d="M${x1} ${y1} H${m} V${y2} H${x2-5}" class="${on?'routeOn':full?'routeDim':'routeOff'}" marker-end="url(#${on?'red':'grey'})"/>`)}
 for(let j=0;j<2;j++){let sub=['₁','₂'][j];for(let k of ['m','V','N']){node(j+k,k,labels[k],k+sub,j);edge(j+k,j+'n',full&&sel[j]===k)}node(j+'n','n',labels.n,'n'+sub,j);edge(j+'n','cmp',full,542)}
 node('cmp','core','Сопоставление химических количеств с коэффициентами уравнения','');node('lim','core','Определение избытка и недостатка','');node('sto','core','По уравнению реакции','');node('2n','n',labels.n,'n₃',2);edge('cmp','lim',full);edge('lim','sto',full);edge('sto','2n',full);for(let k of ['m','V','N']){node('2'+k,k,labels[k],k+'₃',2);edge('2n','2'+k,full&&sel[2]===k)}
 // Each branch is clickable even after the route is drawn.
 g.innerHTML=`<svg viewBox="0 0 1508 520" aria-hidden="true"><defs><marker id="grey" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="#899a90"/></marker><marker id="red" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="#d52232"/></marker></defs><rect x="284" y="78" width="1021" height="330" rx="14" class="coreFrame"/>${edges.sort((a,b)=>Number(a.includes('routeOn'))-Number(b.includes('routeOn'))).join('')}</svg><span class="groupLabel" style="left:8px;top:0px">1-е вещество</span><span class="groupLabel" style="left:8px;top:228px">2-е вещество</span><span class="groupLabel" style="left:1280px;top:42px;width:228px;text-align:center">Продукт реакции</span>${nodes.join('')}${full?sel.map((k,i)=>formula(k,i,i===2)).join(''):''}`;
 g.querySelectorAll('button').forEach(b=>b.onclick=()=>{let i=+b.dataset.g;st.sel[i]=st.sel[i]===b.dataset.k?null:b.dataset.k;drawHint();g.querySelector(`button[data-g="${i}"][data-k="${b.dataset.k}"]`)?.focus({preventScroll:true})});$('hintMessage').textContent=full?'Логическая цепочка построена! По ней можно выполнить расчёты.':'Выбери по одной величине для каждого реагента и продукта реакции.';if(full&&sel.every(k=>k==='n'))$('hintMessage').textContent='Все три величины — химические количества веществ. Дополнительные преобразования не нужны.'; $('selectionStatus').textContent=`Выбрано величин: ${sel.filter(Boolean).length} из 3`;
}

$('clearHint').onclick=()=>{st.sel=[null,null,null];drawHint()};
scale();drawHint();
