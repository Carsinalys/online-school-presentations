/* М.И.Р. — универсальный модуль сохранения и навигации, 1.0 */
(function(root){'use strict';
function create({id,version,taskIds,initial={screen:'intro',taskId:null,step:0,data:{}},storage,onWarning=()=>{}}){
 if(typeof id!=='string'||!id||typeof version!=='string'||!version||!Array.isArray(taskIds)||!taskIds.length||new Set(taskIds).size!==taskIds.length||taskIds.some(x=>typeof x!=='string'||!x))throw Error('Некорректная конфигурация М.И.Р.');
 const key='MIR.progress:'+encodeURIComponent(id),copy=x=>JSON.parse(JSON.stringify(x));
 const validPos=p=>p&&typeof p.screen==='string'&&p.screen.length>0&&(p.taskId===null||taskIds.includes(p.taskId))&&Number.isInteger(p.step)&&p.step>=0&&p.data&&typeof p.data==='object'&&!Array.isArray(p.data);
 if(!validPos(initial))throw Error('Некорректная начальная позиция');
 let available=true; function warn(){if(available){available=false;onWarning('Сохранение в браузере недоступно. Прогресс останется только до закрытия страницы.');}}
 function store(){try{return storage===undefined?root.localStorage:storage}catch(e){warn();return null}}
 function fresh(){return {schema:1,version,position:copy(initial),tasks:taskIds.map(id=>({id,step:0,data:{},done:false})),updatedAt:null}}
 let state=fresh();
 function valid(s){return s&&s.schema===1&&s.version===version&&validPos(s.position)&&Array.isArray(s.tasks)&&s.tasks.length===taskIds.length&&s.tasks.every((t,i)=>t&&t.id===taskIds[i]&&Number.isInteger(t.step)&&t.step>=0&&typeof t.done==='boolean'&&t.data&&typeof t.data==='object'&&!Array.isArray(t.data))&&typeof s.updatedAt==='string'}
 function load(){try{const raw=store()?.getItem(key);if(!raw)return null;const s=JSON.parse(raw);return valid(s)?copy(s):null}catch(e){return null}}
 function persist(){state.updatedAt=new Date().toISOString();try{const s=store();if(!s){warn();return false}s.setItem(key,JSON.stringify(state));return true}catch(e){warn();return false}}
 function save(position){if(!validPos(position))throw Error('Некорректная позиция');state.position=copy(position);if(position.taskId!==null){const t=state.tasks.find(t=>t.id===position.taskId);t.step=position.step;t.data=copy(position.data)}persist();return snapshot()}
 function snapshot(){return copy(state)}
 function restore(){const s=load();if(!s)return null;state=s;return snapshot()}
 function restart(){state=fresh();try{const s=store();if(s)s.removeItem(key);else warn()}catch(e){warn()}return snapshot()}
 function goTo(taskId){const t=state.tasks.find(t=>t.id===taskId);if(!t)throw Error('Неизвестное задание');return save({screen:'task',taskId,step:t.step,data:t.data})}
 function complete(taskId){const t=state.tasks.find(t=>t.id===taskId);if(!t)throw Error('Неизвестное задание');t.done=true;persist();return snapshot()}
 function renderNav(container,onSelect){container.replaceChildren();container.classList.add('mir-progress-nav');container.setAttribute('aria-label','Задания');state.tasks.forEach((t,i)=>{const b=document.createElement('button');b.type='button';b.textContent=String(i+1);b.className='mir-progress-item'+(t.done?' is-done':'')+(state.position.taskId===t.id?' is-current':'');b.setAttribute('aria-label',`Задание ${i+1}${t.done?', выполнено':''}`);if(state.position.taskId===t.id)b.setAttribute('aria-current','step');b.onclick=()=>onSelect(goTo(t.id));container.append(b)})}
 return {load,restore,restart,save,goTo,complete,snapshot,renderNav,get available(){return available}};
}
root.MIRProgress={create};if(typeof module!=='undefined'&&module.exports)module.exports={create};
})(typeof globalThis!=='undefined'?globalThis:this);
