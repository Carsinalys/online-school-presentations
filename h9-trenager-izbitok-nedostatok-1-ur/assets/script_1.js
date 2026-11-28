
const $=id=>document.getElementById(id),svg=$('svg'),NS='http://www.w3.org/2000/svg';
let active=0, batchMode=false; let scenario=0,stockMg,acid,gas,queueMg,processing=false,finished=false,run=0,drag=null;
const configs=[[3,6],[2,6],[3,4]];
const stockPositions=[[110,425,0],[151,425,0],[192,425,0],[131,388,0],[172,388,0]];
function node(tag,attrs={},txt=''){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(txt)e.textContent=txt;return e}
function group(parent,x,y,rot=0){let g=node('g',{transform:`translate(${x} ${y}) rotate(${rot})`});parent.append(g);return g}
function text(g,x,y,t,size=17,fill='#274958'){g.append(node('text',{x,y,'font-size':size,fill,'text-anchor':'middle','font-weight':'bold'},t))}
function atom(g,x,y,r,label,fill,stroke){g.append(node('circle',{cx:x,cy:y,r,fill,stroke,'stroke-width':1.6}));text(g,x,y+6,label,label.length>2?17:19)}
function mgShape(g){atom(g,0,0,20,'Mg','url(#metal)','#708690')}
function saltPos(i){return [350+i*120,405]}
function acidPos(i){return [325+(i%4)*96,240+Math.floor(i/4)*58]}
function acidShape(g){atom(g,-12,0,13,'H⁺','#fff6e9','#d6ad7e');atom(g,17,0,19,'Cl⁻','#e9f3e7','#8da88c')}
function gasShape(g){atom(g,-13,0,13,'H','#f8fcff','#8eb1c4');atom(g,13,0,13,'H','#f8fcff','#8eb1c4')}
function gasPos(i){return [792+(i%2)*58,151+Math.floor(i/2)*62]}
function saltShape(g){atom(g,0,0,20,'Mg²⁺','#dce5eb','#8298a4');atom(g,-25,28,19,'Cl⁻','#e9f3e7','#8da88c');atom(g,25,28,19,'Cl⁻','#e9f3e7','#8da88c')}
function beakerMgPos(i){const list=[[350,365,0],[470,365,0],[590,365,0],[410,350,0],[530,350,0]];return list[i%list.length]}
function render(){for(const id of ['mag','acid','salt','gas','inBeaker','pileShadow'])$(id).replaceChildren();
  for(let i=0;i<stockMg;i++){
    const [x,y,r]=stockPositions[i];
    let sh=group($('pileShadow'),x+4,y+5,r);sh.append(node('circle',{r:20,fill:'#748892'}));
    let g=group($('mag'),x,y,r);g.classList.add('mg');g.dataset.mg=i;g.setAttribute('tabindex','0');g.setAttribute('role','button');g.setAttribute('aria-label','Перенести кусочек магния в кислоту');mgShape(g);g.addEventListener('pointerdown',startDrag);g.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')){e.preventDefault();sendOneToBeaker()}})
  }
  for(let i=0;i<acid;i++){let g=group($('acid'),...acidPos(i));acidShape(g)}
  for(let i=0;i<gas;i++){let g=group($('gas'),...gasPos(i));gasShape(g);let s=group($('salt'),...saltPos(i));saltShape(s)}
  for(let i=0;i<queueMg;i++){
    const [x,y,r]=beakerMgPos(gas+i+active); let g=group($('inBeaker'),x,y,r); mgShape(g);
  }
  $('magCount').textContent=`Mg: ${stockMg}`;$('acidCount').textContent=gas>0?`HCl: ${acid}   ·   MgCl₂: ${gas}`:`HCl: ${acid}`;$('gasCount').textContent=`H₂: ${gas}`;
  $('add').disabled=stockMg===0;$('addAll').disabled=stockMg===0;
}
function point(e){let p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())}
function startDrag(e){if(drag)return;e.preventDefault();let p=point(e),g=group($('drag'),p.x,p.y);mgShape(g);g.classList.add('ghost');drag={g,id:e.pointerId};svg.setPointerCapture(e.pointerId)}
svg.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;let p=point(e);drag.g.setAttribute('transform',`translate(${p.x} ${p.y})`)})
function endDrag(e){if(!drag||e.pointerId!==drag.id)return;let p=point(e);drag.g.remove();drag=null;if(e.type==='pointerup'&&p.x>=275&&p.x<=675&&p.y>=115&&p.y<=465)sendOneToBeaker()}
svg.addEventListener('pointerup',endDrag);svg.addEventListener('pointercancel',endDrag);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const processTexts=['Ионы H⁺ взаимодействуют с магнием.','Атом Mg превращается в ион Mg²⁺.\nДва иона H⁺ образуют молекулу H₂.','Водород выделяется.\nMgCl₂ остаётся в растворе в виде ионов.'];
function clearProcessHighlight(){for(const item of $('processLog').children)item.classList.remove('active-process');}
function revealProcess(index){const log=$('processLog');clearProcessHighlight();if(log.children.length<=index){const item=document.createElement('li');item.textContent=processTexts[index];log.append(item);}log.children[index].classList.add('active-process');}
function updateStatus(){if(!finished)$('status').textContent='';}
function sendOneToBeaker(){if(stockMg<=0)return; stockMg--; queueMg++; render(); updateStatus(); if(!processing&&!finished)processQueue(); }
function sendAllToBeaker(){if(stockMg<=0)return; batchMode=true; queueMg+=stockMg; stockMg=0; render(); if(!processing&&!finished)processQueue();}
async function processQueue(){if(processing||finished)return; const runToken=run; processing=true; while(queueMg>0 && acid>=2 && runToken===run){
    const count=batchMode?Math.min(queueMg,Math.floor(acid/2)):1;
    const firstGas=gas, oldAcid=acid;
    acid-=2*count; queueMg-=count; active=count; render();
    const layer=$('fx');
    function particle(px,py,r,label,fill,stroke){const g=group(layer,px,py);atom(g,0,0,r,label,fill,stroke);return {g,x:px,y:py,label:g.lastChild};}
    function move(p,xx,yy,t){p.g.setAttribute('transform',`translate(${p.x+(xx-p.x)*t} ${p.y+(yy-p.y)*t})`);}
    function settle(p,xx,yy){p.x=xx;p.y=yy;move(p,xx,yy,1);}
    const groups=Array.from({length:count},(_,i)=>{
      const [x,y]=beakerMgPos(firstGas+i),[sx,sy]=saltPos(firstGas+i),[gx,gy]=gasPos(firstGas+i);
      const [ax,ay]=acidPos(oldAcid-2-2*i),[bx,by]=acidPos(oldAcid-1-2*i);
      const mg=particle(x,y,20,'Mg','url(#metal)','#708690');
      const h1=particle(ax-12,ay,13,'H⁺','#fff6e9','#d6ad7e'),c1=particle(ax+17,ay,19,'Cl⁻','#e9f3e7','#8da88c');
      const h2=particle(bx-12,by,13,'H⁺','#fff6e9','#d6ad7e'),c2=particle(bx+17,by,19,'Cl⁻','#e9f3e7','#8da88c');
      return {mg,h1,h2,c1,c2,sx,sy,gx,gy,cx:sx,cy:365,clLeft:Math.max(300,sx-48),clRight:Math.min(650,sx+48)};
    });
    function phase(ms,fn){ms*=firstGas===0?1:0.8;return new Promise(resolve=>{let start=null;function frame(now){if(runToken!==run){resolve(false);return;}if(start===null)start=now;let t=Math.min(1,(now-start)/ms);fn(t*t*(3-2*t),t);if(t<1)requestAnimationFrame(frame);else resolve(true);}requestAnimationFrame(frame);});}
    revealProcess(0);
    if(!await phase(1800,t=>{for(const {mg,h1,h2,c1,c2,cx,cy,clLeft,clRight} of groups){move(mg,cx,cy,t);move(h1,cx-33,cy-40,t);move(c1,clLeft,cy,t);move(h2,cx+33,cy-40,t);move(c2,clRight,cy,t);}}))return;
    for(const {mg,h1,h2,c1,c2,cx,cy,clLeft,clRight} of groups){settle(mg,cx,cy);settle(h1,cx-33,cy-40);settle(c1,clLeft,cy);settle(h2,cx+33,cy-40);settle(c2,clRight,cy);}
    revealProcess(1);
    if(!await phase(2400,(t,raw)=>{for(const {mg,h1,h2,c1,c2,cx,cy,sx,sy} of groups){move(mg,sx,sy,t);move(c1,sx-25,sy+28,t);move(c2,sx+25,sy+28,t);move(h1,cx-13,cy-78,t);move(h2,cx+13,cy-78,t);if(raw>=.5){mg.label.textContent='Mg²⁺';h1.label.textContent='H';h2.label.textContent='H';}}}))return;
    for(const {mg,h1,h2,c1,c2,cx,cy,sx,sy} of groups){settle(mg,sx,sy);settle(c1,sx-25,sy+28);settle(c2,sx+25,sy+28);settle(h1,cx-13,cy-78);settle(h2,cx+13,cy-78);}
    revealProcess(2);
    if(!await phase(2200,t=>{for(const {h1,h2,cx,cy,gx,gy} of groups){let u=t<.55?t/.55:1,v=t<.55?0:(t-.55)/.45;let xx=cx+(gx-cx)*v,yy=(cy-78)+(135-(cy-78))*u+(gy-135)*v;h1.g.setAttribute('transform',`translate(${xx-13} ${yy})`);h2.g.setAttribute('transform',`translate(${xx+13} ${yy})`);}}))return;
    if(runToken!==run)return;
    for(const {mg,h1,h2,c1,c2} of groups)for(const p of [mg,h1,h2,c1,c2])p.g.remove(); active=0; clearProcessHighlight(); gas+=count; render();
    await wait(firstGas===0?1500:900); if(runToken!==run)return;
  }
  processing=false;
  if(acid<2 && queueMg>0){finished=true; $('status').textContent='Хлороводород израсходован. Реакция прекратилась.'; render(); showResult(); return;}
  if(stockMg===0 && queueMg===0){finished=true; $('status').textContent='Реакция завершилась. '+(acid>0?'Магний закончился.':'Оба вещества израсходованы полностью.'); render(); showResult(); return;}
  if(queueMg===0 && stockMg>0 && acid<2){finished=true; $('status').textContent='Хлороводород израсходован. Реакция прекратилась.'; render(); showResult(); return;}
  updateStatus(); render();}
function showResult(){$('result').hidden=false;$('question').textContent='Какое исходное вещество осталось после реакции?';$('choices').replaceChildren();for(const label of ['Магний','Хлороводород','Ни одно']){let b=document.createElement('button');b.textContent=label;b.onclick=()=>{let acidLeft=acid>0, mgLeft=(stockMg+queueMg)>0; let correct = mgLeft? 'Магний' : (acidLeft? 'Хлороводород':'Ни одно'); let ok=label===correct; b.className=ok?'good':'bad'; $('feedback').textContent= ok ? (correct==='Магний' ? 'Верно!' : correct==='Хлороводород' ? 'Верно!' : 'Верно! Оба вещества израсходовались полностью.') : 'Посмотри на остатки в стакане и попробуй ещё раз.'; if(ok){$('meaning').hidden=false; $('feedback').textContent='Верно!'; $('excessLabel').textContent=correct==='Магний'?'Магний взят в избытке':correct==='Хлороводород'?'HCl взят в избытке':''; if(acid===0) $('acidTitle').textContent='Хлорид магния'; else $('acidTitle').textContent='HCl и MgCl₂';}}; $('choices').append(b)}}
function reset(){$('labTitle').innerHTML=(scenario===0?'Опыт 1. ':('А если так? Опыт '+(scenario+1)+'. '))+'Перенеси магний в кислоту.';$('excessLabel').textContent='';$('acidTitle').textContent='Соляная кислота';$('processLog').replaceChildren();$('status').textContent='';active=0;batchMode=false;run++; window.runToken=run; processing=false; finished=false; drag=null; [stockMg,acid]=configs[scenario]; gas=0; queueMg=0; $('fx').replaceChildren(); $('drag').replaceChildren(); $('result').hidden=true; $('meaning').hidden=true; $('feedback').textContent=''; render(); updateStatus()}
$('add').onclick=sendOneToBeaker; $('addAll').onclick=sendAllToBeaker; $('reset').onclick=reset; $('other').onclick=()=>{scenario=1-scenario; reset()}; reset();

function fit(){document.documentElement.style.setProperty('--s',Math.min(innerWidth/1600,innerHeight/900))}addEventListener('resize',fit);fit();let current=1;function slide(n){current=n;$('title').textContent=['Избыток и недостаток','К чему это привело?','В чём причина?','Как это можно узнать без рисунков?'][n-1];$('draw').toggleAttribute('hidden',n===4);$('first').hidden=n!==1;$('next').hidden=n!==1;$('compare').hidden=n!==2;$('reason').hidden=n!==3;$('theoryNext').hidden=n!==3;$('theory').hidden=n!==4;$('note').hidden=n===4;$('practiceStart').hidden=n!==4;$('back').hidden=false;$('back').textContent=n===1?'К опытам':'Назад';} $('next').onclick=()=>slide(2);$('back').onclick=()=>{if(current===1){show('lab');scenario=2;reset()}else slide(current-1)};$('ask').onclick=()=>slide(3);$('theoryNext').onclick=()=>slide(4);slide(1);
function show(id){for(const k of ['intro','lab','explain','practice','bank','finishScreen'])$(k).hidden=k!==id;}function home(){reset();show('intro')}function start(){scenario=0;reset();show('lab')}function openExplanation(){reset();slide(1);show('explain')} $('nextLab').onclick=()=>{if(scenario<2){scenario++;reset()}else openExplanation()};function scaleMIR(){document.documentElement.style.setProperty('--scale',Math.min(innerWidth/1600,innerHeight/900))}addEventListener('resize',scaleMIR);scaleMIR();