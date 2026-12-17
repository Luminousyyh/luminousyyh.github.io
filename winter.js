// An original winter pine on a character grid.
(()=>{
const scene=document.querySelector('#scene'), canvas=scene.querySelector('canvas'),ctx=canvas.getContext('2d');
let calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let winter=false,burst=-100,visible=true,t=0,frameId=0;
const mask=document.createElement('canvas');mask.width=600;mask.height=336;
const brush=mask.getContext('2d',{willReadFrequently:true});
brush.scale(2,2);ctx.scale(2.5,2.5);
const rnd=(i)=>{let u=Math.sin(i*267.123+42)*14357;return u-Math.floor(u)};
function path(b,d,c){b.fillStyle=c;b.fill(new Path2D(d))}
function dot(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
function star(x,y,s,c){
 ctx.save();ctx.translate(x,y);ctx.scale(s/9,s/9);path(ctx,'M0 -10 Q1 -1 8 0 Q1 1 0 10 Q-1 1 -8 0 Q-1 -1 0 -10',c);ctx.restore()
}
function paint(grid,chars,step){
 const px=brush.getImageData(0,0,600,336).data;
 grid.length=0;
 for(let y=1;y<168;y+=step*1.2)for(let x=1;x<300;x+=step){
   const i=(Math.round(2*y)*600+Math.round(2*x))*4;
   if(px[i+3]<90)continue;
   const h=rnd(i);
   grid.push([x,y,'rgb('+px[i]+','+px[i+1]+','+px[i+2]+')',chars[Math.floor(h*chars.length)],h]);
 }
}
const pine=[];
for(let j=0;j<4;j++){
 const y=15+j*20,w=22+j*13;
 path(brush,'M151 '+y+' l'+(-w)+' 51q'+w+' 17 '+(w*2)+' 0z',['#8ddec9','#4acdaa','#239c91','#198287'][j]);
 path(brush,'M151 '+y+' l'+(-w)+' 51q'+(w/2)+' 10 '+(w*.65)+' -12L151 '+y+'Z','#b0efe2');
}
paint(pine,'+@x88#O0^',3.35);
const cache=new Map();
function stamps(grid){
 if(cache.has(grid)){ctx.drawImage(cache.get(grid),0,0,300,168);return}
 const texture=document.createElement('canvas');texture.width=750;texture.height=420;
 const pen=texture.getContext('2d');pen.scale(2.5,2.5);
 pen.font='bold 5.5px monospace';pen.textBaseline='middle';
 for(const [x,y,c,s,v] of grid){
   pen.fillStyle=c;
   pen.globalAlpha=.6+v*.26;pen.fillRect(x-.14,y-1.85,3.25,3.88);
   pen.globalAlpha=1;pen.fillText(s,x,y);
 }
 cache.set(grid,texture);
 ctx.drawImage(texture,0,0,300,168);
}
function snow(){
 for(let j=1;j<59;j++){
  const fast=(t-burst)<1.1?Math.sin((t-burst)*Math.PI/1.1):0;
  const x=rnd(j)*280+12+Math.sin(t+j)*4+fast*(rnd(j+21)-.5)*80;
  const y=(rnd(j+16)*180+t*(5+8*rnd(j+2))+fast*rnd(j)*60)%180-5;
  if(j%8)dot(x,y,.5+1.05*rnd(j+6),'#cbecff');else star(x,y,4,'#ffdc98')
 }
 ctx.fillStyle='#dca965';ctx.fillRect(146,130,10,16);
 for(let i=0;i<6;i++){const x=rnd(89+i)*130+51;ctx.fillStyle='#9fd4ff';ctx.fillRect(x,145+i%3*4,rnd(i)*42+11,1)}
 stamps(pine);
 for(let i=0;i<pine.length;i+=8){
  const [x,y]=pine[i];const bright=Math.sin(t*2+i);
  if(i%24===0)dot(x+1,y,1.8+.52*bright,['#ffba4b','#f3faff','#ff7c73'][i%5%3]);
 }
 star(152,18,12+Math.sin(t)*1.5,'#ffce55');star(153,18,6,'#fff6d6')
}
function render(){ctx.clearRect(0,0,300,168);snow()}
let last=0;
function frame(ms){
  if(!winter||!visible||calm)return;
  if(ms-last>60){t+=Math.min(.1,(ms-last)/1000);last=ms;render()}
  frameId=requestAnimationFrame(frame)
}
function restart(){
 cancelAnimationFrame(frameId);
 if(!winter)return;
 render();
 if(!calm&&visible)frameId=requestAnimationFrame(frame)
}
window.drawScene=dark=>{winter=dark;burst=-100;restart()};
document.addEventListener('motionchange',()=>{
 calm=document.documentElement.classList.contains('paused');
 restart();
});
scene.addEventListener('click',()=>{
 if(!winter)return;
 burst=t;if(calm){t+=.48;render();setTimeout(()=>{t+=2;render()},800)}
});
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;restart()}).observe(scene);
})();
