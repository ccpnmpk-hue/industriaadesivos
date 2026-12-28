'use strict';
(() => {
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const finishNames=['Brilhante','Acetinado','Fosco'], partLabels={body:'Carroceria',hood:'Capô',roof:'Teto',mirrors:'Retrovisores'};
const ppfLabels={hood:'Capô',front:'Para-choque dianteiro',fenders:'Para-lamas dianteiros',rearFenders:'Para-lamas traseiros',mirrors:'Retrovisores',doors:'Portas e laterais',roof:'Teto',trunk:'Tampa traseira',rear:'Para-choque traseiro'};
const catalogs={
 free:{name:'Paleta de inspiração',src:null,data:{
  Brilhante:[['Azul elétrico','#125bbb'],['Vermelho intenso','#a81923'],['Verde profundo','#17694f'],['Roxo metalizado','#7745a8','',1],['Cinza prata','#b9b9b9','',1],['Grafite','#40434b'],['Preto','#16191d'],['Branco','#ededed'],['Laranja','#e66a24'],['Amarelo','#efc223'],['Azul petróleo','#155e70'],['Vinho','#692c42'],['Verde oliva','#666e46'],['Champagne','#ba9d72','',1],['Carbono grafite','#252729','',false,'carbon']],
  Acetinado:[],Fosco:[]}},
 '3m':{name:'3M Série 2080',src:'https://multimedia.3m.com/mws/media/1724496O/3m-wrap-film-series-2080-brochure.pdf',data:{
  Brilhante:[['White','#e9e9e6','G10'],['Black','#16191d','G12'],['Hot Rod Red','#bd202b','G13'],['Flame Red','#df3628','G53'],['Dark Red','#85212c','G83'],['Bright Orange','#ed7220','G54'],['Burnt Orange','#a44724','G14'],['Bright Yellow','#f3ce22','G15'],['Sunflower','#e9ae24','G25'],['Light Green','#91c239','G16'],['Light Ivory','#dfd6bf','G79'],['Hot Pink','#e73983','G103']],
  Acetinado:[['White','#e8e8e4','S10'],['Black','#1a1c20','S12']],
  Fosco:[['White','#e8e7e2','M10'],['Black','#24262b','M12'],['Deep Black','#16191d','M22'],['Red','#ad252d','M13'],['Orange','#dc6c22','M54']]}},
 avery:{name:'Avery Dennison SW900',src:'https://graphics.averydennison.com/content/dam/averydennison/graphics/na/en/documents/promo/supreme-wrapping-film-color-swatch-poster.pdf',data:{
  Brilhante:[['White','#e9e8e4','SW900-101-O'],['Emerald Green','#198263','SW900-771-O'],['Dark Green','#254738','SW900-792-O'],['Lime Green','#9dcc42','SW900-731-O'],['Orange','#df6b24','SW900-373-O'],['Sea Breeze Blue','#599cb8','SW900-648-O'],['Smoky Blue','#526c86','SW900-612-O'],['Dark Blue Metallic','#233d74','SW900-653-M',1],['Black Metallic','#20242a','SW900-192-M',1],['Silver Metallic','#b7b9bd','SW900-803-M',1],['Pure Red Metallic','#c32629','SW900-401-M',1],['Vibrant Violet Metallic','#8151ad','SW900-522-M',1],['Gold Metallic','#bb984d','SW900-215-M',1],['Brown Metallic','#6b4837','SW900-929-M',1]],
  Acetinado:[['Black','#1d2025','SW900-197-O'],['Grey','#818489','SW900-833-O'],['Carmine Red','#b22032','SW900-438-O'],['Dark Blue','#253f73','SW900-682-O'],['Light Blue','#64a6cf','SW900-633-O'],['Jade','#4d857e','SW900-702-O'],['Khaki Green','#70765d','SW900-712-O'],['Yellow','#edc329','SW900-224-O'],['White','#e8e7e3','SW900-116-O'],['Silver Metallic','#aeb2b9','SW900-805-M',1],['Purple Metallic','#78539b','SW900-566-M',1],['Dark Basalt Metallic','#454751','SW900-871-M',1]],
  Fosco:[['Black','#212329','SW900-180-O'],['Dark Grey','#555a61','SW900-856-O'],['Dreamline Blue','#4c719c','SW900-616-O'],['Olive Green','#5e6e48','SW900-732-O'],['Khaki Green','#737a61','SW900-711-O'],['Orange','#da7329','SW900-321-O'],['White','#e8e7e3','SW900-102-O'],['Gunmetal Metallic','#686d74','SW900-840-M',1],['Garnet Red Metallic','#852d3b','SW900-472-M',1],['Night Blue Metallic','#2a426a','SW900-623-M',1],['Moss Green Metallic','#4d664a','SW900-737-M',1],['Purple Metallic','#725091','SW900-565-M',1]]}}
};
for(const f of finishNames.slice(1))catalogs.free.data[f]=catalogs.free.data.Brilhante;
function film(brand,finish,index){let [name,hex,code='',metal=false,texture='']=catalogs[brand].data[finish][index];return{brand,finish,index,name,hex,code,metal:!!metal,texture}}
const defaults=()=>({model:'bmw',parts:{body:film('free','Brilhante',0)},ppf:[],showPPF:true});
let state=defaults(), part='body',compare=false,renderer=null,frame=0,visible=true,activeTab='film',renderedModel=null;
const stage=$('#vehicle-stage'),canvas=document.createElement('canvas'),original=$('#vehicle-original'),loading=$('#car-loading'),status=$('#cfg-status');
let preview=$('#vehicle-photo'),displayURL='',drawSerial=0;
const say=t=>status.textContent=t;
function current(){return state.parts[part]||state.parts.body}
function getSummary(){const arr=Object.entries(state.parts).map(([p,f])=>partLabels[p]+': '+f.name+' · '+f.finish+(f.code?' · '+catalogs[f.brand].name+' '+f.code:''));arr.unshift('Modelo de estudo: '+IndustriaPhotoStudio.specs[state.model].name);
 if(state.ppf.length)arr.push('PPF transparente: '+state.ppf.map(k=>ppfLabels[k]).join(', '));return arr.join('\n')}
function quote(){let custom=Object.keys(state.parts).length>1||state.parts.body.brand!=='free'||state.parts.body.index!==0||state.parts.body.finish!=='Brilhante';return{service:state.ppf.length?(custom?'Personalização':'PPF'):'Envelopamento',summary:(state.ppf.length&&!custom?'PPF transparente; cor da carroceria apenas ilustrativa.\n':state.ppf.length?'Envelopamento + PPF.\n':'')+getSummary()}}
window.IndustriaConfigurator={getQuote:quote};
function compact(){return{m:state.model,p:Object.fromEntries(Object.entries(state.parts).map(([k,v])=>[k,[v.brand,v.finish,v.index]])),a:state.ppf}}
function restore(data){if(!data||!IndustriaPhotoStudio.specs[data.m])return;let next=defaults();next.model=data.m;
 for(let k of Object.keys(partLabels)){let a=data.p?.[k];if(Array.isArray(a)&&catalogs[a[0]]?.data[a[1]]?.[a[2]]&&Number.isInteger(a[2]))next.parts[k]=film(...a);}
 next.ppf=Array.isArray(data.a)?[...new Set(data.a.filter(v=>Object.hasOwn(ppfLabels,v)))]:[];state=next;}
function load(){try{let q=new URL(location.href).searchParams.get('projeto');if(q)restore(JSON.parse(decodeURIComponent(atob(q.replace(/-/g,'+').replace(/_/g,'/')))));else{let local=localStorage.getItem('industria-config-v5')||localStorage.getItem('industria-config-v4');if(local)restore(JSON.parse(local));}}catch(e){}}
function save(){try{localStorage.setItem('industria-config-v5',JSON.stringify(compact()));}catch(e){}}
function shareUrl(){if(!/^https?:/.test(location.protocol))return '';let url=new URL(location.href);url.searchParams.set('projeto',btoa(encodeURIComponent(JSON.stringify(compact()))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''));url.hash='estudio';return url.href}
// Render at the source photo's full resolution in a detached canvas, then present
// a decoded, lossless PNG as a native image. Thumbnail decoding and the visible
// sticky image's compositing are entirely independent of the paint buffer.
function requestDraw(){if(!renderer)return;drawSerial++;if(frame)return;frame=requestAnimationFrame(()=>{frame=0;drawNow().catch(handleDrawError)})}
function handleDrawError(err){console.error('Estúdio fotográfico:',err);loading.hidden=false;loading.textContent='A visualização não pôde ser carregada. A configuração e o orçamento continuam disponíveis.';preview.hidden=true;original.hidden=false;}
function losslessFrame(){return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Falha ao criar a imagem HD')),'image/png'))}
async function drawNow(forceCustom=false){
 if(!renderer)return false;const ticket=++drawSerial,model=state.model,isCompare=forceCustom?false:compare;
 if(renderedModel!==model){original.src=renderer.srcFor(model);original.alt=IndustriaPhotoStudio.specs[model].name+' em estúdio';preview.hidden=true;original.hidden=false;loading.hidden=false;loading.textContent='Preparando veículo…';}
 try{
  const ok=await renderer.draw(state,isCompare);if(!ok||ticket!==drawSerial||state.model!==model)return false;
  const blob=await losslessFrame();if(ticket!==drawSerial||state.model!==model)return false;
  const url=URL.createObjectURL(blob),next=new Image();
  next.id='vehicle-photo';next.alt=(isCompare?'Imagem original de ':'Simulação de ')+IndustriaPhotoStudio.specs[model].name;next.width=canvas.width;next.height=canvas.height;next.decoding='async';
  try{await new Promise((resolve,reject)=>{next.onload=resolve;next.onerror=()=>reject(Error('Falha na leitura da imagem HD'));next.src=url})}
  catch(e){URL.revokeObjectURL(url);throw e}
  if(ticket!==drawSerial||state.model!==model){URL.revokeObjectURL(url);return false;}
  if(next.naturalWidth!==canvas.width||next.naturalHeight!==canvas.height){URL.revokeObjectURL(url);throw Error('Resolução da prévia inesperada')}
  preview.replaceWith(next);preview=next;original.hidden=true;loading.hidden=true;renderedModel=model;
  if(displayURL)URL.revokeObjectURL(displayURL);displayURL=url;
  stage.dataset.rendered=model+'|'+(isCompare?'original':'personalizado');stage.dataset.renderQuality=next.naturalWidth+'x'+next.naturalHeight;stage.dataset.renderPipeline='png-hd';stage.dataset.renderRevision=String(ticket);
  return true;
 }catch(err){if(ticket!==drawSerial)return false;throw err}
}
function setCompare(on){compare=on;$('#compare-original').setAttribute('aria-pressed',String(on));$('#compare-original').textContent=on?'Voltar ao projeto':'Ver original';$('#view-hint').textContent=on?'Imagem original':'Simulação ilustrativa';$('#stage-color-label').textContent=on?'Cor original':state.parts.body.name+' · '+state.parts.body.finish;$('#ppf-badge').hidden=on||!state.showPPF||!state.ppf.length;requestDraw()}
function mark(q,value,key){$$(q).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[key]===value)))}
function renderColors(){
 let f=current(),brand=f.brand,finish=f.finish;$('#catalog-brand').value=brand;
 mark('[data-finish]',finish,'finish');$$('[data-finish]').forEach(b=>b.disabled=!catalogs[brand].data[b.dataset.finish]?.length);
 const swatches=$('#catalog-swatches');swatches.replaceChildren();
 catalogs[brand].data[finish].forEach(([name,hex,code,metal,texture],i)=>{let btn=document.createElement('button');btn.type='button';btn.className='catalog-swatch';btn.style.setProperty('--c',hex);btn.dataset.finish=finish;if(texture)btn.dataset.texture=texture;btn.title=name+(code?' · '+code:'');btn.setAttribute('aria-label',btn.title);btn.setAttribute('aria-pressed',String(i===f.index));btn.addEventListener('click',()=>{state.parts[part]=film(brand,finish,i);setCompare(false);update()});swatches.append(btn)});
 $('#color-name').textContent=f.name;$('#catalog-code').textContent=f.code?f.code+' · disponibilidade sob consulta': 'Cor de inspiração';
 let src=$('#catalog-source');src.hidden=!catalogs[brand].src;if(!src.hidden)src.href=catalogs[brand].src;
 $('#inherit-part').hidden=part==='body'||!Object.hasOwn(state.parts,part);
 $('#part-note').textContent=part==='body'?'Define a cor base de todo o veículo.':(state.parts[part]?'Cor individual aplicada.':part==='mirrors'&&state.model==='bmw'?'Capas originais até escolher uma cor.':'Acompanha a cor da carroceria.');
}
function update({model=false}={}){
 mark('[data-model]',state.model,'model');mark('[data-part]',part,'part');
 $('#model-title').textContent=IndustriaPhotoStudio.specs[state.model].name;$('#stage-model-label').textContent=IndustriaPhotoStudio.specs[state.model].name;
 renderColors();$$('#ppf-areas input').forEach(el=>el.checked=state.ppf.includes(el.value));
 $('#ppf-visual').checked=state.showPPF;$('#ppf-badge').hidden=compare||!state.showPPF||!state.ppf.length;
 const f=state.parts.body;$('#project-color-summary').textContent=f.name+' · '+f.finish;$('#stage-color-label').textContent=f.name+' · '+f.finish;
 let extras=Object.keys(state.parts).filter(k=>k!=='body').map(k=>partLabels[k]);$('#project-parts-summary').textContent=(extras.length?extras.join(', ')+' personalizados':'Carroceria completa')+(state.ppf.length?' · '+state.ppf.length+' áreas de PPF':'');
 if(model)setCompare(false);$('#view-angle').textContent=(Object.keys(IndustriaPhotoStudio.specs).indexOf(state.model)+1)+' / '+Object.keys(IndustriaPhotoStudio.specs).length;save();requestDraw();
}
function nearest(brand,finish,old){let colors=catalogs[brand].data[finish],rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),a=rgb(old.hex);let best=Infinity,index=0;colors.forEach((c,i)=>{let b=rgb(c[1]),d=a.reduce((s,v,j)=>s+(v-b[j])**2,0);if(d<best){best=d;index=i;}});return film(brand,finish,index)}
$$('[data-model]').forEach(b=>b.addEventListener('click',()=>{state.model=b.dataset.model;update({model:true});say('')}));
$$('[data-part]').forEach(b=>b.addEventListener('click',()=>{part=b.dataset.part;mark('[data-part]',part,'part');renderColors();say('')}));
$('#catalog-brand').addEventListener('change',e=>{let f=current();state.parts[part]=nearest(e.target.value,f.finish,f);setCompare(false);update();say('')});
$$('[data-finish]').forEach(b=>b.addEventListener('click',()=>{let f=current(),finish=b.dataset.finish;state.parts[part]=f.brand==='free'?film('free',finish,f.index):nearest(f.brand,finish,f);setCompare(false);update();say('')}));
$('#inherit-part').addEventListener('click',()=>{delete state.parts[part];setCompare(false);update();say('Peça vinculada à carroceria.')});
function setTab(t){setCompare(false);activeTab=t;$('#cfg-tab-film').setAttribute('aria-selected',String(t==='film'));$('#cfg-tab-ppf').setAttribute('aria-selected',String(t==='ppf'));$('#film-panel').hidden=t!=='film';$('#ppf-panel').hidden=t!=='ppf';if(t==='ppf'){state.showPPF=true;setCompare(false);update()}else{state.showPPF=false;update()}}
$('#cfg-tab-film').addEventListener('click',()=>setTab('film'));$('#cfg-tab-ppf').addEventListener('click',()=>setTab('ppf'));
for(let [k,label] of Object.entries(ppfLabels)){let el=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.value=k;el.append(input,document.createTextNode(label));$('#ppf-areas').append(el);input.addEventListener('change',()=>{state.ppf=input.checked?[...new Set([...state.ppf,k])]:state.ppf.filter(v=>v!==k);state.showPPF=true;setCompare(false);update()})}
$$('[data-preset]').forEach(b=>b.addEventListener('click',()=>{state.ppf=b.dataset.preset==='front'?['hood','front','fenders','mirrors']:b.dataset.preset==='full'?Object.keys(ppfLabels):[];state.showPPF=true;setCompare(false);update()}));
$('#ppf-visual').addEventListener('change',e=>{state.showPPF=e.target.checked;setCompare(false);update()});
function changeModel(by){const models=Object.keys(IndustriaPhotoStudio.specs);state.model=models[(models.indexOf(state.model)+by+models.length)%models.length];update({model:true});say('')}
$('#view-prev').addEventListener('click',()=>changeModel(-1));$('#view-next').addEventListener('click',()=>changeModel(1));
$('#compare-original').addEventListener('click',()=>setCompare(!compare));
$('#reset-project').addEventListener('click',()=>{const model=state.model;state=defaults();state.model=model;part='body';setCompare(false);setTab('film');update({model:true});say('Configuração restaurada.')});
function init(){if(renderer)return;try{renderer=IndustriaPhotoStudio.create(canvas,original);drawNow().catch(handleDrawError);}catch(err){handleDrawError(err)}}
load();state.showPPF=false;update();
if('IntersectionObserver' in window){const obs=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible){init();requestDraw()}},{rootMargin:'300px'});obs.observe(stage);}else init();
async function imageBlob(){if(!renderer)init();if(!renderer)throw Error('Visualização indisponível');if(frame){cancelAnimationFrame(frame);frame=0;}if(!await drawNow(true))throw Error('Projeto alterado durante a exportação');let c=document.createElement('canvas');c.width=1400;c.height=1050;let ctx=c.getContext('2d');ctx.fillStyle='#101112';ctx.fillRect(0,0,c.width,c.height);let g=ctx.createRadialGradient(700,340,60,700,340,670);g.addColorStop(0,'#606263');g.addColorStop(1,'#1b1c1e');ctx.fillStyle=g;ctx.fillRect(0,0,1400,690);
 const fit=Math.min(1400/canvas.width,690/canvas.height);const iw=canvas.width*fit,ih=canvas.height*fit;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(canvas,(1400-iw)/2,(690-ih)/2,iw,ih);if(compare)requestDraw();
 ctx.fillStyle='#f5f5f5';ctx.font='bold 32px Arial';ctx.fillText('INDUSTRIA ADESIVOS',40,54);ctx.fillStyle='#dd885f';ctx.font='18px Arial';ctx.fillText('PROJETO DE PERSONALIZAÇÃO · SIMULAÇÃO FOTOGRÁFICA',40,84);if(state.ppf.length&&state.showPPF){ctx.fillStyle='#9effd5';ctx.font='bold 16px Arial';ctx.fillText('VERDE = ÁREAS DE PPF',40,112);}
 let y=725;ctx.fillStyle='#f5f5f5';ctx.font='bold 25px Arial';for(let line of getSummary().split('\n')){let words=line.split(' '),row='';for(let word of words){let candidate=row+word+' ';if(ctx.measureText(candidate).width>1310&&row){ctx.fillText(row,40,y);y+=31;row=word+' ';}else row=candidate}if(row){ctx.fillText(row,40,y);y+=34}ctx.font='21px Arial';ctx.fillStyle='#d1d8de';}
 ctx.fillStyle='#aab6c1';ctx.font='16px Arial';ctx.fillText('Modelos e cores ilustrativos. Confirme material e cobertura com a oficina.',40,1020);
 return new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(Error('Não foi possível gerar a imagem')),'image/png'))}
function download(blob){let a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download='Industria-Adesivos-Projeto.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),15000)}
$('#download-project').addEventListener('click',async()=>{try{download(await imageBlob());say('Imagem do projeto preparada para download.')}catch(e){say('Não foi possível gerar a imagem neste navegador.')}});
const dialog=document.createElement('dialog');dialog.className='share-dialog';dialog.innerHTML='<div class="share-inner"><button type="button" id="close-share" class="cfg-icon" aria-label="Fechar compartilhamento">×</button><h3>Compartilhar projeto</h3><p id="share-note">Compartilhe a especificação do projeto ou salve a imagem.</p><textarea readonly id="share-text" rows="7" aria-label="Resumo do projeto"></textarea><div class="share-actions"><button type="button" id="copy-project" class="cfg-secondary">Copiar resumo</button><a class="btn btn-primary" id="wa-share" target="_blank" rel="noopener">WhatsApp ↗</a></div><p id="copy-feedback" role="status"></p></div>';document.body.append(dialog);
function showShare(){let link=shareUrl(),summary='Meu projeto na Industria Adesivos\n'+getSummary()+(link?'\n\n'+link:'');$('#share-text').value=summary;$('#wa-share').href='https://wa.me/?text='+encodeURIComponent(summary);$('#copy-feedback').textContent='';$('#share-note').textContent=link?'O link reabre sua configuração neste estúdio.':'Na prévia local, compartilhe o resumo; use Salvar imagem para enviar a visualização.';dialog.showModal()}
$('#close-share').addEventListener('click',()=>dialog.close());$('#copy-project').addEventListener('click',async()=>{const field=$('#share-text');try{if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(field.value);else{field.select();if(!document.execCommand('copy'))throw Error()}$('#copy-feedback').textContent='Resumo copiado.';}catch(e){field.select();$('#copy-feedback').textContent='Selecione e copie o texto acima.'}});
$('#share-project').addEventListener('click',async()=>{if(navigator.share&&renderer){try{let blob=await imageBlob(),file=new File([blob],'Industria-Adesivos-Projeto.png',{type:'image/png'});if(navigator.canShare?.({files:[file]})){await navigator.share({title:'Meu projeto · Industria Adesivos',text:getSummary()+(shareUrl()?'\n'+shareUrl():''),files:[file]});say('Compartilhamento concluído.');return}}catch(e){if(e.name==='AbortError')return;}}showShare()});
})();
