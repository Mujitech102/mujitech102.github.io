/* Preview refinement: no change to recipient, CAPTCHA or delivery confirmation. */
(() => {
 'use strict';
 const lang=(document.documentElement.lang||'de').slice(0,2);
 const translations={
 de:{contact:'Kontakt',close:'Schliessen'},
 en:{contact:'Contact',close:'Close'},
 fr:{contact:'Contact',close:'Fermer'},
 it:{contact:'Contatti',close:'Chiudi'}}
 const t=translations[lang]||translations.en;
 function ready(){
  const smartphones=lang==='it'?'Smartphone':'Smartphones';
  for(const menu of document.querySelectorAll('.muji-shop-menu:not(.muji-repair-menu), .gaming-category-nav')){
   for(const link of menu.querySelectorAll('a')){
    const route=new URL(link.href,location.href).pathname;
    if(!/\/(shop|refurbished|gaming-pcs|software)\.html$/.test(route))link.remove();
    if(/\/refurbished\.html$/.test(route))link.textContent=smartphones;
   }
   const destination=menu.matches('.gaming-category-nav')?menu:menu.querySelector('summary + div');
   if(destination&&!destination.querySelector('a[href$="/software.html"]')){
    const link=document.createElement('a');
    link.href=(lang==='de'?'/':'/'+lang+'/')+'software.html';
    link.textContent=lang==='fr'?'Logiciels':'Software';
    destination.append(link);
   }
  }
  const toggle=document.querySelector('.muji-menu-toggle'),nav=document.querySelector('.muji-site-nav');
  const closeNav=()=>{nav?.classList.remove('muji-nav-open');toggle?.setAttribute('aria-expanded','false');document.querySelectorAll('.muji-shop-menu[open]').forEach(menu=>menu.open=false);};
  toggle?.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';nav.classList.toggle('muji-nav-open',open);toggle.setAttribute('aria-expanded',String(open));});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(nav?.classList.contains('muji-nav-open')){closeNav();toggle.focus();}document.querySelectorAll('.muji-shop-menu[open]').forEach(menu=>{menu.open=false;menu.querySelector('summary')?.focus();});}});
  document.addEventListener('click',e=>{document.querySelectorAll('.muji-shop-menu[open]').forEach(d=>{if(!d.contains(e.target))d.open=false;});if(nav?.classList.contains('muji-nav-open')&&!e.target.closest('.muji-unified-header'))closeNav();});
  const dock=document.querySelector('.fixed-contact-actions');
  if(dock){const button=document.createElement('button');button.type='button';button.className='muji-contact-toggle';button.textContent='✉ '+t.contact;button.setAttribute('aria-expanded','false');
   const links=Array.from(dock.querySelectorAll('a'));links.forEach((a,i)=>{a.id='muji-contact-'+i;});button.setAttribute('aria-controls',links.map(a=>a.id).join(' '));dock.prepend(button);
   const set=open=>{dock.classList.toggle('muji-contact-open',open);button.setAttribute('aria-expanded',String(open));button.textContent=open?'× '+t.close:'✉ '+t.contact;};
   button.addEventListener('click',()=>set(!dock.classList.contains('muji-contact-open')));
   document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dock.classList.contains('muji-contact-open')){set(false);button.focus();}});
   document.addEventListener('click',e=>{if(!dock.contains(e.target))set(false);});
  }

 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready);else ready();
})();

/* Bring the service assistant to catalogue pages with their shared shop script. */
(() => {
 if(document.querySelector('script[src*="/assets/enhancements.js"],script[src^="assets/enhancements.js"],script[src^="../assets/enhancements.js"]'))return;
 if(!document.querySelector('.refurb-catalog'))return;
 const stylesheet=document.createElement('link');
 stylesheet.rel='stylesheet';
 stylesheet.href='/assets/mujibot.css?v=20261117-iphone-1';
 document.head.append(stylesheet);
 const load=src=>new Promise(resolve=>{
  const script=document.createElement('script');
  script.src=src;
  script.onload=script.onerror=resolve;
  document.head.append(script);
 });
 load('/assets/repair-prices-data.js?v=20261122-request-only')
  .then(()=>load('/assets/repair-prices.js?v=20261122-request-only'))
  .then(()=>load('/assets/repair-guides.js?v=20261122-request-only'))
  .then(()=>load('/assets/mujibot.js?v=20261206-availability'));
})();

/* Approved simple design: duplicate shortcuts only; existing menu/context handlers retained. */
(() => {
 const ready=()=>{
  const shell=document.querySelector('.muji-nav-shell');
  const toggle=shell?.querySelector('.muji-menu-toggle');
  const menu=shell?.querySelector('.muji-site-nav');
  if(shell&&toggle&&menu&&!shell.querySelector('.muji-quick-nav')){
   const quick=document.createElement('nav');quick.className='muji-quick-nav';
   quick.setAttribute('aria-label',({de:'Direktzugriff',en:'Quick links',fr:'Accès direct',it:'Link rapidi'})[(document.documentElement.lang||'de').slice(0,2)]||'Quick links');
   for(const suffix of ['/preise.html','/shop.html']){
    const original=menu.querySelector('a[href$="'+suffix+'"]');
    if(original){const a=document.createElement('a');a.href=original.getAttribute('href');a.textContent=original.textContent;if(original.getAttribute('aria-current'))a.setAttribute('aria-current',original.getAttribute('aria-current'));quick.append(a);}else if(suffix==='/shop.html'){const a=document.createElement('a');const lang=(document.documentElement.lang||'de').slice(0,2);a.href=(lang==='de'?'/':'/'+lang+'/')+'shop.html';a.textContent=({de:'Shop',en:'Shop',fr:'Boutique',it:'Shop'})[lang]||'Shop';quick.append(a);}
   }
   toggle.before(quick);
  }
  const openHash=()=>{
   if(!location.hash)return;
   let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}
   const target=document.getElementById(id);if(!target)return;
   let parent=target.parentElement,changed=false;
   while(parent){if(parent.tagName==='DETAILS'&&!parent.open){parent.open=true;changed=true;}parent=parent.parentElement;}
   if(changed)requestAnimationFrame(()=>target.scrollIntoView());
  };
  openHash();window.addEventListener('hashchange',openHash);
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready);else ready();
})();
