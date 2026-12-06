if(location.protocol==='file:'){document.body.innerHTML='<p>Для запуска веб-версии требуется HTTP(S). Используйте авторский HTML для локальной работы.</p>'; }else{
const OFFLINE=false,STAGES=[];let active=0,frame=document.getElementById('frame'),cover=document.getElementById('cover'),hint=document.getElementById('hint');
const $=id=>document.getElementById(id);
function load(s){active=s;cover.hidden=true;frame.hidden=false; if(OFFLINE){frame.removeAttribute('src');frame.srcdoc=STAGES[s-1];}else{frame.removeAttribute('srcdoc');frame.src='stage'+s+'.html';} }
function home(){cover.hidden=false;frame.hidden=true;$('resume').hidden=!active;$('start').textContent=active?'Начать заново':'Начать тренировку';}
$('start').onclick=()=>load(1);$('resume').onclick=()=>{cover.hidden=true;frame.hidden=false;};
function showHint(){hint.hidden=false;$('imagebox').classList.remove('zoom');$('closeHint').focus();}
$('closeHint').onclick=()=>{hint.hidden=true;frame.focus();};$('zoom').onclick=()=>$('imagebox').classList.toggle('zoom');document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!hint.hidden)$('closeHint').click();});
window.addEventListener('message',e=>{if(e.source!==frame.contentWindow||!e.data||e.data.stage!==active)return;switch(e.data.mir){case 'home':home();break;case 'hint':showHint();break;case 'restartAll':load(1);break;}});home();
}