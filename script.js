const $=id=>document.getElementById(id),cv=$('cv'),cx=cv.getContext('2d');
let orig,img,sel,start;
const say=t=>$('msg').textContent=t;
const need=on=>document.querySelectorAll('.need,[data-p]').forEach(b=>b.disabled=!on);
need(false);
function make(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));return c}
function show(c){img=c;sel=null;cv.width=c.width;cv.height=c.height;paint();$('w').value=c.width;$('h').value=c.height;say(c.width+'×'+c.height+' পিক্সেল')}
function paint(){cx.clearRect(0,0,cv.width,cv.height);cx.drawImage(img,0,0);if(sel){cx.strokeStyle='#0569ff';cx.lineWidth=Math.max(2,cv.width/200);cx.strokeRect(...sel)}}
function load(f){
 if(!f||!f.type.startsWith('image/'))return say('শুধু ছবি ফাইল দিন।');
 if(f.size>15e6)return say('ফাইলটি 15 MB-র চেয়ে বড়। ছোট ছবি দিন।');
 const i=new Image(),u=URL.createObjectURL(f);
 i.onload=()=>{const s=Math.min(1,4000/Math.max(i.width,i.height));orig=make(Math.round(i.width*s),Math.round(i.height*s),g=>g.drawImage(i,0,0,g.canvas.width,g.canvas.height));URL.revokeObjectURL(u);need(true);show(orig)};
 i.onerror=()=>say('ছবিটি খোলা গেল না। JPG বা PNG দিন।');
 i.src=u;
}
$('file').onchange=e=>{load(e.target.files[0]);e.target.value=''};
const d=$('drop');
d.ondragover=e=>{e.preventDefault();d.classList.add('over')};
d.ondragleave=()=>d.classList.remove('over');
d.ondrop=e=>{e.preventDefault();d.classList.remove('over');load(e.dataTransfer.files[0])};
function resize(w,h){
 if(!(w>=1&&h>=1&&w<=6000&&h<=6000))return say('1 থেকে 6000-এর মধ্যে মাপ দিন।');
 const up=w>img.width||h>img.height;
 show(make(w,h,g=>{g.imageSmoothingQuality='high';g.drawImage(img,0,0,w,h)}));
 if(up)say(w+'×'+h+': ছবি বড় করা হয়েছে, ঝাপসা হতে পারে।');
}
$('resize').onclick=()=>resize(+$('w').value,+$('h').value);
$('w').oninput=()=>{if($('lock').checked&&img)$('h').value=Math.round($('w').value*img.height/img.width)};
$('h').oninput=()=>{if($('lock').checked&&img)$('w').value=Math.round($('h').value*img.width/img.height)};
document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{
 const[w,h,k]=b.dataset.p.split(',').map(Number),r=w/h;
 let sw=img.width,sh=img.height;
 if(sw/sh>r)sw=Math.round(sh*r);else sh=Math.round(sw/r);
 img=make(sw,sh,g=>g.drawImage(img,(sw-img.width)/2,(sh-img.height)/2));
 $('kb').value=k;$('fmt').value='jpeg';resize(w,h);
});
function turn(dir){show(make(img.height,img.width,g=>{g.translate(g.canvas.width/2,g.canvas.height/2);g.rotate(dir*Math.PI/2);g.drawImage(img,-img.width/2,-img.height/2)}))}
function flip(x,y){show(make(img.width,img.height,g=>{g.translate(x<0?img.width:0,y<0?img.height:0);g.scale(x,y);g.drawImage(img,0,0)}))}
$('rl').onclick=()=>turn(-1);$('rr').onclick=()=>turn(1);
$('fx').onclick=()=>flip(-1,1);$('fy').onclick=()=>flip(1,-1);
$('reset').onclick=()=>show(orig);
const pos=e=>{const r=cv.getBoundingClientRect(),c=(v,m)=>Math.max(0,Math.min(m,Math.round(v)));return[c((e.clientX-r.left)*cv.width/r.width,cv.width),c((e.clientY-r.top)*cv.height/r.height,cv.height)]};
cv.onpointerdown=e=>{if(!img)return;start=pos(e);cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(!start)return;const[x,y]=pos(e);sel=[Math.min(x,start[0]),Math.min(y,start[1]),Math.abs(x-start[0]),Math.abs(y-start[1])];paint()};
cv.onpointerup=cv.onpointercancel=()=>start=null;
$('crop').onclick=()=>{
 if(!sel||sel[2]<5||sel[3]<5)return say('আগে ছবির ওপর টেনে অংশ বাছুন।');
 const[x,y,w,h]=sel;show(make(w,h,g=>g.drawImage(img,-x,-y)));
};
$('dl').onclick=async()=>{
 const f=$('fmt').value,type='image/'+f,max=$('kb').value*1024;
 const out=make(img.width,img.height,g=>{if(f==='jpeg'){g.fillStyle='#fff';g.fillRect(0,0,img.width,img.height)}g.drawImage(img,0,0)});
 const blob=q=>new Promise(r=>out.toBlob(r,type,q));
 let q=+$('q').value,b=await blob(q);
 while(max&&b.size>max&&f!=='png'&&q>.1){q-=.05;b=await blob(q)}
 const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='resized.'+(b.type.split('/')[1].replace('jpeg','jpg'));a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 const kb=(b.size/1024).toFixed(1);
 say(max&&b.size>max?'ফাইল '+kb+' KB, সীমার চেয়ে বড়। মাপ কমান বা JPEG বাছুন।':'ডাউনলোড হয়েছে: '+kb+' KB');
};
