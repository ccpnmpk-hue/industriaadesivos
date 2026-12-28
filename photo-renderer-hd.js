'use strict';
// Photographic studio renderer. Panel masks are authored for each reference photo.
// Only the blue paint pixels (and explicitly selected BMW mirror cap) are recolored.
window.IndustriaPhotoStudio=(()=>{
const W=1672,H=941,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const zones=['doors','front','rear','fenders','rearFenders','trunk','hood','roof','mirrors'];
const specs={
 bmw:{name:'BMW Série 3',wheels:[[421,636,100,96],[1234,635,98,94]],zones:{
  front:[[197,511],[315,496],[343,520],[310,566],[321,589],[302,693],[196,689]],
  rear:[[1346,545],[1408,517],[1468,493],[1497,543],[1500,651],[1355,673]],
  fenders:[[270,519],[620,462],[615,647],[532,646],[530,603],[515,551],[472,528],[418,526],[365,544],[344,576],[317,653],[311,675],[294,663]],
  rearFenders:[[1211,438],[1388,445],[1442,496],[1426,518],[1352,551],[1339,658],[1320,676],[1110,676],[1127,565],[1150,508]],
  trunk:[[1244,356],[1290,375],[1347,407],[1462,423],[1467,452],[1217,443],[1207,435]],
  hood:[[228,519],[268,496],[330,475],[425,458],[522,447],[579,440],[624,442],[640,446],[624,460],[583,469],[512,472],[453,480],[386,489],[344,501],[310,514],[280,522],[235,527]],
  roof:[[761,333],[802,321],[857,315],[923,312],[1004,312],[1091,316],[1153,320],[1194,332],[1235,348],[1249,360],[1213,349],[1173,339],[1120,333],[1062,329],[983,327],[917,329],[858,333],[817,341],[784,350]],
  mirrors:[[689,414],[700,409],[721,408],[737,410],[744,415],[744,423],[731,426],[705,427],[691,431],[686,427]]
 },neutralMirror:true},
 jetta:{name:'Volkswagen Jetta GLI',wheels:[[545,660,101,100],[1270,644,86,91]],zones:{
  front:[[200,513],[279,518],[450,530],[453,551],[431,580],[424,717],[198,719]],
  rear:[[1355,547],[1406,530],[1471,493],[1500,535],[1501,658],[1361,671]],
  fenders:[[393,527],[470,501],[678,480],[676,688],[649,692],[641,623],[614,578],[576,550],[533,547],[488,555],[448,589],[432,645],[427,711],[418,711],[417,596]],
  rearFenders:[[1241,468],[1413,467],[1466,508],[1420,543],[1378,559],[1365,656],[1172,672],[1137,650],[1172,588]],
  trunk:[[1280,401],[1374,419],[1454,426],[1466,448],[1476,469],[1280,475],[1299,436]],
  hood:[[241,519],[277,493],[341,471],[426,453],[505,444],[528,443],[550,453],[648,459],[658,460],[645,475],[610,487],[551,497],[480,511],[422,525],[327,532],[263,527]],
  roof:[[707,348],[737,336],[781,326],[843,320],[933,318],[1015,320],[1117,329],[1165,341],[1204,356],[1164,347],[1102,341],[1034,339],[960,342],[888,346],[841,355],[823,362],[779,349],[743,349]],
  mirrors:[[732,449],[746,437],[766,431],[786,431],[800,436],[809,443],[814,449],[805,454],[749,459],[732,455]]
 }},
 porsche:{name:'Porsche 911',wheels:[[515,640,110,108],[1253,633,107,108]],zones:{
  front:[[188,549],[300,553],[337,569],[426,563],[412,597],[390,712],[185,706]],
  rear:[[1355,523],[1382,517],[1458,504],[1494,526],[1498,666],[1356,685]],
  fenders:[[403,486],[702,470],[678,522],[677,671],[632,675],[624,606],[593,558],[557,532],[516,515],[467,523],[428,548],[402,603],[391,711],[377,708],[385,579]],
  rearFenders:[[1040,461],[1214,438],[1404,450],[1450,480],[1394,511],[1365,546],[1360,684],[1127,685],[1103,648],[1090,548]],
  trunk:[[1267,403],[1327,422],[1399,449],[1454,478],[1459,488],[1379,500],[1283,474],[1212,454]],
  hood:[[216,553],[250,531],[305,506],[346,484],[389,459],[445,451],[510,447],[563,446],[592,449],[626,458],[702,469],[660,474],[582,475],[488,481],[409,489],[380,497],[345,521],[316,548],[287,565],[255,562]],
  roof:[[797,345],[849,335],[906,331],[972,333],[1033,338],[1102,352],[1171,371],[1211,388],[1171,378],[1101,362],[1037,353],[976,350],[918,350],[871,355],[839,363],[823,353]],
  mirrors:[[757,460],[771,447],[792,435],[808,432],[824,435],[833,440],[838,450],[837,456],[819,459],[772,465]]
 }},
 hilux:{name:'Toyota Hilux',wheels:[[529,668,108,105],[1286,669,109,103]],zones:{
  front:[[192,478],[292,486],[463,477],[438,516],[406,574],[419,677],[190,681]],
  rear:[[1459,542],[1502,532],[1519,561],[1518,629],[1404,643],[1400,597]],
  fenders:[[292,478],[440,468],[664,457],[662,652],[642,679],[630,650],[625,600],[596,555],[557,537],[514,536],[472,553],[445,589],[430,645],[414,678],[404,633],[405,568],[422,531]],
  rearFenders:[[1173,440],[1489,440],[1493,541],[1458,567],[1408,637],[1391,652],[1171,655],[1168,634],[1180,576],[1202,530],[1239,514],[1284,517],[1355,529],[1404,557],[1422,586]],
  trunk:[[1165,411],[1494,411],[1500,442],[1167,451]],
  hood:[[215,479],[250,463],[312,446],[405,432],[515,423],[528,420],[556,423],[611,430],[592,440],[569,459],[539,465],[479,473],[428,481],[373,486],[304,491],[259,483]],
  roof:[[690,330],[734,318],[794,312],[865,306],[960,303],[1041,305],[1110,310],[1131,320],[1143,348],[1129,335],[1113,330],[1052,323],[981,323],[910,324],[831,329],[779,338],[746,333]],
  mirrors:[[688,424],[703,406],[720,402],[738,403],[750,408],[759,414],[759,420],[749,424],[716,433],[689,434]]
 }},
 seal:{name:'BYD Seal',wheels:[[445,650,103,100],[1263,649,101,98]],zones:{
  front:[[181,552],[244,552],[358,532],[359,552],[343,578],[329,713],[177,714]],
  rear:[[1363,548],[1413,523],[1481,508],[1513,564],[1505,658],[1369,688]],
  fenders:[[319,531],[427,511],[614,487],[614,681],[558,695],[549,629],[532,584],[493,554],[448,542],[395,551],[360,581],[335,637],[332,706],[303,703]],
  rearFenders:[[1209,469],[1400,470],[1451,512],[1407,541],[1375,563],[1370,691],[1146,684],[1121,657],[1150,594]],
  trunk:[[1296,401],[1380,438],[1479,458],[1488,486],[1375,495],[1250,468]],
  hood:[[203,559],[233,532],[286,508],[348,489],[420,477],[495,469],[543,464],[570,468],[602,474],[619,477],[603,486],[578,492],[510,495],[442,501],[380,512],[339,522],[298,532],[263,542],[225,558]],
  roof:[[736,376],[787,355],[841,346],[908,340],[986,339],[1061,343],[1116,350],[1180,363],[1231,379],[1267,394],[1234,386],[1186,372],[1115,360],[1051,354],[986,352],[913,352],[852,357],[804,367],[769,381]],
  mirrors:[[663,458],[671,448],[688,440],[705,438],[720,442],[730,449],[733,459],[722,464],[690,467],[663,469]]
 }},
 song:{name:'BYD Song Plus',wheels:[[500,666,96,97],[1238,665,98,96]],zones:{
  front:[[217,510],[291,494],[422,484],[423,515],[385,556],[367,668],[217,682]],
  rear:[[1340,540],[1391,505],[1460,482],[1486,567],[1475,638],[1372,641],[1354,664]],
  fenders:[[381,505],[434,483],[640,456],[635,663],[618,669],[610,611],[590,565],[551,538],[501,530],[453,537],[415,562],[391,609],[375,665],[361,663],[365,571]],
  rearFenders:[[1228,462],[1362,449],[1453,483],[1449,525],[1390,551],[1370,655],[1125,663],[1108,647],[1130,574]],
  trunk:[[1286,359],[1342,369],[1402,419],[1454,444],[1458,458],[1294,452],[1272,402]],
  hood:[[241,517],[267,492],[311,471],[363,455],[430,445],[506,438],[557,433],[585,438],[609,447],[631,449],[610,460],[580,467],[501,477],[439,484],[399,491],[348,497],[301,505],[266,517]],
  roof:[[755,337],[782,322],[828,311],[908,305],[1002,304],[1090,307],[1174,312],[1249,321],[1301,335],[1356,344],[1340,352],[1306,362],[1278,353],[1227,341],[1163,333],[1079,326],[1008,324],[930,325],[861,330],[808,337],[778,346]],
  mirrors:[[681,431],[689,421],[707,415],[723,413],[738,417],[745,422],[747,433],[730,437],[701,441],[682,440]]
 }}
};
function hsl(r,g,b){let mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;if(!d)return[0,0,l];let h=mx===r?((g-b)/d+6)%6:mx===g?(b-r)/d+2:(r-g)/d+4;return[h*60,d/(1-Math.abs(2*l-1)||1),l]}
function rgb(h,s,l){const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2;let a,b,d;if(h<60){a=c;b=x;d=0}else if(h<120){a=x;b=c;d=0}else if(h<180){a=0;b=c;d=x}else if(h<240){a=0;b=x;d=c}else if(h<300){a=x;b=0;d=c}else{a=c;b=0;d=x}return[(a+m)*255,(b+m)*255,(d+m)*255]}
function srcFor(id){return window.INDUSTRIA_PHOTOS?.[id]||document.querySelector('[data-model="'+id+'"]').dataset.photo}
function prepare(id){
 return new Promise((resolve,reject)=>{let im=new Image();im.onload=()=>{try{
 let w=im.naturalWidth,h=im.naturalHeight,sc=w/W,sy=h/H,off=document.createElement('canvas');off.width=w;off.height=h;
 let ctx=off.getContext('2d',{willReadFrequently:true});ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(im,0,0,w,h);let source=ctx.getImageData(0,0,w,h),src=source.data;
 let soft=src;
 if('filter'in ctx){ctx.clearRect(0,0,w,h);ctx.filter='blur(8px)';ctx.drawImage(im,0,0,w,h);soft=ctx.getImageData(0,0,w,h).data;ctx.filter='none'}
 // Fill per-panel zone IDs; paint segmentation is an independent color mask.
 ctx.fillStyle='rgb(24,0,0)';ctx.fillRect(0,0,w,h);
 const spec=specs[id];for(let z of zones.slice(1)){const points=spec.zones[z];if(!points)continue;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x*sc,y*sy):ctx.moveTo(x*sc,y*sy));ctx.closePath();ctx.fillStyle='rgb('+((zones.indexOf(z)+1)*24)+',0,0)';ctx.fill()}
 // Explicit wheel exclusion keeps calipers, tires, badges and alloy wheels intact.
 for(let [x,y,rx,ry] of spec.wheels){ctx.beginPath();ctx.ellipse(x*sc,y*sy,rx*sc,ry*sy,0,0,Math.PI*2);ctx.fillStyle='#000';ctx.fill()}
 let mask=ctx.getImageData(0,0,w,h).data,indices=new Uint32Array(w*h),Hh=new Uint16Array(w*h),Ss=new Uint8Array(w*h),Ll=new Uint8Array(w*h),Sl=new Uint8Array(w*h),Wt=new Uint8Array(w*h),Z=new Uint8Array(w*h);let n=0;
 for(let i=0;i<src.length;i+=4){
  let r=src[i]/255,g=src[i+1]/255,b=src[i+2]/255,z=Math.round(mask[i]/24)-1;if(z<0||z>=zones.length)continue;
  if(i/(w*4)<h*.25||i/(w*4)>h*.86)continue;
  let neutral=spec.neutralMirror&&z===8;let d=b-Math.min(r,g);if(!neutral&&(b<g||b<r||d<.040))continue;
  let [hh,ss,ll]=hsl(r,g,b);
  let weight=neutral?clamp((ll-.025)/.17)*.92:clamp((ss-.12)/.30)*clamp((hh-177)/24)*clamp((275-hh)/18)*clamp((d-.04)/.09);
  if(weight<.012)continue;
  indices[n]=i;Hh[n]=Math.round(hh*10);Ss[n]=Math.round(ss*255);Ll[n]=Math.round(ll*255);Sl[n]=Math.round((Math.max(soft[i],soft[i+1],soft[i+2])+Math.min(soft[i],soft[i+1],soft[i+2]))/2);Wt[n]=Math.round(weight*255);Z[n]=z+(neutral?16:0);n++;
 }
 off.width=1;off.height=1;
 resolve({w,h,source,indices:indices.slice(0,n),Hh:Hh.slice(0,n),Ss:Ss.slice(0,n),Ll:Ll.slice(0,n),Sl:Sl.slice(0,n),Wt:Wt.slice(0,n),Z:Z.slice(0,n),n});
 }catch(err){reject(err)}};im.onerror=()=>reject(Error('Imagem do veículo indisponível'));im.src=srcFor(id)});
}
const roughness={Brilhante:0,Acetinado:.52,Fosco:1};
function config(f){let col=f.hex, [h,s,l]=hsl(parseInt(col.slice(1,3),16)/255,parseInt(col.slice(3,5),16)/255,parseInt(col.slice(5,7),16)/255);return{h,s,l,rough:roughness[f.finish],metal:f.metal,texture:f.texture,base: f.brand==='free'&&f.index===0}}
function remap(x,mid,t){return x<mid?x*t/mid:t+(x-mid)*(1-t)/(1-mid)}
function create(canvas,original){
 let ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)throw Error('Canvas indisponível');let caches=new Map(),serial=0;const cacheLimit=matchMedia('(max-width: 760px)').matches?2:3;
 function get(id){
  // Keep fewer decoded masks on mobile; never retain all six full-resolution buffers.
  if(caches.has(id)){const hit=caches.get(id);caches.delete(id);caches.set(id,hit);return hit;}
  const work=prepare(id).catch(e=>{if(caches.get(id)===work)caches.delete(id);throw e});
  caches.set(id,work);while(caches.size>cacheLimit)caches.delete(caches.keys().next().value);return work;
 }
 async function draw(state,compare=false){
  let request=++serial,model=state.model,parts={...state.parts},ppf=state.showPPF?new Set(state.ppf):new Set();
  const prep=await get(model);if(serial!==request)return false;
  let {w,h,source,indices,Hh,Ss,Ll,Sl,Wt,Z,n}=prep;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  if(compare){ctx.putImageData(source,0,0);return true}
  const body=config(parts.body),settings=zones.map(z=>config(parts[z]||parts.body)),dst=new ImageData(new Uint8ClampedArray(source.data),w,h),d=dst.data,s=source.data;
  for(let k=0;k<n;k++){let i=indices[k],zz=Z[k],neutral=zz>=16,z=zz%16,f=settings[z],protect=ppf.has(zones[z]),override=!!parts[zones[z]],wgt=Wt[k]/255;
   if(neutral&&!override&&!protect)continue;
   let base=f.base&&!neutral;if(base&&f.rough===0&&!protect)continue;
   let hh=Hh[k]/10,ss=Ss[k]/255,ll=Ll[k]/255,sl=Sl[k]/255;
   let targetL=base?ll:remap(ll,neutral?.29:.38,f.l),softL=base?sl:remap(sl,neutral?.29:.38,f.l);
   let targetS=base?ss:clamp(f.s*(neutral?.75:Math.min(1.15,ss/.77)));
   let targetH=base?hh:(f.h+(neutral?0:(hh-221)*.28)+360)%360;
   targetL=clamp(targetL-f.rough*(.27*Math.max(0,targetL-.25)+.54*Math.max(0,targetL-softL))+.035*f.rough*(1-targetL));
   targetS*=1-.14*f.rough;
   if(f.texture==='carbon'){const x=i/4%w,y=Math.floor(i/(4*w)),u=Math.floor((x+y)/5),v=Math.floor((x-y)/5);const weave=((u%2+2)%2)^((v%2+2)%2);targetL=clamp(targetL*(weave?.95:1.045)+.005*Math.sin((x+y)*.8));}
   if(f.metal){const x=i/4%w,y=Math.floor(i/(4*w));const grain=((Math.imul(x+17,73856093)^Math.imul(y+19,19349663))>>>0)%101/100-.5;targetL=clamp(targetL+grain*.055*(.35+ll));}
   let [r,g,b]=base&&f.rough===0?[s[i],s[i+1],s[i+2]]:rgb(targetH,targetS,targetL);
   if(protect){let green=rgb(159,.82,clamp(.20+ll*.68));let stripe=(Math.floor((i/4%w+Math.floor(i/(4*w)))*.095)%9===0)?.10:0;let a=.78+stripe;r=r*(1-a)+green[0]*a;g=g*(1-a)+green[1]*a;b=b*(1-a)+green[2]*a}
   d[i]=s[i]+(r-s[i])*wgt;d[i+1]=s[i+1]+(g-s[i+1])*wgt;d[i+2]=s[i+2]+(b-s[i+2])*wgt;
  }
  ctx.putImageData(dst,0,0);return true;
 }
 return {draw,srcFor,preload:get};
}
return{create,specs};
})();
