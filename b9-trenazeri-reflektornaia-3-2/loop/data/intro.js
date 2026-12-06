'use strict';
// New introductory visualization. The exercise engine and answer keys are unchanged.
const introSeen=new Set();let introFrame=0,introSerial=0;
const NS='http://www.w3.org/2000/svg';
// Coordinates measured on the original 1280×720 neuron artwork. Eight connected spans.
const introSpans=[
 'M267 577 Q283 568 300 582 Q317 594 331 568 Q370 530 420 486',
 'M420 486 Q470 434 499 361',
 'M499 361 Q528 355 543 280 Q548 258 556 242',
 'M556 242 Q568 208 608 160 Q620 143 645 157 Q676 184 703 152',
 'M703 152 Q710 174 739 182 L814 212',
 'M814 212 Q859 235 880 240 Q899 245 918 260 Q942 274 967 298',
 'M967 298 Q941 325 928 367 Q914 407 885 447',
 'M885 447 Q851 488 824 528 Q809 548 808 558 Q789 567 768 570 Q749 572 737 590'
];
function stopIntro(){introSerial++;cancelAnimationFrame(introFrame);$('stage').classList.remove('introducing');$('introArt').setAttribute('hidden','');$('introSide').hidden=true;}
function finishIntro(){stopIntro();render();}
function measurePath(d){const el=document.createElementNS(NS,'path');el.setAttribute('d',d);return el}
function smoothstep(t){return t*t*(3-2*t)}
function startIntro(){stopIntro();cancelAnimationFrame(anim);introSeen.add(mode);const serial=++introSerial;$('stage').classList.add('introducing');$('introArt').removeAttribute('hidden');$('introSide').hidden=false;if(mode==='autonomic')$('introGland').removeAttribute('hidden');else $('introGland').setAttribute('hidden','');$('introPicture').setAttribute('opacity','1');$('introExplain').textContent='Проследи путь от рецептора через три нейрона к '+(mode==='somatic'?'скелетной мышце.':'железе.');$('message').textContent='Сначала проследи, как образуется условная схема.';
 const trace=$('introTrace'),dot=$('introDot'),nodes=$('introNodes'),target=$('routeLine');nodes.replaceChildren();
 const spans=introSpans.map(measurePath),samples=24,source=[];const anchors=[];
 spans.forEach((p,i)=>{const l=p.getTotalLength();for(let j=0;j<=samples;j++){if(i&&j===0)continue;const v=p.getPointAtLength(l*j/samples);source.push([v.x*.96-108,v.y*.96+6]);}anchors.push(source.length-1);});
 const targetLength=target.getTotalLength();const targetStops=points.map(([x,y],i)=>{if(i===0)return 0;if(i===points.length-1)return targetLength;let best=Infinity,at=0;for(let j=0;j<=1000;j++){const l=targetLength*j/1000,p=target.getPointAtLength(l),dist=(p.x-x)**2+(p.y-y)**2;if(dist<best){best=dist;at=l}}return at;});
 const dest=[];for(let i=0;i<8;i++){for(let j=0;j<=samples;j++){if(i&&j===0)continue;const p=target.getPointAtLength(targetStops[i]+(targetStops[i+1]-targetStops[i])*j/samples);dest.push([p.x,p.y]);}}
 const ids=[0,...anchors];const dots=ids.map((idx,i)=>{const c=document.createElementNS(NS,'circle');c.setAttribute('r',[2,4,6].includes(i)?10:6);nodes.append(c);return c});
 const pathStr=pts=>pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(2)+' '+p[1].toFixed(2)).join(' ');
 trace.setAttribute('d',pathStr(source));const len=trace.getTotalLength();const cumulative=[0];for(let i=1;i<source.length;i++)cumulative.push(cumulative[i-1]+Math.hypot(source[i][0]-source[i-1][0],source[i][1]-source[i-1][1]));
 trace.style.strokeDasharray=`${len} ${len}`;trace.style.strokeDashoffset=String(len);dot.setAttribute('visibility','hidden');nodes.setAttribute('opacity','0');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;const begin=performance.now(),hold=reduced?120:850,draw=reduced?300:3900,pause=reduced?120:650,morph=reduced?150:1600;
 function frame(now){if(serial!==introSerial)return;const t=now-begin;let f=Math.max(0,Math.min(1,(t-hold)/draw));if(t<hold+draw+pause){trace.style.strokeDashoffset=String(len*(1-f));dot.setAttribute('visibility',f>0?'visible':'hidden');const p=trace.getPointAtLength(len*f);dot.setAttribute('cx',p.x);dot.setAttribute('cy',p.y);nodes.setAttribute('opacity','1');dots.forEach((c,i)=>{const idx=ids[i];c.setAttribute('cx',source[idx][0]);c.setAttribute('cy',source[idx][1]);c.setAttribute('opacity',f>0&&cumulative[idx]<=len*f+1?'1':'0')});}else{const u=Math.min(1,(t-hold-draw-pause)/morph),v=smoothstep(u);$('introExplain').textContent='Изображения исчезают, а путь нервного импульса остаётся.';trace.style.strokeDasharray='none';trace.style.strokeDashoffset='0';dot.setAttribute('visibility','hidden');$('introPicture').setAttribute('opacity',String(1-v));const pts=source.map((p,i)=>[p[0]+(dest[i][0]-p[0])*v,p[1]+(dest[i][1]-p[1])*v]);trace.setAttribute('d',pathStr(pts));dots.forEach((c,i)=>{const idx=ids[i],p=pts[idx];c.setAttribute('cx',p[0]);c.setAttribute('cy',p[1]);c.setAttribute('opacity','1')});if(u===1){finishIntro();return;}}
 introFrame=requestAnimationFrame(frame);}
 introFrame=requestAnimationFrame(frame);
}
