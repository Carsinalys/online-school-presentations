
'use strict';const $=id=>document.getElementById(id);const D=78, starts=[0,17,37,47,59,68];let t=0,playing=false,last=0;const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,f)=>a+(b-a)*f,smooth=x=>{x=clamp(x);return x*x*(3-2*x)},f=(t,a,b)=>clamp((t-a)/(b-a)),sf=(t,a,b)=>smooth(f(t,a,b));
function scale(){let z=Math.min(innerWidth/1600,innerHeight/900);Object.assign($('slide').style,{left:(innerWidth-1600*z)/2+'px',top:(innerHeight-900*z)/2+'px',transform:`scale(${z})`})}addEventListener('resize',scale);scale();
function scaleSvg(id,x){$(id).innerHTML=`<g transform="translate(${x} 420)" filter="url(#shadow)"><rect x="-157" y="-5" width="314" height="11" rx="5" fill="url(#metal)" stroke="#81969a"/><path d="M-153 6 H153 L167 40 Q167 45 158 45 H-158 Q-167 45 -167 40Z" fill="url(#base)" stroke="#9cadaa" stroke-width="2"/><rect x="-103" y="11" width="206" height="31" rx="5" fill="#243f3b"/><text id="${id}Text" class="scaleText" x="0" y="35" text-anchor="middle">0 г</text><circle cx="134" cy="25" r="6" fill="#88a08b"/></g>`}scaleSvg('scaleA',425);scaleSvg('scaleB',1100);
const format=m=>m==null?'—':m.toFixed(1).replace(/\.0$/,'').replace('.',',')+' г';function mass(id,m){$(id+'Text').textContent=format(m)}
function vessel(id,k,w,h){let r=w/2;$(id).innerHTML=`<path d="M${-r} ${-h} H${r} V-19 Q${r} 0 ${r-19} 0 H${-r+19} Q${-r} 0 ${-r} -19Z" fill="url(#glass)"/><g clip-path="url(#clip${k})"><path id="liquid${k}" fill="url(#${k==='A'?'blue':k==='B'?'clear':'pale'})"/><path id="surface${k}" stroke="#e5faff" stroke-width="3" fill="none"/><g id="sed${k}"></g><path d="M${-r+13} ${-h+13} V-29 Q${-r+13} -14 ${-r+26} -10" stroke="#fff" stroke-opacity=".66" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M${r-12} ${-h+22} V-36" stroke="#faffff" stroke-opacity=".56" stroke-width="3" stroke-linecap="round"/>${Array.from({length:6},(_,i)=>`<path d="M${r-14} ${-36-i*29} h-${i%2?20:32}" stroke="#7196a5" stroke-opacity=".65" stroke-width="1.5"/>`).join('')}</g><path d="M${-r-8} ${-h-3} Q${-r-14} ${-h-5} ${-r} ${-h} V-19 Q${-r} 0 ${-r+19} 0 H${r-19} Q${r} 0 ${r} -19 V${-h} Q${r+14} ${-h-5} ${r+8} ${-h-3}" class="glassStroke"/><ellipse cx="0" cy="${-h}" rx="${r}" ry="9" fill="#eaf6f8" fill-opacity=".10" stroke="#8aaab4" stroke-width="2"/>`}
vessel('beakerA','A',240,255);vessel('beakerB','B',180,220);
// Horizontal liquid surface, clipped to the rotating vessel. Area is conserved.
function poly(w,h,a,L){let rad=a*Math.PI/180,s=Math.sin(rad),c=Math.cos(rad),r=w/2,P=[[-r,-h],[r,-h],[r,0],[-r,0]],o=[];const q=p=>s*p[0]+c*p[1]-L;for(let i=0;i<4;i++){let p=P[i],n=P[(i+1)%4],u=q(p),v=q(n);if(u>=0)o.push(p);if((u>=0)!=(v>=0)){let k=u/(u-v);o.push([mix(p[0],n[0],k),mix(p[1],n[1],k)])}}return o}
function area(p){return Math.abs(p.reduce((s,v,i)=>{let n=p[(i+1)%p.length];return s+v[0]*n[1]-v[1]*n[0]},0))/2}
function liquid(k,w,h,a,ratio,fill){let p=$('liquid'+k),line=$('surface'+k);if(ratio<.0001){p.setAttribute('d','');line.setAttribute('d','');return}let lo=-w-h,hi=w+h;for(let i=0;i<22;i++){let m=(lo+hi)/2;if(area(poly(w,h,a,m))>w*h*ratio)lo=m;else hi=m}let L=(lo+hi)/2,P=poly(w,h,a,L);p.setAttribute('d','M'+P.map(p=>p.join(' ')).join(' L')+'Z');p.setAttribute('fill',fill);let rad=a*Math.PI/180,s=Math.sin(rad),c=Math.cos(rad),pts=P.filter(p=>Math.abs(s*p[0]+c*p[1]-L)<.002);line.setAttribute('d',pts.length>1?'M'+pts[0].join(' ')+' L'+pts[1].join(' '):'')}
function angle(w,h,ratio,side){let lo=0,hi=90;for(let i=0;i<25;i++){let m=(lo+hi)/2,a=m*side,r=a*Math.PI/180,L=Math.sin(r)*side*w/2-Math.cos(r)*h; if(area(poly(w,h,a,L))/(w*h)>ratio)lo=m;else hi=m}return side*(lo+hi)/2}
function pose(w,h,a,side,lx,ly){let r=a*Math.PI/180,x=side*w/2,y=-h;return [lx-Math.cos(r)*x+Math.sin(r)*y,ly-Math.sin(r)*x-Math.cos(r)*y,a]}
function put(id,p,op=1){$(id).setAttribute('transform',`translate(${p[0]} ${p[1]}) rotate(${p[2]})`);$(id).setAttribute('opacity',op)}
function tween(a,b,p){return a.map((x,i)=>mix(x,b[i],p))}function show(id,o){$(id).style.opacity=o}function txt(id,s){let el=$(id);if(el.textContent===String(s))return;el.textContent=s;if(['caption','explain','formula'].includes(id)){el.style.animation='none';void el.offsetWidth;el.style.animation='textAppear .45s ease-out both'}}
let seed=17;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
// Most bubbles are produced while the solutions are being mixed; the remainder form a fading tail.
const bubbles=Array.from({length:192},(_,i)=>{
  const u=rnd(),v=rnd(),w=rnd(),z=rnd();
  const birth=i<154?28.15+(i/154)*6.65+u*.09:34.8+7.1*Math.pow((i-154)/38,1.65)+u*.15;
  const life=.78+v*1.20;
  return {u,v,w,z,birth,life};
});
const foam=Array.from({length:84},()=>[rnd(),rnd(),rnd(),rnd()]);
const A0=[425,420,0],B0=[1100,420,0],bStart=pose(180,220,angle(180,220,.55,-1),-1,535,83),bEnd=pose(180,220,-90,-1,535,83);
function renderAt(){
 const p=sf(t,28,34), reaction=sf(t,28.6,44), aRatio=.55+.27*p-.018*reaction,bRatio=.55*(1-p);
 let B=B0;
 if(t>=26&&t<28)B=tween(B0,bStart,sf(t,26,28));else if(t>=28&&t<34)B=pose(180,220,angle(180,220,bRatio,-1),-1,535,83);else if(t>=34&&t<36)B=tween(bEnd,B0,sf(t,34,36));
 put('beakerA',A0);put('beakerB',B);liquid('A',240,255,0,aRatio,'url(#clear)');liquid('B',180,220,B[2],bRatio,'url(#clear)');
 const height=aRatio*255, surface=420-height;
 // Bubbles are born in the mixed liquid, grow as they rise, and burst at its surface.
 let bs=[],air=[];
 for(let i=0;i<bubbles.length;i++){
   const {u,v,w,z,birth,life}=bubbles[i],q=(t-birth)/life;
   if(q<0||q>1.12)continue;
   // The strongest effervescence starts near the point of contact and spreads through the liquid.
   let spread=38+70*sf(t,28.1,31.3), center=54*(1-sf(t,28.1,32.5));
   let x=center+(u-.5)*spread*2+12*Math.sin(q*5+v*6)*q;
   x=clamp(x,-110,110);let y=mix(-height*(.24+.70*z),-height,smooth(q));let r=(1.7+4.1*w)*(0.52+.90*clamp(q));
   if(q<=1){let a=Math.min(1,q*6,(1-q)*12);bs.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#bubble)" stroke="#8cb3c0" stroke-width="1.15" opacity="${a}"/><ellipse cx="${x-r*.24}" cy="${y-r*.29}" rx="${r*.23}" ry="${r*.14}" fill="white" opacity="${a*.78}"/>`)}
   else {let q2=(q-1)/.12;air.push(`<ellipse cx="${425+x}" cy="${surface}" rx="${r*(1+q2*1.4)}" ry="${1.4+q2*.6}" fill="none" stroke="#9abdc8" stroke-width="1.5" opacity="${(1-q2)*.55}"/>`)}
 }
 // A temporary froth of translucent CO2 bubbles, confined to the beaker's liquid surface.
 const intensity=sf(t,28.35,30.0)*(1-sf(t,34.15,39.1));
 if(intensity>.001){
   let layer=0;for(const [u,v,w,z] of foam){
     const alpha=clamp((intensity-z*.78)*3.4)*.76;
     if(alpha<.015)continue;
     const cx=425+(u-.5)*218+2.2*Math.sin(t*3.5+u*25);
     const cy=surface-1-v*15*intensity+1.6*Math.sin(t*5+w*23);
     const r=2.3+w*4.7;
     air.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#bubble)" stroke="#a3c6d0" stroke-width=".9" opacity="${alpha}"/>`);
   }
 }
 $('sedA').innerHTML=bs.join('');$('gasAir').innerHTML=air.join('');
 const pouring=t>28&&t<34,op=pouring?Math.min(1,Math.sin(Math.PI*f(t,28,34))*4):0;
 if(pouring){let x=535,y=83,X=516,Y=surface,dx=X-x,dy=Y-y,wig=Math.sin(t*22)*1.4,w=6.3*op+1,tip=2.2*op+1,cx=x+dx*.82,cy=y+dy*.17;
 $('pour').setAttribute('d',`M${x-w} ${y} C${cx-w} ${cy} ${X-tip+wig} ${Y-dy*.37} ${X-tip} ${Y} Q${X} ${Y+2} ${X+tip} ${Y} C${X+tip+wig} ${Y-dy*.37} ${cx+w} ${cy} ${x+w} ${y} Q${x} ${y-1} ${x-w} ${y}Z`);$('pour').setAttribute('fill','#afd5e2');show('pour',op*.76);
 $('pourDrops').innerHTML=Array.from({length:3},(_,i)=>{let v=(t*5+i/3)%1;return `<ellipse cx="${X+(i-1)*7*v}" cy="${Y-12*v}" rx="${1.2+v*.7}" ry="${2.2+v}" fill="#a0cbd9" opacity="${op*(1-v)*.65}"/>`}).join('');
 }else{show('pour',0);$('pourDrops').innerHTML='';}
 // Escape is continuous and tied to bubbles reaching the surface, not an artificial 312 g plateau.
 let escaped=0;for(let i=0;i<bubbles.length;i++){const {birth,life}=bubbles[i];escaped+=sf(t,birth+life-.12,birth+life+.15)/bubbles.length;}
 mass('scaleA',212+100*p-8.8*escaped);mass('scaleB',t<26?100:t<36?null:0);
}
// Cues are timed independently of the motion. Text is revealed without changing its location.
const cues={
 caption:[[0,'Перед нами два раствора.',1.3,15.5,'write'],[17,'Смешиваем растворы.',1.2,44.7,'write'],[47,'Из раствора выделился углекислый газ.',1.25,57.5,'fade'],[59,'Газ покинул стакан. Масса полученного раствора уменьшилась.',1.35,66.5,'fade'],[68,'Масса раствора 1 + масса раствора 2 = масса раствора 3 + масса газа',1.8,null,'write']],
 explain:[[12,'На весах показаны массы растворов: 212 г и 100 г.',1.5,15.5,'write'],[19,'Переливаем раствор соляной кислоты в стакан с раствором карбоната натрия.',1.7,22,'write'],[23,'Следи за показаниями весов.',.9,44.7,'fade'],[50,'Общая масса двух исходных растворов — 312 г.',1.2,57.5,'fade'],[62,'Массу выделившегося газа можно найти по уравнению реакции.',1.2,66.5,'fade'],[71,'212 г + 100 г = 303,2 г + 8,8 г',1.3,null,'write']],
 formula:[[53,'312 г − 303,2 г = 8,8 г (масса выделившегося CO₂)',1.2,57.5,'fade'],[74,'Масса полученного раствора: m₃ = m₁ + m₂ − m(газа) = 303,2 г',2.0,null,'fade']],
 labelA:[[2.5,'Раствор Na₂CO₃',.9,24,'write'],[47,'Полученный раствор',1,null,'fade']],
 subA:[[3.8,'Массовая доля Na₂CO₃ — 10 %',1.1,24,'write']],
 labelB:[[7,'Раствор HCl',.9,24,'write']],
 subB:[[8.3,'Содержит 18,25 г HCl',1.1,24,'write']],
 massLabelA:[[5.4,'Масса первого раствора',.9,24,'write'],[49,'Масса раствора 3',.9,null,'fade']],
 massLabelB:[[10,'Масса второго раствора',1,24,'write']]
};
const svgNS='http://www.w3.org/2000/svg', visual={};
for(const id of Object.keys(cues)){let el=$(id),isSVG=el.namespaceURI===svgNS;let o={el,isSVG,content:null};if(isSVG){const cp=document.createElementNS(svgNS,'clipPath');cp.id='write_'+id;cp.setAttribute('clipPathUnits','userSpaceOnUse');o.rect=document.createElementNS(svgNS,'rect');cp.append(o.rect);$('scene').querySelector('defs').append(cp);el.setAttribute('clip-path',`url(#${cp.id})`)}else{o.span=document.createElement('span');o.span.className='writing';el.replaceChildren(o.span)}visual[id]=o;}
for(let [id,x,y] of [['labelA',370,-94],['subA',370,-42],['labelB',1190,-94],['subB',1190,-42]]){$(id).setAttribute('x',x);$(id).setAttribute('y',y)}
function writeCue(id,time){let list=cues[id],o=visual[id],idx=-1;for(let j=0;j<list.length;j++)if(time>=list[j][0])idx=j;let current=list[idx];let text=current?current[1]:'',progress=current?(current[2]?sf(time,current[0],current[0]+current[2]):1):0;
 let opacity=current&&current[3]!=null?1-sf(time,current[3],current[3]+1):1;
 const write=current&&current[4]==='write',reveal=write?progress:1;
 if(o.content!==text){o.content=text;if(o.isSVG){if(['labelA','labelB','subA','subB'].includes(id)){o.el.style.fontSize=idx===0?(id.startsWith('label')?'46px':'38px'):'';}o.el.textContent=text;let b=o.el.getBBox();o.bounds=[b.x-3,b.y-3,b.width+6,b.height+6]}else{o.span.textContent=text}}
 const alpha=opacity*(write?Math.min(1,progress*4):progress);
 if(o.isSVG){let [x,y,w,h]=o.bounds||[0,0,0,0];o.rect.setAttribute('x',x);o.rect.setAttribute('y',y);o.rect.setAttribute('width',w*reveal);o.rect.setAttribute('height',h);o.el.style.opacity=alpha}else{o.span.style.clipPath=`inset(0 ${(1-reveal)*100}% 0 0)`;o.span.style.opacity=alpha}
}
// Move only after instructions are fully visible. Retain all original geometry and physical simulation.
function motionTime(time){return time}
function render(){const real=t;t=motionTime(real);renderAt();t=real;for(const id of Object.keys(cues))writeCue(id,real);let phase=starts.filter(x=>x<=real).length;txt('phase',`${phase} / ${starts.length}`);$('seek').value=real;txt('time',Math.floor(real)+' / '+D+' с');$('prev').disabled=real<=.01;$('next').disabled=real>=D-.01;txt('play',playing?'Пауза':real>=D?'Повторить':real===0?'Начать':'Продолжить');}
function frame(now){if(playing){if(last)t=Math.min(D,t+Math.min(.1,(now-last)/1000));last=now;if(t>=D)playing=false;render()}else last=0;requestAnimationFrame(frame)}requestAnimationFrame(frame);$('play').onclick=()=>{if(t>=D)t=0;playing=!playing;last=0;render()};$('reset').onclick=()=>{t=0;playing=false;render()};$('seek').oninput=e=>{t=+e.target.value;playing=false;render()};$('prev').onclick=()=>{let a=starts.filter(x=>x<t-.2);t=a.at(-1)||0;playing=false;render()};$('next').onclick=()=>{t=starts.find(x=>x>t+.2)??D;playing=false;render()};render();
