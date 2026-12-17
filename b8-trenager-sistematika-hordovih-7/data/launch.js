import {isAllowed} from './gate.js';

async function boot() {
  if (!isAllowed()) return;
  if (!window.customElements) return;
  try {
    const [response, engine] = await Promise.all([
      fetch(new URL('./bank.json', import.meta.url), {cache:'no-store', credentials:'same-origin'}),
      import('./engine.js')
    ]);
    if (!response.ok) throw new Error('Не удалось загрузить задания');
    const data=await response.json();
    if (!isAllowed()) return;
    if (!Array.isArray(data.BIRDS) || data.BIRDS.length!==33 || !Array.isArray(data.GROUPS) || data.GROUPS.length!==6 || !Array.isArray(data.FEATURES) || data.FEATURES.length!==11) throw new Error('Неверный банк заданий');
    await new Promise((resolve,reject)=>{
      const link=document.createElement('link');
      link.rel='stylesheet';
      link.href=new URL('../assets/css/style.css',import.meta.url).href;
      link.onload=resolve;
      link.onerror=reject;
      document.head.append(link);
    });
    engine.init(data);
    customElements.define('mir-trainer-session',class extends HTMLElement {});
  } catch(error) {
    console.error('MIR: ошибка запуска',error);
    const lock=document.querySelector('#mir-site-lock p');
    if(lock)lock.textContent='Не удалось загрузить тренажёр. Обновите оригинальную страницу.';
  }
}
boot();
