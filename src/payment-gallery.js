import { ScrollTrigger } from 'gsap/ScrollTrigger';

const screens = [
  { id: 'routing', label: 'Маршрут', title: 'Основной маршрут', alt: 'Макет кабинета: выплата 12 500 рублей, выбран провайдер A; показаны доступность, лимиты и проверки.' },
  { id: 'reserve', label: 'Резерв', title: 'Переход на резерв', alt: 'Макет кабинета: провайдер A недоступен, выплата направляется провайдеру B; причина выбора показана рядом со схемой.' },
  { id: 'operations', label: 'Операции', title: 'Журнал операций', alt: 'Макет кабинета: журнал шести условных выплат и сведения о выбранной операции.' },
];
const externalArrow = '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 12 12 4M4 4h8v8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const previousArrow = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M16 10H4m5-5-5 5 5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const nextArrow = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function picture(screen, eager = false) {
  const base = `/images/payment-product-${screen.id}`;
  return `<picture><source media="(max-width:360px)" srcset="${base}-compact.webp" width="320" height="1080" /><source media="(max-width:640px)" srcset="${base}-mobile.webp" width="390" height="1040" /><source media="(max-width:1100px)" srcset="${base}-tablet.webp" width="768" height="1024" /><img src="${base}.webp" srcset="${base}-640.webp 640w, ${base}-1280.webp 1280w, ${base}.webp 2560w" sizes="(max-width:1100px) 100vw, 74vw" alt="${screen.alt}" width="1280" height="920" loading="${eager?'eager':'lazy'}" decoding="async" /></picture>`;
}
export function renderPaymentGallery() {
  return `<figure class="payment-gallery" aria-label="Скриншоты макета платёжного кабинета">
    <div class="payment-screen-tabs" role="tablist" aria-label="Экраны платёжного кабинета">${screens.map((screen,index)=>`<button type="button" id="payment-tab-${screen.id}" role="tab" aria-controls="payment-screen" aria-selected="${!index}" tabindex="${index?-1:0}" data-payment-screen="${index}">${screen.label}</button>`).join('')}<span>Маршруты / демо</span></div>
    <div id="payment-screen" role="tabpanel" aria-labelledby="payment-tab-routing"><button class="payment-screen-image" type="button" aria-label="Увеличить экран: Основной маршрут">${picture(screens[0])}</button></div>
    <figcaption class="payment-screen-caption"><h3 id="payment-screen-name">Основной маршрут</h3><button type="button" class="payment-enlarge">Увеличить</button></figcaption>
    <div class="payment-gallery-note"><span>Концепт интерфейса · демонстрационные данные</span><a id="payment-prototype-link" href="/mockups/payments/index.html#routing" target="_blank" rel="noopener">Открыть макет ${externalArrow}</a></div>
  </figure>
  <dialog class="payment-lightbox" aria-labelledby="payment-lightbox-title"><header><h3 id="payment-lightbox-title">Основной маршрут</h3><div><button type="button" data-payment-direction="-1" aria-label="Предыдущий экран">${previousArrow}</button><button type="button" data-payment-direction="1" aria-label="Следующий экран">${nextArrow}</button><button type="button" class="payment-lightbox-close" aria-label="Закрыть увеличенный экран">Закрыть</button></div></header><div class="payment-lightbox-body" data-lenis-prevent></div></dialog>`;
}
export function initPaymentGallery(motion) {
  const root=document.querySelector('.payment-gallery');
  const dialog=document.querySelector('.payment-lightbox');
  const panel=root.querySelector('#payment-screen');
  const tabs=[...root.querySelectorAll('[data-payment-screen]')];
  let selected=0;
  let returnFocus=null;
  const refresh=()=>requestAnimationFrame(()=>ScrollTrigger.refresh());
  function update(next, focus=false) {
    selected=(next+screens.length)%screens.length;
    const screen=screens[selected];
    tabs.forEach((tab,index)=>{tab.setAttribute('aria-selected',String(index===selected));tab.tabIndex=index===selected?0:-1;});
    panel.setAttribute('aria-labelledby','payment-tab-'+screen.id);
    panel.innerHTML=`<button class="payment-screen-image" type="button" aria-label="Увеличить экран: ${screen.title}">${picture(screen,true)}</button>`;
    root.querySelector('#payment-screen-name').textContent=screen.title;
    root.querySelector('#payment-prototype-link').href='/mockups/payments/index.html#'+screen.id;
    if(dialog.open){dialog.querySelector('#payment-lightbox-title').textContent=screen.title;dialog.querySelector('.payment-lightbox-body').innerHTML=picture(screen,true);}
    if(focus)tabs[selected].focus({preventScroll:true});
    refresh();
  }
  root.addEventListener('load',refresh,true);
  root.addEventListener('click',event=>{
    const tab=event.target.closest('[data-payment-screen]');
    if(tab){update(Number(tab.dataset.paymentScreen));return;}
    if(event.target.closest('.payment-screen-image,.payment-enlarge')){
      returnFocus=event.target.closest('button');
      dialog.querySelector('#payment-lightbox-title').textContent=screens[selected].title;
      dialog.querySelector('.payment-lightbox-body').innerHTML=picture(screens[selected],true);
      motion?.stop();dialog.showModal();dialog.querySelector('.payment-lightbox-close').focus();
    }
  });
  root.querySelector('[role="tablist"]').addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
    event.preventDefault();update(event.key==='Home'?0:event.key==='End'?screens.length-1:selected+(event.key==='ArrowRight'?1:-1),true);
  });
  dialog.addEventListener('click',event=>{
    const direction=event.target.closest('[data-payment-direction]');
    if(direction){update(selected+Number(direction.dataset.paymentDirection));return;}
    const rect=dialog.getBoundingClientRect();
    if(event.target.closest('.payment-lightbox-close')||(event.target===dialog&&(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)))dialog.close();
  });
  dialog.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();update(selected+(event.key==='ArrowRight'?1:-1));}});
  dialog.addEventListener('close',()=>{motion?.start();(returnFocus?.isConnected?returnFocus:tabs[selected]).focus({preventScroll:true});});
  document.querySelector('.payment-simulator').addEventListener('toggle',refresh);
}
