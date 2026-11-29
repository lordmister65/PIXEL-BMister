/* PIXEL-BMister — configurable pixel brush presets, shared by sprite and Big Canvas. */
(function(root){
'use strict';
const engine=root.PixelProfessionalTools;
if(!engine)return;
const original=engine.brushPoints;
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=(x,y,seed=0)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(seed,1442695041);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;};
const presets={
 square:{name:'Pixel sólido',shape:'square',density:100},
 circle:{name:'Redondo',shape:'circle',density:100},
 diamond:{name:'Losango',shape:'diamond',density:100},
 fine:{name:'Lápis fino',shape:'circle',density:100},
 spray:{name:'Spray pixelado',shape:'circle',density:38},
 chalk:{name:'Giz / carvão',shape:'circle',density:67},
 dithering:{name:'Dithering 50%',shape:'square',density:50},
 dots:{name:'Pontilhado',shape:'circle',density:40},
 cross:{name:'Cruz',shape:'square',density:100},
 hatch:{name:'Hachura',shape:'square',density:65},
 scatter:{name:'Textura dispersa',shape:'circle',density:43},
 leaf:{name:'Folhagem pixel',shape:'diamond',density:65}
};
const settings={preset:'square',density:100,opacity:100};
function config(){return {...settings};}
function points(x,y,size=1,shape='square'){
 const key=settings.preset;
 const preset=presets[key]||presets.square;
 const base=original(x,y,size,key==='fine'?'circle':preset.shape||shape);
 const density=clamp(settings.density,1,100)/100;
 const filtered=base.filter(p=>{
  const dx=p.x-x,dy=p.y-y;
  if(key==='cross' && dx!==0 && dy!==0)return false;
  if(key==='hatch' && Math.abs(dx+dy)%4!==0)return false;
  if(key==='dithering' && ((p.x+p.y)&1)!==0)return false;
  if(key==='dots' && ((p.x%3+3)%3!==0 || (p.y%3+3)%3!==0))return false;
  if(key==='leaf' && Math.abs(dx-dy)>Math.max(1,size/3))return false;
  if(key==='fine' && (Math.abs(dx)>0 || Math.abs(dy)>0))return false;
  const limit=['spray','chalk','scatter'].includes(key)?Math.min(density,preset.density/100):density;
  return hash(p.x,p.y,key.length)>1-limit?false:true;
 });
 return filtered.length?filtered:((key==='spray'||key==='dots'||key==='dithering')?[]:[{x,y}]);
}
engine.brushPoints=points;
root.PixelBrushLibrary={presets,config,opacity:()=>settings.opacity/100};
function initialize(){
 const select=$('brushPreset'),density=$('brushDensity'),opacity=$('brushOpacity');
 if(!select)return;
 const change=()=>{
  settings.preset=presets[select.value]?select.value:'square';
  settings.density=clamp(Number(density?.value)||100,1,100);
  settings.opacity=clamp(Number(opacity?.value)||100,1,100);
  if($('brushDensityLabel'))$('brushDensityLabel').textContent=settings.density+'%';
  if($('brushOpacityLabel'))$('brushOpacityLabel').textContent=settings.opacity+'%';
  if($('brushShape'))$('brushShape').value=presets[settings.preset].shape;
 };
 [select,density,opacity].forEach(control=>control?.addEventListener('input',change));
 const shape=$('brushShape');
 shape?.addEventListener('change',()=>{
  const k=shape.value;
  if(presets[k]){select.value=k;change();}
 });
 change();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initialize);
else initialize();
})(window);
