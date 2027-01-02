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

/* Online shop navigation and product search; service and quotation routes stay separate. */
(() => {
 const ready=()=>{
  const lang=(document.documentElement.lang||'de').slice(0,2);
  const prefix=lang==='de'?'/':'/'+lang+'/';
  const copy={
   de:{online:'Online-Shop',products:'Alle Produkte',phones:'Smartphones',account:'Mein Konto',cart:'Warenkorb',quote:'Auf Anfrage',gaming:'Gaming-PCs',software:'Software',overview:'Shopübersicht',search:'Produkte suchen',placeholder:'Zum Beispiel iPhone 15'},
   en:{online:'Online shop',products:'All products',phones:'Smartphones',account:'My account',cart:'Cart',quote:'On request',gaming:'Gaming PCs',software:'Software',overview:'Shop overview',search:'Search products',placeholder:'For example iPhone 15'},
   fr:{online:'Boutique en ligne',products:'Tous les produits',phones:'Smartphones',account:'Mon compte',cart:'Panier',quote:'Sur demande',gaming:'PC gaming',software:'Logiciels',overview:'Aperçu de la boutique',search:'Rechercher un produit',placeholder:'Par exemple iPhone 15'},
   it:{online:'Negozio online',products:'Tutti i prodotti',phones:'Smartphone',account:'Il mio account',cart:'Carrello',quote:'Su richiesta',gaming:'PC gaming',software:'Software',overview:'Panoramica del negozio',search:'Cerca prodotti',placeholder:'Ad esempio iPhone 15'}
  }[lang]||null;
  if(!copy)return;
  const shop='https://shop.mujitech.ch/';
  const menu=document.querySelector('.muji-site-nav .muji-shop-menu:not(.muji-repair-menu)>div');
  if(menu){
   const nodes=[];
   const label=text=>{const span=document.createElement('span');span.className='muji-shop-group-label';span.textContent=text;nodes.push(span);};
   const link=(text,url)=>{const a=document.createElement('a');a.href=url;a.textContent=text;nodes.push(a);};
   label(copy.online);link(copy.products,shop);link(copy.phones,shop+'produkt-kategorie/smartphones/');link(copy.account,shop+'mein-konto/');link(copy.cart,shop+'warenkorb/');
   label(copy.quote);link(copy.gaming,prefix+'gaming-pcs.html');link(copy.software,prefix+'software.html');link(copy.overview,prefix+'shop.html');menu.replaceChildren(...nodes);
  }
  const quick=document.querySelector('.muji-quick-nav');
  if(!quick)return;
  const shopLink=quick.querySelector('a[href$="/shop.html"]');
  if(shopLink){shopLink.href=shop;shopLink.removeAttribute('aria-current');shopLink.classList.add('muji-online-shop-link');}
  const details=document.createElement('details');details.className='muji-product-search';
  const summary=document.createElement('summary');summary.setAttribute('aria-label',copy.search);summary.title=copy.search;
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','21');svg.setAttribute('height','21');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.8');svg.setAttribute('aria-hidden','true');
  const circle=document.createElementNS(svg.namespaceURI,'circle');circle.setAttribute('cx','10.5');circle.setAttribute('cy','10.5');circle.setAttribute('r','6.5');
  const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d','m16 16 4.5 4.5');svg.append(circle,path);summary.append(svg);
  const form=document.createElement('form');form.className='muji-product-search-panel';form.role='search';form.method='get';form.action=shop;
  const label=document.createElement('label');label.htmlFor='muji-product-query';label.textContent=copy.search;
  const row=document.createElement('div');const input=document.createElement('input');input.id='muji-product-query';input.name='s';input.type='search';input.placeholder=copy.placeholder;input.required=true;
  const hidden=document.createElement('input');hidden.type='hidden';hidden.name='post_type';hidden.value='product';
  const button=document.createElement('button');button.type='submit';button.textContent=copy.search;row.append(input,button);form.append(label,row,hidden);details.append(summary,form);quick.append(details);
  details.addEventListener('toggle',()=>{if(details.open)input.focus();});
  document.addEventListener('click',e=>{if(details.open&&!details.contains(e.target))details.open=false;});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&details.open){details.open=false;summary.focus();}});
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready);else ready();
})();

/* Compact presentation: retain content, anchors, enquiry routes and consent. */
(() => {
 'use strict';
 const ready=()=>{
  const lang=(document.documentElement.lang||'de').slice(0,2);
  const words={
   de:{repair:'Reparaturen',private:'Computerhilfe privat',business:'IT für Firmen',web:'Websites erstellen',shop:'Online-Shop',contact:'Kontakt',request:'Anfrage starten',prices:'Reparaturpreise',buy:'Direkt kaufen',quote:'Nur auf Anfrage',gaming:'Gaming-PCs anfragen',software:'Software anfragen',more:'Weitere Informationen'},
   en:{repair:'Repairs',private:'Personal computer help',business:'Business IT',web:'Website creation',shop:'Online shop',contact:'Contact',request:'Make an enquiry',prices:'Repair prices',buy:'Buy directly',quote:'On request only',gaming:'Request a gaming PC',software:'Request software',more:'More information'},
   fr:{repair:'Réparations',private:'Aide informatique privée',business:'IT pour entreprises',web:'Création de sites',shop:'Boutique en ligne',contact:'Contact',request:'Faire une demande',prices:'Prix des réparations',buy:'Acheter directement',quote:'Sur demande uniquement',gaming:'Demander un PC gaming',software:'Demander un logiciel',more:'Informations complémentaires'},
   it:{repair:'Riparazioni',private:'Assistenza PC privata',business:'IT per aziende',web:'Creazione siti web',shop:'Negozio online',contact:'Contatti',request:'Invia una richiesta',prices:'Prezzi riparazioni',buy:'Acquista direttamente',quote:'Solo su richiesta',gaming:'Richiedi un PC gaming',software:'Richiedi software',more:'Altre informazioni'}
  };
  const w=words[lang]||words.de, prefix=lang==='de'?'/':'/'+lang+'/';
  const nav=document.querySelector('.muji-site-nav');
  if(nav&&!nav.dataset.compact){
   const request=nav.querySelector('.muji-nav-action')?.cloneNode(true);
   const shop=nav.querySelector('.muji-shop-menu:not(.muji-repair-menu)');
   const link=(label,path)=>{const a=document.createElement('a');a.href=prefix+path;a.textContent=label;if(new URL(a.href,location.href).pathname===location.pathname)a.setAttribute('aria-current','page');return a;};
   const nodes=[link(w.repair,'reparaturen.html'),link(w.private,'privatkunden.html'),link(w.business,'unternehmen.html'),link(w.web,'websites.html')];
   if(shop){
    shop.querySelector('summary').textContent=w.shop;
    const labels=shop.querySelectorAll('.muji-shop-group-label');
    if(labels[0])labels[0].textContent=w.buy;
    if(labels[1])labels[1].textContent=w.quote;
    for(const a of shop.querySelectorAll('a')){
     if(a.pathname.endsWith('/gaming-pcs.html'))a.textContent=w.gaming;
     if(a.pathname.endsWith('/software.html'))a.textContent=w.software;
    }
    nodes.push(shop);
   }
   nodes.push(link(w.contact,'kontakt.html'));
   if(request){request.textContent=w.request;nodes.push(request);}
   nav.replaceChildren(...nodes);nav.dataset.compact='1';
  }
  const main=document.querySelector('main');
  if(!main||/\/assistent\//.test(location.pathname))return;
  const legal=/\/rechtliches\.html$/.test(location.pathname);
  let primary=0;
  const wrap=(section,heading)=>{
   const details=document.createElement('details');details.className='mj-content-more';
   const summary=document.createElement('summary');
   section.before(details);summary.append(heading);details.append(summary,section);
  };
  // Only complete secondary sections; never hide forms, selectors or buying controls.
  for(const section of Array.from(main.querySelectorAll('section'))){
   if(section.closest('details')||section.parentElement?.closest('section'))continue;
   if(section.matches('.pagehero,.hero,.w-hero,.ui-home-hero,.ui-home-process,.ui-home-paths,.muji-online-shop-card'))continue;
   if(section.querySelector('h1,input,select,textarea,form,iframe,[role="dialog"],.refurb-catalog,.gaming-catalog,.price-picker,.repair-picker'))continue;
   const heading=section.querySelector('h2,h3');if(!heading)continue;
   if(!legal&&primary++<2)continue;
   if(legal&&section.querySelector('h2')?.textContent.trim()==='Impressum')continue;
   if(section.textContent.trim().length<420)continue;
   wrap(section,heading);
  }
  // Anchored service links must reveal their content before scrolling.
  const reveal=()=>{
   if(!location.hash)return;
   let target;try{target=document.getElementById(decodeURIComponent(location.hash.slice(1)));}catch{return;}
   if(!target)return;
   let p=target;let changed=false;
   while(p){if(p.tagName==='DETAILS'&&!p.open){p.open=true;changed=true;}p=p.parentElement;}
   if(changed)requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
  };
  reveal();window.addEventListener('hashchange',reveal);
  window.addEventListener('beforeprint',()=>{document.querySelectorAll('.mj-content-more').forEach(d=>{d.dataset.printOpen=d.open?'1':'0';d.open=true;});});
  window.addEventListener('afterprint',()=>{document.querySelectorAll('.mj-content-more').forEach(d=>{d.open=d.dataset.printOpen==='1';delete d.dataset.printOpen;});});
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready);else ready();
})();
