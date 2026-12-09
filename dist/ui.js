const el=id=>document.getElementById(id);
let lastMode;
const initialUpper=s=>s?s[0].toUpperCase()+s.slice(1):'';
window.gameState=function(state){
 const {mode,score,best,height,lives,flavor,flavorColor,history,sound,wind,cam}=state;
 el('stage').classList.toggle('play',mode==='playing');
 el('awning').style.setProperty('--cam',Math.min(innerHeight*1.2,cam||0)+'px');
 el('awning').style.opacity=String(Math.max(0,1-(cam||0)/100));
 el('score').textContent=String(score).padStart(2,'0');
 el('best').textContent=best;
 el('height').textContent=Number(height).toFixed(1);
 el('flavor').textContent=initialUpper(flavor);
 el('flavor-dot').style.background=flavorColor;
 Array.from(el('spoons').children).forEach((s,i)=>s.classList.toggle('lost',i>=lives));
 el('spoons').setAttribute('aria-label',lives+' spoons remaining');
 el('sound-label').textContent=sound?'Sound on':'Sound off';
 el('sound').setAttribute('aria-pressed',String(sound));
 el('flag').style.transform='scaleX('+(wind<0?-1:1)+') rotate('+Math.round(wind*12)+'deg)';
 el('breeze').textContent=Math.abs(wind)>.65?'Gusty breeze':'Sea breeze';
 el('pause').setAttribute('aria-label',mode==='paused'?'Resume':'Pause');
 el('pause').title=mode==='paused'?'Resume (P)':'Pause (P)';
 el('drop-label').textContent=mode==='paused'?'Resume':mode==='playing'?'Drop scoop':'Start stacking';
 el('action').style.display=['over','ending'].includes(mode)?'none':'';
 el('receipt').hidden=mode!=='over';
 if(mode==='over'&&lastMode!=='over'){
   el('order').replaceChildren(...history.map((name,i)=>{const line=document.createElement('div');line.textContent=String(i+1).padStart(2,'0')+'  '+initialUpper(name);return line}));
   el('total').textContent=history.length;
   el('verdict').textContent=score===14?'“Fourteen. My nephew does twenty, but he cheats.”':score>=10?'“A tower like that deserves its own balcony.”':score?'“A little lean gives it character, caro.”':'“We shall call this one a tasting.”';
 }
 lastMode=mode;
};
el('stage').addEventListener('click',e=>{if(e.target.closest('#receipt')&&!e.target.closest('#again'))return;window.gameInput()});
el('sound').onclick=()=>window.gameSound();
el('pause').onclick=()=>window.gamePause();
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.code==='KeyP'){e.preventDefault();if(!e.repeat)window.gamePause();return}
 if(!['Enter','Space'].includes(e.code))return;
 if(e.target.closest?.('#sound,#pause'))return;
 e.preventDefault();if(!e.repeat)window.gameInput();
});
const grain=document.createElement('canvas');
grain.width=grain.height=96;
const grainCtx=grain.getContext('2d');
const noise=grainCtx.createImageData(96,96);
for(let i=0;i<noise.data.length;i+=4){
 const value=Math.random()>.5?255:60;
 noise.data.set([value,value,value,Math.floor(Math.random()*12)],i);
}
grainCtx.putImageData(noise,0,0);
document.documentElement.style.setProperty('--grain','url('+grain.toDataURL()+')');
