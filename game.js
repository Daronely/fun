const canvas=document.querySelector('canvas'),c=canvas.getContext('2d'),tau=2*Math.PI,R=248
const colors=[yellow,pink,blue,lime,'#b199ff','#ff8752','#57e6c5','#feacdf']
const fa=n=>n.toLocaleString('fa-IR')
let teams=['ایران','برزیل','ژاپن','آرژانتین'].map((name,i)=>({name,icon:['🇮🇷','🇧🇷','🇯🇵','🇦🇷'][i]}))
let team,gun=false,goal=128,items,bullets,pickup,particles,time,angle,phase,delay,muted=false,audio
function beep(f=430){
 if(muted||!audio||audio.currentTime<(beep.next||0))return
 beep.next=audio.currentTime+.045
 const o=audio.createOscillator(),g=audio.createGain()
 o.frequency.value=f;o.type='triangle';o.connect(g);g.connect(audio.destination)
 g.gain.setValueAtTime(.16,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.12)
 o.start();o.stop(audio.currentTime+.13)
}
function soundIcon(){
 $('sound').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M2 9h4l6-5v16l-6-5H2Z"/><path d="'+(muted?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8m3-11q7 7 0 14')+'"/></svg>'
 $('sound').setAttribute('aria-pressed',!muted)
}
soundIcon()
$('sound').onclick=()=>{muted=!muted;soundIcon();beep()}
$('help').onclick=()=>{if(phase==='play')toggle();document.querySelector('dialog').showModal()}
function roster(){
 $('list').replaceChildren()
 teams.forEach((t,i)=>{
 const div=document.createElement('div');div.className='row'
 div.innerHTML='<label class="photo" title="انتخاب عکس"><input type="file" accept="image/*" hidden></label><input maxlength="18" placeholder="نام تیم" aria-label="نام تیم"><button aria-label="حذف تیم">×</button>'
 const [file,name]=div.querySelectorAll('input')
 file.parentElement.append(t.img||t.icon)
 file.onchange=async()=>{
  const pic=new Image();if(!file.files.length)return
  pic.src=URL.createObjectURL(file.files[0])
  try{await pic.decode();const crop=document.createElement('canvas');crop.width=crop.height=128
   let s=Math.min(pic.width,pic.height);crop.getContext('2d').drawImage(pic,(pic.width-s)/2,(pic.height-s)/2,s,s,0,0,128,128)
   t.img=new Image();t.img.src=crop.toDataURL();await t.img.decode();roster();reset()
  }catch{alert('عکس باز نشد. یک تصویر دیگر انتخاب کن.')}finally{URL.revokeObjectURL(pic.src)}
 }
 name.value=t.name;name.oninput=()=>{t.name=name.value;reset()}
 div.lastChild.disabled=teams.length<=2;div.lastChild.onclick=()=>{teams.splice(i,1);roster();reset()}
 $('list').append(div)
 })
 $('add').disabled=teams.length>=8
}
function route(){
 team=location.hash==='#teams';$('game').hidden=!team&&location.hash!=='#balls';$('menu').hidden=!$('game').hidden
 phase='ready';scrollTo(0,0);if($('game').hidden)return
 $('title').textContent=team?'نبرد تیم‌ها':'توپ‌های دوقلو'
 $('options').innerHTML=team?'<label>حالت بازی<select id="mode"><option>نبرد نخ‌ها</option><option>اسلحه</option></select></label><small>برای تغییر عکس روی آیکن تیم بزن.</small><div id="list"></div><button id="add">+ تیم جدید</button>':'<label>تعداد هدف<select id="goal">'+[16,64,128,256,512,1024].map(n=>'<option value="'+n+'">'+fa(n)+' توپ</option>').join('')+'</select></label><p>با هر بار له شدن، دو توپ با رنگ تازه وارد میدان می‌شن.</p>'
 if(team){
 $('mode').selectedIndex=+gun;$('mode').onchange=e=>{gun=!!e.target.selectedIndex;reset()}
 $('add').onclick=()=>{teams.push({name:'تیم '+fa(teams.length+1),icon:['🐯','🦊','🐸','🐵','🐼','🦁','🐨','🐲'][teams.length]});roster();reset();$('list').scrollTop=999}
 roster()
 }else{$('goal').value=goal;$('goal').onchange=e=>{goal=+e.target.value;reset()}}
 reset()
}
const cos=Math.cos,sin=Math.sin,len=Math.hypot,random=Math.random
function velocity(p,a,s){p.vx=cos(a)*s;p.vy=sin(a)*s}
function sphere(x,y,g,a){let p={x,y,g,r:Math.max(4,30*.824**g),color:colors[g%8]};velocity(p,a,130+random()*60);return p}
function reset(){
 acc=time=angle=delay=0;phase='ready';particles=[];bullets=[];pickup=team&&gun?{x:0,y:0}:null
 items=team?teams.map((t,i)=>{
 let a=tau*i/teams.length-.75,p={...t,x:135*cos(a),y:135*sin(a),r:24,color:colors[i],hp:gun?3:1,shots:0,next:0,lines:[{x:R*cos(a),y:R*sin(a)}]}
 velocity(p,a+1+random()*1.1,195);return p
 }):[sphere(-90,90,0,1)]
 $('run').textContent='شروع بازی';draw()
}
function toggle(){
 if(!audio&&window.AudioContext)audio=new AudioContext()
 audio?.resume()
 if(phase==='end')reset()
 phase=phase==='play'?'pause':'play'
 $('run').textContent=phase==='pause'?'ادامه':'توقف'
}
$('run').onclick=toggle;$('reset').onclick=reset
onkeydown=e=>{if(e.code==='Space'&&!e.repeat&&!$('game').hidden&&!document.querySelector('dialog').open&&!/INPUT|BUTTON|SELECT/.test(e.target.tagName)){e.preventDefault();toggle()}}
function burst(p){
 for(let j=0;j<9;j++){let q={x:p.x,y:p.y,color:p.color,life:.32};velocity(q,random()*tau,50+random()*130);particles.push(q)}
}
function move(p,dt){
 p.x+=p.vx*dt;p.y+=p.vy*dt
 let d=len(p.x,p.y)
 if(d>R-p.r){
 let x=p.x/d,y=p.y/d,k=2*(p.vx*x+p.vy*y)
 p.x=x*(R-p.r);p.y=y*(R-p.r)
 if(k>0){p.vx-=k*x;p.vy-=k*y
 if(team){
 const normal=Math.atan2(-y,-x)
 const deflect=Math.atan2(p.vy*x-p.vx*y,-p.vx*x-p.vy*y)
 velocity(p,normal-Math.max(-1,Math.min(1,deflect+(random()-.5)*.6)),195)
 }
 if(team&&!gun)p.lines.push({x:x*R,y:y*R})
 if(team)beep(280)
 }}
}
function hit(p,a,b){
 let x=b.x-a.x,y=b.y-a.y,t=Math.min(1,Math.max(0,((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1)))
 return len(p.x-a.x-t*x,p.y-a.y-t*y)<p.r
}
function battle(dt){
 for(let p of items)move(p,dt)
 for(let [i,p] of items.entries())for(let q of items.slice(i+1)){
 let x=p.x-q.x,y=p.y-q.y,d=len(x,y)||.01
 if(d>=48)continue
 x/=d;y/=d
 const a=(48-d)/2;p.x+=a*x;p.y+=a*y;q.x-=a*x;q.y-=a*y
 if((p.vx-q.vx)*x+(p.vy-q.vy)*y<0){
 const dir=Math.atan2(y,x);velocity(p,dir+random()-.5,195);velocity(q,dir+Math.PI+random()-.5,195)
 }}
 if(!gun){
 for(const p of items){
 p.lines=p.lines.filter(l=>{
 if(items.some(q=>q!==p&&hit(q,p,l))){burst({...l,color:p.color});beep(670);return false}return true})
 p.hp=p.lines.length
 }
 }else{
 if(!pickup&&time>=delay){const a=random()*tau,d=random()*190;pickup={x:d*cos(a),y:d*sin(a)}}
 for(let p of items){
 if(pickup&&time-delay>1.5){
 const dir=Math.atan2(p.y-pickup.y,p.x-pickup.x)
 if(p===items.reduce((a,b)=>len(a.x-pickup.x,a.y-pickup.y)<len(b.x-pickup.x,b.y-pickup.y)?a:b)){
 pickup.x+=dt*240*cos(dir);pickup.y+=dt*240*sin(dir)
 }}
 if(pickup&&len(p.x-pickup.x,p.y-pickup.y)<48){
 pickup=null;p.shots=6;delay=time+2.6;beep(900)
 }
 if(p.shots&&p.next<=time){
 const q=items.filter(t=>t!==p).sort((a,b)=>len(a.x-p.x,a.y-p.y)-len(b.x-p.x,b.y-p.y))[0]
 let lead=len(q.x-p.x,q.y-p.y)/680,b={x:p.x,y:p.y,owner:p}
 velocity(b,Math.atan2(q.y+q.vy*lead-p.y,q.x+q.vx*lead-p.x),680)
 bullets.push(b);p.shots--;p.next=time+.31;beep(140)
 }}
 bullets=bullets.filter(b=>{
 b.x+=dt*b.vx;b.y+=dt*b.vy
 let p=items.find(p=>p!==b.owner&&len(p.x-b.x,p.y-b.y)<29)
 if(p){p.hp--;burst(p);beep(95);return false}return len(b.x,b.y)<R})
 }
 items=items.filter(p=>{if(p.hp<=0)burst(p);return p.hp>0})
 if(items.length<=1)finish()
}
function crush(dt){
 angle+=dt*1.9
 let x=cos(angle),y=sin(angle),next=[]
 for(let p of items){
 p.vy+=dt*160
 if(len(p.vx,p.vy)>270)velocity(p,Math.atan2(p.vy,p.vx),270)
 move(p,dt)
 let axial=p.x*x+p.y*y,side=p.y*x-p.x*y
 if(axial>0&&Math.abs(side)<p.r+10){
 let sign=side<0?-1:1
 if(sign>0){
 let slide=Math.max(105,p.vx*x+p.vy*y)*dt
 p.x+=x*slide;p.y+=y*slide
 }
 let shift=(p.r+10)*sign-side
 p.x-=shift*y;p.y+=shift*x
 if(len(p.x,p.y)>=R-p.r-.1&&items.length+next.length/2<goal){
 let a=Math.atan2(p.y,p.x)+Math.PI
 for(let s of [-1,1]){let dir=angle+.85+s*.42+random()*.25;next.push(sphere(160*cos(dir),160*sin(dir),p.g+1,a+s*(.2+random()*.75)))}
 burst(p);beep(300+p.g*55);p.dead=true
 }else{
 let v=Math.max(95,p.vx*x+p.vy*y),w=sign>0?axial*1.9-8:-100
 p.vx=x*v-y*w;p.vy=y*v+x*w
 }}
 }
 items=items.filter(p=>!p.dead).concat(next)
 if(items.length>=goal)finish()
}
function finish(){phase='end';$('run').textContent='دوباره بازی کن';beep(980)}

function circle(x,y,r,color,w=0){
 c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill()
 if(w){c.strokeStyle=ink;c.lineWidth=w;c.stroke()}
}
function line(a,b,color,w){
 c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.strokeStyle=color;c.lineWidth=w;c.stroke()
}
function label(txt,x,y,s,color=ink){
 c.fillStyle=color;c.font='900 '+s+'px v';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,x,y,155)
}
function weapon(x,y){
 c.save();c.translate(x,y);c.rotate(-.35)
 c.fillStyle=ink;c.fillRect(-17,-11,36,14);c.fillRect(-14,0,10,15)
 c.fillStyle=yellow;c.fillRect(-14,-8,30,6);c.restore()
}
function draw(){
 c.setTransform(2,0,0,2,550,550);c.fillStyle=team?'#ff92b4':'#a79bff';c.fillRect(-275,-275,550,550)
 circle(0,3,R+9,ink);circle(0,0,R+7,'white',4);circle(0,0,R,ink)
 for(let i=-225;i<=225;i+=25)for(let j=-225;j<=225;j+=25)if(len(i,j)<R)circle(i,j,1.5,'#403e51')
 if(team&&!gun)for(let p of items)for(let l of p.lines){line(p,l,p.color,3);circle(l.x,l.y,5,p.color,2)}
 if(pickup){circle(pickup.x,pickup.y,24+sin(time*6)*2,lime);weapon(pickup.x,pickup.y)}
 for(let b of bullets)circle(b.x,b.y,5,yellow)
 for(let p of particles)circle(p.x,p.y,p.life*12,p.color)
 for(let p of items){
 circle(p.x,p.y,p.r,p.color,1.5)
 if(team){
 if(p.img){c.save();circle(p.x,p.y,21,'white');c.clip();c.drawImage(p.img,p.x-21,p.y-21,42,42);c.restore()}
 else label(p.icon,p.x,p.y+2,29)
 let y=p.y>190?p.y-35:p.y+36,x=Math.max(-197,Math.min(197,p.x))
 let txt=(p.name||p.icon)+' · '+fa(p.hp);c.font='900 15px v';let w=Math.min(164,c.measureText(txt).width+12)
 c.fillStyle=ink;c.fillRect(x-w/2,y-11,w,22);label(txt,x,y,15,'white')
 if(p.shots)weapon(p.x+19,p.y+9)
 }else circle(p.x-p.r*.3,p.y-p.r*.38,p.r*.19,'#ffffffbc')
 }
 if(!team){
 c.save();c.rotate(angle);c.fillStyle=yellow;c.fillRect(0,-10,R-2,20);c.fillStyle=ink
 for(let i=20;i<230;i+=28){c.beginPath();c.moveTo(i,-10);c.lineTo(i+12,-10);c.lineTo(i+2,10);c.lineTo(i-10,10);c.fill()}
 circle(0,0,20,'white',3);circle(0,0,8,ink);c.restore()
 }
 let info=team?fa(items.length)+' تیم در میدان':fa(items.length)+' از '+fa(goal)+' توپ'
 if(phase==='end'){
 info=team?(items.length?'برنده‌ '+(items[0].name||items[0].icon):'مساوی!'):'به '+fa(goal)+' توپ رسیدی!'
 c.fillStyle='#191823bb';c.fillRect(-275,-275,550,550);label(info,0,0,26,lime)
 }
 $('status').textContent=info+' · '+fa(Math.floor(time))+' ثانیه'
}
let last=0,acc=0
function frame(t){
 if(phase==='play'){
 acc+=Math.min(.06,(t-last)/1000)*Number($('speed').value)
 while(acc>=1/120&&phase==='play'){
 acc-=1/120;time+=1/120
 for(let p of particles){p.x+=p.vx/120;p.y+=p.vy/120;p.life-=1/120}
 particles=particles.filter(p=>p.life>0)
 if(team)battle(1/120);else crush(1/120)
 }
 draw()
 }
 last=t;requestAnimationFrame(frame)
}
onhashchange=route;route();requestAnimationFrame(frame)
