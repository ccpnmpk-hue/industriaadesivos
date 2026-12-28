(() => {
'use strict';
const $=(q,el=document)=>el.querySelector(q), $$=(q,el=document)=>Array.from(el.querySelectorAll(q));
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x)), wrap=(x,n)=>(x+n)%n;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile=matchMedia('(max-width:680px)');
const header=$('#header'), nav=$('#nav'), menu=$('.menu-toggle'), hero=$('.hero'), float=$('.floating-wa');
document.documentElement.classList.add('motion');
function setMenu(open){menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');nav.classList.toggle('open',open);header.classList.toggle('open',open);}
menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
$$('a',nav).forEach(a=>a.addEventListener('click',()=>setMenu(false)));
document.addEventListener('click',e=>{if(nav.classList.contains('open')&&!nav.contains(e.target)&&!menu.contains(e.target))setMenu(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);menu.focus();}});
mobile.addEventListener('change',e=>{if(!e.matches)setMenu(false);});
const reveal=$$('.reveal');
if(!reduced&&'IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('shown');observer.unobserve(e.target);}}),{threshold:.04});
  reveal.forEach(el=>{if(el.getBoundingClientRect().top<innerHeight)el.classList.add('shown');else observer.observe(el);});
}else reveal.forEach(el=>el.classList.add('shown'));

const processSteps=$$('.process-step'), processPhotos=$$('.process-photo'), proc=$('.process-grid');
const stepNames=['AVALIAÇÃO','MATERIAL','APLICAÇÃO','ENTREGA'];let activeProcess=-1;
function activateProcess(index){if(index===activeProcess)return;activeProcess=index;processSteps.forEach((el,i)=>el.classList.toggle('current',i===index));processPhotos.forEach((el,i)=>{el.classList.toggle('active',i===index);el.setAttribute('aria-hidden',String(i!==index));});$('#process-label').textContent=String(index+1).padStart(2,'0')+' / '+stepNames[index];}
activateProcess(0);
const navLinks=$$('#nav a'), navTargets=navLinks.map(a=>$(a.hash));
let framePending=false;
function updateScroll(){
 framePending=false;
 const y=window.scrollY, height=hero.offsetHeight, max=document.documentElement.scrollHeight-innerHeight;
 header.classList.toggle('scrolled',y>20);
 const overlaps=[$('.studio-config'),$('.quote-form')].some(el=>{const r=el.getBoundingClientRect();return r.top<innerHeight&&r.bottom>innerHeight*.64;});
 float.classList.toggle('visible',y>height*.83&&!overlaps);
 $('#scroll-progress').style.transform='scaleX('+clamp(max>0?y/max:0,0,1)+')';
 if(!reduced&&y<height+150){
   const shift=Math.min(y,height)*(.15);
   hero.style.setProperty('--hero-shift',shift+'px');
   hero.style.setProperty('--hero-scale',String(1+clamp(y/height,0,1)*.045));
   hero.style.setProperty('--copy-shift',Math.min(y,height)*.08+'px');
 }
 let section=-1;
 navTargets.forEach((el,i)=>{if(el.getBoundingClientRect().top<=innerHeight*.35)section=i;});
 navLinks.forEach((a,i)=>a.classList.toggle('current',i===section));
 const bounds=proc.getBoundingClientRect();
 if(bounds.top<innerHeight&&bounds.bottom>0){
   const target=innerHeight*(mobile.matches?.70:.55);
   let best=0, distance=Infinity;
   processSteps.forEach((el,i)=>{const r=el.getBoundingClientRect();const d=Math.abs((r.top+r.bottom)/2-target);if(d<distance){best=i;distance=d;}});
   activateProcess(best);
 }
}
function queueScroll(){if(!framePending){framePending=true;requestAnimationFrame(updateScroll);}}
window.addEventListener('scroll',queueScroll,{passive:true});window.addEventListener('resize',queueScroll);updateScroll();

const svcTabs=$$('.svc-tab'), svcPanels=$$('.svc-panel');
function selectTab(index,focus=false){svcTabs.forEach((t,i)=>{const is=i===index;t.classList.toggle('active',is);t.setAttribute('aria-selected',String(is));t.tabIndex=is?0:-1;svcPanels[i].hidden=!is;});if(focus)svcTabs[index].focus();}
svcTabs.forEach((tab,i)=>{tab.addEventListener('click',()=>selectTab(i));tab.addEventListener('keydown',e=>{let next;if(e.key==='ArrowRight'||e.key==='ArrowDown')next=wrap(i+1,svcTabs.length);else if(e.key==='ArrowLeft'||e.key==='ArrowUp')next=wrap(i-1,svcTabs.length);else if(e.key==='Home')next=0;else if(e.key==='End')next=svcTabs.length-1;else return;e.preventDefault();selectTab(next,true);});});

const track=$('#gallery-track'), gallery=$$('.gallery-card'), filters=$$('.filter'), galleryPrev=$('#gallery-prev'), galleryNext=$('#gallery-next'), progress=$('#gallery-progress');let visible=gallery.slice(), lightIndex=0,lastFocus,dragging=false,didDrag=false,dragX=0,dragLeft=0;
function updateGallery(){const max=Math.max(0,track.scrollWidth-track.clientWidth);galleryPrev.disabled=track.scrollLeft<=2;galleryNext.disabled=max-track.scrollLeft<=2;const ratio=clamp(track.clientWidth/track.scrollWidth,.12,1);progress.style.width=ratio*100+'%';progress.style.transform='translateX('+(max?clamp(track.scrollLeft/max,0,1)*(1-ratio)/ratio*100:0)+'%)';}
function galleryMove(dir){const first=visible[0];if(!first)return;track.scrollBy({left:dir*(first.offsetWidth+15),behavior:reduced?'instant':'smooth'});}
track.addEventListener('scroll',updateGallery,{passive:true});window.addEventListener('resize',updateGallery);galleryPrev.addEventListener('click',()=>galleryMove(-1));galleryNext.addEventListener('click',()=>galleryMove(1));track.addEventListener('keydown',e=>{if(e.target!==track)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();galleryMove(e.key==='ArrowRight'?1:-1);}});
filters.forEach(f=>f.addEventListener('click',()=>{const cat=f.dataset.filter;filters.forEach(el=>{el.classList.toggle('active',el===f);el.setAttribute('aria-pressed',String(el===f));});gallery.forEach(g=>g.hidden=cat!=='all'&&g.dataset.cat!==cat);visible=gallery.filter(g=>!g.hidden);track.scrollLeft=0;requestAnimationFrame(updateGallery);}));
track.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;dragging=true;didDrag=false;dragX=e.clientX;dragLeft=track.scrollLeft;});
window.addEventListener('pointermove',e=>{if(!dragging)return;const dx=e.clientX-dragX;if(Math.abs(dx)>8||didDrag){didDrag=true;track.classList.add('dragging');track.scrollLeft=dragLeft-dx;e.preventDefault();}},{passive:false});
window.addEventListener('pointerup',()=>{if(dragging){dragging=false;track.classList.remove('dragging');setTimeout(()=>didDrag=false,50);}});
window.addEventListener('pointercancel',()=>{dragging=false;didDrag=false;track.classList.remove('dragging');});
track.addEventListener('click',e=>{if(didDrag){e.preventDefault();e.stopPropagation();}},{capture:true});
updateGallery();

const light=$('#lightbox'), lightImg=$('#light-img');
function showLight(index){lightIndex=wrap(index,visible.length);const card=visible[lightIndex], image=$('img',card);lightImg.src=image.getAttribute('src');lightImg.alt=image.alt;$('#light-title').textContent=card.dataset.title;$('#light-count').textContent=(lightIndex+1)+' / '+visible.length;$('#light-prev').disabled=visible.length<2;$('#light-next').disabled=visible.length<2;}
gallery.forEach(card=>card.addEventListener('click',()=>{if(didDrag)return;lastFocus=card;showLight(visible.indexOf(card));light.showModal();document.body.classList.add('modal-open');$('#light-close').focus();}));
$('#light-close').addEventListener('click',()=>light.close());$('#light-prev').addEventListener('click',()=>showLight(lightIndex-1));$('#light-next').addEventListener('click',()=>showLight(lightIndex+1));light.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')showLight(lightIndex-1);if(e.key==='ArrowRight')showLight(lightIndex+1);});
light.addEventListener('close',()=>{document.body.classList.remove('modal-open');if(lastFocus)lastFocus.focus();});light.addEventListener('click',e=>{if(e.target===light){const r=light.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)light.close();}});

const reviews=$$('.review');let rev=0;function setReview(i){rev=wrap(i,reviews.length);reviews.forEach((r,j)=>r.hidden=j!==rev);$('#review-counter').textContent=(rev+1)+' / '+reviews.length;}
$('#review-next').addEventListener('click',()=>setReview(rev+1));$('#review-prev').addEventListener('click',()=>setReview(rev-1));

const form=$('#quote-form'), quoteSteps=$$('.quote-step'), badges=$$('.quote-progress i'), vehicle=$('#vehicle'),details=$('#details');let quoteStep=0;
function setQuoteStep(step,focus=false){
 quoteStep=step;quoteSteps.forEach((el,i)=>{el.hidden=i!==step;el.classList.toggle('active',i===step);});badges.forEach((el,i)=>el.classList.toggle('active',i<=step));$('#step-count').textContent=(step+1)+' de '+quoteSteps.length;
 if(step===2){const service=$('input[name=service]:checked',form).value;const msg=['Olá! Gostaria de solicitar um orçamento na Industria Adesivos.','','Serviço: '+service,'Veículo: '+vehicle.value.trim(),details.value.trim()?'Projeto: '+details.value.trim():''].filter((v,i)=>v!==''||i===1).join('\n').trim();$('#quote-summary').textContent=msg;$('#send-whatsapp').href='https://wa.me/5531993689193?text='+encodeURIComponent(msg);}
 if(focus){if(step===1)vehicle.focus({preventScroll:true});else{const el=$('legend,h3',quoteSteps[step]);el.tabIndex=-1;el.focus({preventScroll:true});}}
}
function advance(){if(quoteStep===1){if(!vehicle.value.trim())vehicle.setCustomValidity('Informe o modelo ou marca do veículo.');if(!vehicle.reportValidity())return;}if(quoteStep<2)setQuoteStep(quoteStep+1,true);}
$$('.next-step').forEach(b=>b.addEventListener('click',advance));$$('.prev-step').forEach(b=>b.addEventListener('click',()=>setQuoteStep(quoteStep-1,true)));form.addEventListener('submit',e=>{e.preventDefault();advance();});vehicle.addEventListener('input',()=>vehicle.setCustomValidity(''));
function prefill(service){const option=$$('input[name=service]',form).find(el=>el.value===service);if(option)option.checked=true;setQuoteStep(0);}
$$('[data-select-service]').forEach(a=>a.addEventListener('click',()=>prefill(a.dataset.selectService)));
$('#studio-quote').addEventListener('click',()=>{const project=window.IndustriaConfigurator.getQuote();prefill(project.service);details.value=details.value.replace(/\n?\[Projeto do estúdio\][\s\S]*?\[Fim do projeto\]/g,'').trim();details.value=(details.value?details.value+'\n\n':'')+'[Projeto do estúdio]\n'+project.summary+'\n[Fim do projeto]';setQuoteStep(1);});
$('#year').textContent=new Date().getFullYear();
})();
