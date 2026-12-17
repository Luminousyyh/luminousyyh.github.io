// The scenery is drawn locally on a character grid, including the whale and the winter pine.
(()=>{
const scene=document.querySelector('#scene'), canvas=scene.querySelector('canvas'),ctx=canvas.getContext('2d');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let winter=false,burst=-100,visible=true,t=0;
const mask=document.createElement('canvas');mask.width=600;mask.height=336;
const brush=mask.getContext('2d',{willReadFrequently:true});
brush.scale(2,2);ctx.scale(2.5,2.5);
const rnd=(i)=>{let u=Math.sin(i*267.123+42)*14357;return u-Math.floor(u)};
function path(b,d,c){b.fillStyle=c;b.fill(new Path2D(d))}
function line(d,c,w=1){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.stroke(new Path2D(d))}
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
const whale=[],pine=[];
const body=brush.createLinearGradient(90,43,133,144);
body.addColorStop(0,'#59baf8');body.addColorStop(.42,'#2486e8');body.addColorStop(1,'#074aa8');
path(brush,'M41 100C46 72 70 51 107 49C147 46 164 67 180 78C195 88 214 90 225 71C226 62 213 60 208 48Q205 39 204 30Q228 30 234 52C240 39 257 36 274 39Q264 58 248 62Q237 64 235 78C220 121 172 140 117 140C65 140 38 125 41 100Z',body);
path(brush,'M44 108C65 129 109 111 136 110Q178 108 200 106C178 128 153 135 122 138C77 140 51 130 44 108Z','#96d9ff');
path(brush,'M43 111Q67 126 115 115Q142 111 177 115Q130 150 77 134Q51 128 43 111Z','#e7f5ff');
path(brush,'M131 94Q155 91 170 111T187 125C166 132 144 125 131 94Z','#064db1');
path(brush,'M55 82Q88 42 133 59Q90 53 55 82Z','#a6e3ff');
paint(whale,'#88890x+=o%#X0#',3.15);
brush.clearRect(0,0,300,168);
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
function sea(){
 for(let i=0;i<4;i++)for(let j=0;j<19;j++){
   const x=15+j*14+i*8+rnd(j*41+i)*7+Math.sin(t+i)*3,y=130+6*i+2*Math.sin(j+i+t);
   if(rnd(i*98+j*5)<.35||Math.abs(150-x)>135-i*20)continue;
   ctx.fillStyle=['#589ee9','#2486d7','#8cc6ed','#a1d5f0'][i];
   ctx.fillRect(x,y,4+rnd(j+8)*14,1.35)
 }
}
function summer(){
 const a=t-burst, jump=a<1?Math.sin(a*Math.PI):0;
 for(const [i,p] of [[20,92,5],[161,32,7],[271,79,7],[184,48,3],[34,57,3],[247,100,4]].entries()){
   star(p[0],p[1],p[2]+Math.sin(t*1.8+i)*1.1,i%2?'#f2a628':'#3284d7');
 }
 ctx.save();ctx.translate(0,Math.sin(t*1.7)*2.5-jump*12);stamps(whale);
 dot(80,91,4.5,'#062e60');dot(79,89.7,1.38,'white');
 line('M42 106 Q55 117 76 106','#0e4985',1.85);
 for(let i=0;i<4;i++)line('M'+(67+i*11)+' 119q3 8 13 13','#98cbee',1.2);
 const arc=3*Math.sin(2*t)+jump*5;
 for(let i=-1;i<2;i+=2){
   ctx.save();ctx.translate(97,47);ctx.scale(i,1);
   line('M0 0Q5 '+(-30-arc)+' 24 -23','#3399ed',2.7);
   line('M3 0Q12 -17 21 -12','#6dbdf7',1.9);
   dot(30,-20+arc*.7,2.7,'#4ba6ee');dot(38,-13+arc*.7,1.5,'#75c6fa');
   ctx.restore()
 }
 dot(96,11+arc*.6,2.2,'#66b9f8');ctx.restore();
 sea();
 if(a<1.5)for(let j=1;j<29;j++){
    let x=99+(rnd(j)-.5)*a*210,y=51-(rnd(j+44)*125+36)*a+120*a*a;
    if(y<138)dot(x,y,1+rnd(j+57)*1.8,'#459ee9');
 }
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
function render(){ctx.clearRect(0,0,300,168);winter?snow():summer()}
window.drawScene=dark=>{winter=dark;burst=-100;render()};
scene.addEventListener('click',()=>{burst=t;if(calm){t+=.48;render();setTimeout(()=>{t+=2;render()},800)}});
if('IntersectionObserver' in window)new IntersectionObserver(entries=>visible=entries[0].isIntersecting).observe(scene);
let last=0;
function frame(ms){if(ms-last>60){if(visible&&!document.hidden){t+=Math.min(.1,(ms-last)/1000);render()}last=ms}requestAnimationFrame(frame)}
if(!calm)requestAnimationFrame(frame);
})();
