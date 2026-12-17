// Only the game canvas and a dedicated Web Audio output enter the recording.
;(()=>{
const labels={
 start:['ضبط بازی','Record game','Записать игру'],
 stop:['پایان ضبط','Stop recording','Остановить'],
 save:['ذخیرهٔ فیلم','Save video','Скачать видео'],
 warning:['متن رمز خیالی در فیلم دیده می‌شه.','Your fictional password appears in the video.','Вымышленный пароль будет виден в записи.'],
 silent:['صدا خاموشه','Sound is off','Звук выключен'],
 error:['ضبط نشد. مرورگر به‌روز دیگری رو امتحان کن.','Recording failed. Try another modern browser.','Ошибка записи. Попробуйте другой современный браузер.'],
 wait:['در حال آماده‌سازی…','Preparing…','Обработка…']
}
const t=k=>labels[k][languages.indexOf(lang)]
const bar=document.createElement('div')
bar.className='recbar'
bar.innerHTML='<button type="button"></button><a hidden></a><output></output>'
const [button,save,note]=bar.children
const clips=new Map()
let current=null,failed=false
function render(){
 const active=current&&!current.stopping
 button.disabled=!!current&&!active
 button.classList.toggle('active',!!active)
 const seconds=active?Math.floor((performance.now()-current.start)/1000):0
 button.textContent=active?t('stop')+' · '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):t('start')
 const clip=clips.get(location.hash)
 save.hidden=!clip||!!current
 if(clip){save.href=clip.url;save.download=clip.name;save.textContent='↓ '+t('save')}
 else save.removeAttribute('href')
 note.textContent=failed?t('error'):current?.stopping?t('wait'):[muted?t('silent'):'',location.hash==='#password'?t('warning'):''].filter(Boolean).join(' · ')
}
// Password Panic uses DOM controls. Paint the same active puzzle state without
// recording the browser, cursor, keyboard or other windows.
function puzzleFrame(ctx){
 ctx.save()
 ctx.fillStyle='#faf8ef';ctx.fillRect(0,0,1080,1080)
 ctx.textAlign='center';ctx.direction=lang==='fa'?'rtl':'ltr'
 function text(value,y,size,width=900){
 ctx.font='800 '+size+'px v,Arial,sans-serif';ctx.fillStyle=ink;ctx.fillText(value,540,y,width)
 }
 function box(x,y,w,h,fill){
 ctx.beginPath();ctx.roundRect(x,y,w,h,26);ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=6;ctx.strokeStyle=ink;ctx.stroke()
 }
 text(tr('puzzle'),110,63)
 box(50,160,980,860,'white')
 text($('score').textContent,245,43)
 box(105,285,870,36,'#faf8ef')
 const n=$('progress').value
 if(n){ctx.fillStyle=lime;ctx.fillRect(119,292,842*n/50,22)}
 box(105,370,870,250,'#faf8ef')
 ctx.save();ctx.direction='ltr';ctx.textAlign='left';ctx.fillStyle=ink;ctx.font='bold 35px monospace'
 const chars=Array.from(field.value)
 const lines=[]
 let line=''
 for(const ch of chars.slice(-180)){
 if(ch==='\n'||ctx.measureText(line+ch).width>800){lines.push(line);line=''}
 if(ch!=='\n')line+=ch
 }
 lines.push(line)
 lines.slice(-5).forEach((l,i)=>ctx.fillText(l,135,420+43*i,805))
 ctx.restore()
 box(105,660,870,300,n===50?lime:'#ffe08a')
 text($('task').textContent,738,46,795)
 const words=$('demand').textContent.split(' ')
 ctx.font='800 31px v,Arial,sans-serif'
 let row='',y=800
 for(const word of words){
 if(ctx.measureText(row+' '+word).width>790){text(row,y,31,790);row='';y+=44}
 row+=(row?' ':'')+word
 }
 text(row,y,31,790)
 if(!$('numeric').hidden)text($('numeric').textContent,932,30)
 ctx.restore()
}
function release(session){
 clearInterval(session.timer)
 session.stream?.getTracks().forEach(track=>track.stop())
 window.funAudioTap=null
 current=null
 render()
}
function stop(){
 if(!current||current.stopping)return
 current.stopping=true
 clearInterval(current.timer)
 if(current.recorder.state!=='inactive')current.recorder.stop()
 render()
}
button.onclick=()=>{
 if(current)return stop()
 failed=false
 const key=location.hash
 const session={start:performance.now(),chunks:[]}
 try{
 const surface=document.createElement('canvas')
 surface.width=surface.height=1080
 const ctx=surface.getContext('2d',{alpha:false})
 const paint=()=>{
 if(key!==location.hash)return
 if(key==='#password')puzzleFrame(ctx)
 else ctx.drawImage(canvas,0,0,1080,1080)
 }
 if(!audio)audio=new AudioContext()
 audio.resume()
 const stream=session.stream=surface.captureStream(30)
 const tap=window.funAudioTap=audio.createMediaStreamDestination()
 stream.addTrack(tap.stream.getAudioTracks()[0])
 const mimeType=['video/webm;codecs=vp8,opus','video/mp4','video/webm'].find(m=>MediaRecorder.isTypeSupported(m))
 const rec=session.recorder=new MediaRecorder(stream,{...(mimeType?{mimeType}:{}),videoBitsPerSecond:5000000})
 rec.ondataavailable=e=>{if(e.data.size)session.chunks.push(e.data)}
 rec.onerror=()=>{failed=true;stop()}
 rec.onstop=()=>{
 if(!failed&&session.chunks.length){
 const type=session.chunks[0].type||rec.mimeType
 const blob=new Blob(session.chunks,{type})
 const prior=clips.get(key)
 if(prior)URL.revokeObjectURL(prior.url)
 clips.set(key,{url:URL.createObjectURL(blob),name:'FUN-'+key.slice(1)+'-'+Date.now()+(type.includes('mp4')?'.mp4':'.webm')})
 }else failed=true
 release(session)
 }
 paint()
 rec.start(1000)
 current=session
 paint()
 let ticks=0
 session.timer=setInterval(()=>{paint();if(++ticks%10===0)render()},key==='#password'?80:33)
 render()
 }catch{failed=true;release(session)}
}
function place(){
 stop()
 failed=false
 const host=location.hash==='#password'?$('puzzle'):$('game')
 host.querySelector('.bar').after(bar)
 render()
}
addEventListener('hashchange',place)
addEventListener('pagehide',stop)
$('language').addEventListener('change',render)
$('sound').addEventListener('click',render)
place()
})()
