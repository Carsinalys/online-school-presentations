const $=id=>document.getElementById(id);
const modes=[['solution','Растворы'],['impurities','Вещества с примесями'],['hydrate','Кристаллогидраты']];
const st={mode:'solution',out:null};
function scale(){let z=Math.min(innerWidth/1600,innerHeight/900),e=$('mapSlide');e.style.left=(innerWidth-1600*z)/2+'px';e.style.top=(innerHeight-900*z)/2+'px';e.style.transformOrigin='top left';e.style.transform=`scale(${z})`}
addEventListener('resize',scale);
const frac=(a,b)=>`<span class="frac"><span>${a}</span><span>${b}</span></span>`;
function draw(){const g=$('hintGraph'),full=!!st.out,P={},nodes=[],edges=[],extras=[],frames=[];
const pos=(id,x,y,w,h)=>P[id]=[x,y,w,h];
function node(id,k,label,sym,{choice=null,chosen=false,dim=false}={}){let [x,y,w,h]=P[id],cls=`mapNode ${k}${chosen?' chosen':''}${dim?' dim':''}`,style=`left:${x}px;top:${y}px;width:${w}px;height:${h}px`,inner=`<span>${label}</span>${sym?`<b>${sym}</b>`:''}`;nodes.push(choice===null?`<div class="${cls}" style="${style}">${inner}</div>`:`<button type="button" class="${cls}" style="${style}" data-out="${choice}" aria-pressed="${chosen}">${inner}</button>`)}
function edge(a,b,on=true,mid=null){let [x,y,w,h]=P[a],[u,v,z,t]=P[b],x1=x+w,y1=y+h/2,x2=u,y2=v+t/2,m=mid??(x1+x2)/2;edges.push(`<path d="M${x1} ${y1} H${m} V${y2} H${x2-5}" class="${on?'routeOn':full?'routeDim':'routeOff'}" marker-end="url(#${on?'red':'grey'})"/>`)}
function formula(x,y,w,expr,constant='',size=22){extras.push(`<div class="localFormula" style="left:${x}px;top:${y}px;width:${w}px;font-size:${size}px"><div class="line">${expr}</div>${constant?`<div class="constant">${constant}</div>`:''}</div>`)}
const d={solution:{mass:'Масса раствора',ms:'m(раствора)',omega:'Массовая доля вещества',input:'',der:''},impurities:{mass:'Масса образца',ms:'m(образца)',omega:'Массовая доля чистого вещества',input:'Массовая доля примесей',inputSym:'ω(примесей)',der:'ω₁ = 1 − ω(примесей)'},hydrate:{mass:'Масса кристаллогидрата',ms:'m(кристаллогидрата)',omega:'Массовая доля безводной соли',input:'Формула кристаллогидрата',inputSym:'',der:`ω₁ = ${frac('M(безводной соли)','M(кристаллогидрата)')}`}}[st.mode];
extras.push(`<div class="modeBar stageModes" style="left:0;top:0" role="group" aria-label="Тип задачи">${modes.map(([id,label])=>`<button type="button" data-mode="${id}" class="${st.mode===id?'active':''}" aria-pressed="${st.mode===id}">${label}</button>`).join('')}</div>`);
extras.push('<span class="groupLabel" style="left:8px;top:65px">1-е вещество</span><span class="groupLabel" style="left:247px;top:365px">2-е вещество</span><span class="groupLabel" style="left:1322px;top:154px;width:186px;text-align:center">Продукт реакции</span>');
frames.push('<rect class="outerFrame" x="0" y="95" width="431" height="254" rx="12"/>');
pos('whole',8,102,213,71);pos('omega',8,d.input?257:196,213,72);pos('m1',247,150,173,96);pos('n1',454,150,174,96);pos('m2',247,400,173,82);pos('n2',454,394,174,94);
node('whole','m',d.mass,st.mode==='hydrate'?`<span style="font-size:15px;white-space:nowrap">${d.ms}</span>`:d.ms);node('omega','omega',d.omega,'ω₁');node('m1','m','Масса вещества','m₁');node('n1','n','Химическое количество вещества','n₁');node('m2','m','Масса вещества','m₂');node('n2','n','Химическое количество вещества','n₂');
if(d.input){pos('input',8,181,213,61);node('input',st.mode==='hydrate'?'core':'omega',d.input,d.inputSym);edges.push('<path d="M114.5 242 V252" class="routeOn" marker-end="url(#red)"/>');formula(0,350,230,d.der,'',st.mode==='hydrate'?16:18)}
edge('whole','m1',true,234);edge('omega','m1',true,234);edge('m1','n1');edge('m2','n2');
formula(242,260,184,`m₁ = ${d.ms}<br> · ω₁`,'',st.mode==='hydrate'?15:17);formula(454,260,174,`n₁ = ${frac('m₁','M₁')}`);formula(454,500,174,`n₂ = ${frac('m₂','M₂')}`);
pos('cmp',650,260,169,103);pos('lim',834,260,149,103);pos('sto',998,260,136,103);pos('n3',1149,260,162,103);
node('cmp','core','Сопоставление химических количеств с коэффициентами уравнения','');node('lim','core','Определение избытка и недостатка','');node('sto','core','По уравнению реакции','');node('n3','n','Химическое количество вещества','n₃');edge('n1','cmp',true,639);edge('n2','cmp',true,639);edge('cmp','lim');edge('lim','sto');edge('sto','n3');
pos('outm',1328,220,180,78);pos('outV',1328,325,180,78);node('outm','m','Масса вещества','m₃',{choice:'m',chosen:st.out==='m',dim:full&&st.out!=='m'});node('outV','V','Объём газа (н. у.)','V₃',{choice:'V',chosen:st.out==='V',dim:full&&st.out!=='V'});edge('n3','outm',st.out==='m');edge('n3','outV',st.out==='V');
if(st.out==='m')formula(1290,430,218,'m₃ = n₃ · M₃');if(st.out==='V')formula(1260,430,248,'V₃ = n₃ · V<sub>m</sub>','V<sub>m</sub> = 22,4 дм³/моль (н. у.)');
g.innerHTML=`<svg viewBox="0 0 1508 600" aria-hidden="true"><defs><marker id="grey" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="#899a90"/></marker><marker id="red" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="#d52232"/></marker></defs><rect x="443" y="126" width="876" height="430" rx="14" class="coreFrame"/>${frames.join('')}${edges.sort((a,b)=>Number(a.includes('routeOn'))-Number(b.includes('routeOn'))).join('')}</svg>${nodes.join('')}${extras.join('')}`;
g.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{st.mode=b.dataset.mode;draw();g.querySelector(`[data-mode="${st.mode}"]`)?.focus({preventScroll:true})});
g.querySelectorAll('[data-out]').forEach(b=>b.onclick=()=>{let k=b.dataset.out;st.out=st.out===k?null:k;draw();g.querySelector(`[data-out="${k}"]`)?.focus({preventScroll:true})});
$('hintMessage').textContent=full?'Логическая цепочка построена! По ней можно выполнить расчёты.':'Выбери массу или объём газа в правой части схемы.';
$('selectionStatus').textContent=full?'Тип задачи и искомая величина выбраны.':'Тип задачи выбран. Осталось выбрать искомую величину.';
}
$('clearHint').onclick=()=>{st.mode='solution';st.out=null;draw()};scale();draw();