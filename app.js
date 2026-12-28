const $=s=>document.querySelector(s),q=$('#q'),fav=$('#fav'),grid=$('#grid'),dlg=$('dialog')
const icon=d=>'<svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linejoin="round"><path d="'+d+'"/></svg>'
const heart=icon('M12 21L3 12C-3 4 7-1 12 6C17-1 27 4 21 12Z'),clock=icon('M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M12 6v6l4 2')
let cat='全部',only=false,saved=[]
try{saved=JSON.parse(localStorage.recipeNames||'[]')}catch{}
saved=[...new Set(saved.map(name=>name==='电饭煲清炖排骨汤'?'电饭煲土豆排骨汤':name))]
const pic=()=>''
const meta=r=>'<span class="meta">'+clock+r[2]+' 分钟　·　'+(r.length-5)+' 步<b>'+(r[2]<=15?'新手友好':'简单易学')+'</b></span>'
function render(){
fav.innerHTML=heart+' 我的收藏'+(saved.length?' '+saved.length:'')
fav.className=only?'on':''
$('#heading').textContent=only?'我的收藏':q.value.trim()?'搜索结果':'我的菜谱'
$('nav').innerHTML=['全部','家常菜','汤羹','快手菜','素菜','主食','凉菜'].filter(c=>c==='全部'||data.some(r=>r[1].includes(c))).map(c=>'<button class="'+(cat===c?'on':'')+'">'+c+'</button>').join('')
if(!data.length){
  $('nav').innerHTML=''
  grid.innerHTML='<div id="empty"><strong>还没有收录菜谱</strong>在这个项目的对话里问我一道菜的做法，我会把它收录到这里。</div>'
  return
}
grid.innerHTML=data.map((r,i)=>{
if(only&&!saved.includes(data[i][0])||cat!=='全部'&&!r[1].includes(cat)||!q.value.trim().split(/\s+/).every(k=>(r[0]+r[1]+r[4]).includes(k)))return ''
let yes=saved.includes(data[i][0])
return '<article><button class="card" onclick="show('+i+')">'+pic(i)+'<strong>'+r[0]+'</strong>'+meta(r)+'</button><button aria-label="'+(yes?'取消收藏':'收藏')+r[0]+'" class="heart '+(yes?'saved':'')+'" onclick="toggle('+i+')">'+heart+'</button></article>'
}).join('')||'<div id="empty">'+(only&&!saved.length?'还没有收藏，点击菜谱上的爱心即可收藏':'没有匹配的菜谱，试试其他食材')+'<p><button class="primary" onclick="resetAll()">查看全部菜谱</button></p></div>'
}
function toggle(i){
saved=saved.includes(data[i][0])?saved.filter(j=>j!==data[i][0]):[...saved,data[i][0]]
try{localStorage.recipeNames=JSON.stringify(saved)}catch{}
render()
}
function resetAll(value='',mode=false){q.value=value;cat='全部';only=mode;render()}
$('#home').onclick=()=>resetAll()
fav.onclick=()=>resetAll('',!only)
$('nav').onclick=e=>{if(e.target.tagName==='BUTTON'){cat=e.target.textContent;render()}}

q.oninput=()=>resetAll(q.value,only)
$('form').onsubmit=e=>{e.preventDefault();render();$('main').scrollIntoView()}
function show(i,weight){
const options=typeof portionOptions==='undefined'?null:portionOptions[data[i][0]]
const portionKey='portion:'+data[i][0]
if(options){
  try{weight=weight||sessionStorage[portionKey];if(!options[weight])weight='400';sessionStorage[portionKey]=weight}catch{}
  if(!options[weight])weight='400'
}
if(dlg.onclose)dlg.onclose()
const recipe=options?options[weight]:data[i]
const progressKey='progress:v2:'+recipe[0]+':'+(weight||'default')
let [name,tags,time,gear,items,...steps]=recipe
$('#detail').innerHTML=pic(i)+'<div class="inside"><h2>'+name+'</h2>'+meta(data[i])+'<p>准备好'+gear+'</p><h3>食材清单 · 2 人份</h3><small>1 茶匙约 5 毫升，1 汤匙约 15 毫升</small>'+items.split('|').map(x=>'<label><input type="checkbox">'+x+'</label>').join('')+'<h3>跟着做　<small id="progress"></small></h3>'+steps.map((x,j)=>{
let [title,body]=x.split('|')
return '<div class="step"><label><input type="checkbox">'+(j+1)+'. '+title+'</label><p>'+body+'</p></div>'
}).join('')+'<button class="primary" onclick="dlg.close()">返回菜谱</button></div>'
const boxes=[...dlg.querySelectorAll('input')]
function update(){
let n=dlg.querySelectorAll('.step input:checked').length
$('#progress').textContent=n===steps.length?'全部完成，开饭啦！':n+' / '+steps.length+' 步已完成'
try{sessionStorage[progressKey]=JSON.stringify(boxes.map(b=>b.checked))}catch{}
}
try{let state=JSON.parse(sessionStorage[progressKey]||'[]');boxes.forEach((b,j)=>b.checked=!!state[j])}catch{}
dlg.onchange=update;update();if(!dlg.open)dlg.showModal()
setupShare(recipe)
if(options){
  const row=document.createElement('div')
  row.style.cssText='display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:14px 0'
  row.textContent='排骨净重'
  for(const value of Object.keys(options)){
    const b=document.createElement('button')
    b.textContent=value+' 克'
    b.setAttribute('aria-pressed',String(value===weight))
    b.style.cssText='padding:7px 15px;border-radius:24px;border:1px solid #e5c9b6;font-size:15px'
    if(value===weight)b.className='on'
    b.onclick=()=>{if(value!==weight)show(i,value)}
    row.append(b)
  }
  dlg.querySelector('.meta').after(row)
}
dlg.scrollTop=0
}
render()



function recipeImage([name,,minutes,gear,items,...steps]){
  const canvas=document.createElement('canvas')
  const ctx=canvas.getContext('2d')
  const lines=[]
  let y=60
  function paragraph(text,size=41,bold=false,color='#35291f'){
    const font=(bold?'700 ':'400 ')+size+'px "PingFang SC","Microsoft YaHei",sans-serif'
    ctx.font=font
    let line=''
    function flush(){
      lines.push({line,font,color,y})
      y+=Math.ceil(size*1.53)
      line=''
    }
    for(const ch of text){
      if(line && ctx.measureText(line+ch).width>940 && !'，。、；：！）”'.includes(ch)) flush()
      line+=ch
    }
    if(line)flush()
    y+=16
  }
  const accent='#b84318'
  paragraph('饭点儿   /   我的菜谱',36,true,accent)
  paragraph(name,64,true)
  paragraph('2 人份    ·    约 '+minutes+' 分钟    ·    '+steps.length+' 步',38,false,'#735b46')
  y+=24
  paragraph('食材清单',50,true,accent)
  for(const item of items.split('|')) paragraph('• '+item)
  paragraph('1 茶匙约 5 毫升，1 汤匙约 15 毫升',35,false,'#735b46')
  y+=26
  paragraph('准备厨具',50,true,accent)
  paragraph(gear)
  steps.forEach((step,n)=>{
    const [title,body]=step.split('|')
    y+=32
    paragraph((n+1)+'   '+title,46,true,accent)
    paragraph(body)
  })
  canvas.width=1080
  canvas.height=y+50
  ctx.fillStyle='#fffaf1'
  ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.textBaseline='top'
  for(const row of lines){
    ctx.font=row.font
    ctx.fillStyle=row.color
    ctx.fillText(row.line,64,row.y,961)
  }
  return canvas
}

function setupShare(recipe){
  const panel=document.createElement('section')
  const mobile=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1)
  panel.className='sharing'
  panel.innerHTML='<div><button class="wechat" disabled>发给微信好友</button><button class="save" disabled></button></div><small role="status">正在生成菜谱长图…</small><img hidden alt="完整菜谱长图">'
  dlg.querySelector('.meta').after(panel)
  const send=panel.querySelector('.wechat'), save=panel.querySelector('.save')
  const status=panel.querySelector('small'), image=panel.querySelector('img')
  save.textContent=mobile?'保存到相册':'保存图片'
  function ready(blob){
    if(!panel.isConnected || !dlg.open)return
    if(!blob){status.textContent='长图生成失败，请重新打开菜谱。';return}
    const url=URL.createObjectURL(blob)
    dlg.onclose=()=>{URL.revokeObjectURL(url);dlg.onclose=null}
    image.src=url
    const filename=recipe[0]+'.png'
    send.disabled=save.disabled=false
    const hint=mobile?'在分享菜单选择微信。若没有微信，保存长图后从相册发送。':'点击后将复制长图，在微信好友聊天框粘贴即可。'
    status.textContent=hint
    function preview(message){
      image.hidden=false
      status.textContent=message
    }
    save.onclick=()=>{
      if(mobile){
        preview('长按下方长图，选择“存储到照片”或“保存图片”。若只能下载，请从下载目录打开图片后存入相册。')
        return
      }
      const link=document.createElement('a')
      link.href=url
      link.download=filename
      panel.append(link)
      link.click()
      link.remove()
      status.textContent='若下载没有开始，请右键下图，选择“图片另存为”。'
      image.hidden=false
    }
    send.onclick=async()=>{
      if(!mobile){
        try{
          await navigator.clipboard.write([new ClipboardItem({'image/png':blob})])
          status.textContent='长图已复制。打开微信好友聊天框，按 '+(/Mac/.test(navigator.platform)?'⌘+V':'Ctrl+V')+' 粘贴后发送。'
        }catch{
          preview('请右键下图选择“复制图片”，再粘贴到微信好友聊天框。')
        }
        return
      }
      try{
        const files=[new File([blob],filename,{type:'image/png'})]
        if(!navigator.share || !navigator.canShare?.({files}))throw Error()
        status.textContent=hint
        await navigator.share({files})
      }catch(err){
        if(err.name==='AbortError'){status.textContent=hint;return}
        preview('请长按下图，选择“发送给朋友”，或保存图片后在微信中从相册发送。')
      }
    }
  }
  try{recipeImage(recipe).toBlob(ready,'image/png')}catch{ready(null)}
}
