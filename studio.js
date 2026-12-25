const shades=['Коралловый','Синий','Молочный','Чёрный','Олива','Сирень','Лимон','Небесный']
function sprite(x,y,w,h,style='',locks=false){
 return `<svg aria-hidden="true" style="${style}" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="xMidYMid slice"><image href="${locks?'locks':'design'}.png" width="${locks?1774:852}" height="${locks?887:1846}"/></svg>`
}
let previewNumber=0
function beadArt(name,x,y){
 const color=esc(findPart(2,name)?.color||'#905331')
 const shape=name.includes('куб')?'<rect x="-21" y="-21" width="42" height="42" rx="9"/>':name.includes('грань')?'<path d="M-10 -23H10L23 -10V10L10 23H-10L-23 10V-10Z"/>':'<circle r="23"/>'
 return `<g transform="translate(${x} ${y}) rotate(20)" fill="${color}" stroke="#36190842" stroke-width="2">${shape}<circle cx="-8" cy="-8" r="6" fill="#ffffffaa" stroke="none"/></g>`
}
const tones=['#ec694e','#3264bc','#f3e5cb','#333237','#818447','#aa8acb','#f2d444','#80c6e8']
function threadColor(name){
 const part=findPart(1,name)
 if(part && (part.id>19 || part.color!=='#e98caf') && /^#[\da-f]{6}$/i.test(part.color))return part.color
 return tones[shades.indexOf(name)] || (name==='Барби'?'#e98caf':'#c3aea0')
}
// Sweep a round textile strand along a spline. Shade the actual fibre colour,
// leaving every pixel outside the cord transparent.
const cordCache=new Map()
function renderCord(color,mode){
 const key=color+mode
 if(cordCache.has(key))return cordCache.get(key)
 const sample=mode==='sample', scale=sample?2:1.5
 const canvas=document.createElement('canvas')
 const w=canvas.width=(sample?160:852)*scale,h=canvas.height=(sample?140:520)*scale
 const ctx=canvas.getContext('2d'),img=ctx.createImageData(w,h),pixels=img.data
 const depth=new Float32Array(w*h),rgb=color.slice(1).match(/../g).map(c=>parseInt(c,16))
 function tube(points,radius,layer){
  const r=radius*scale
  let length=0
  for(let i=0;i<points.length-1;i++){
   const a=points[i-1]||points[i],b=points[i],c=points[i+1],d=points[i+2]||c
   const norm=Math.hypot(c[0]-b[0],c[1]-b[1]),steps=Math.ceil(norm*scale)
   for(let j=0;j<=steps;j++){
    const t=j/steps
    function axis(k){
     const u=b[k],v=c[k],p=(v-a[k])/2,q=(d[k]-u)/2
     return u+t*(p+t*(3*(v-u)-2*p-q+t*(2*(u-v)+p+q)))
    }
    const x=axis(0)*scale,y=(axis(1)-(sample?0:300))*scale
    const dx=c[0]-b[0],dy=c[1]-b[1]
    const tx=dx/norm,ty=dy/norm
    for(let py=Math.max(0,Math.floor(y-r));py<=Math.min(h-1,y+r);py++){
     const ny=(py-y)/r
     for(let px=Math.max(0,Math.floor(x-r));px<=Math.min(w-1,x+r);px++){
      const nx=(px-x)/r,z2=1-nx*nx-ny*ny
      if(z2<=0)continue
      const index=py*w+px,z=Math.sqrt(z2)
      if(depth[index]>=layer+z)continue
      depth[index]=layer+z
      // Store normals and fabric coordinates until the visible surface is known.
      const k=index*4
      pixels[k]=127+nx*127;pixels[k+1]=127+ny*127
      pixels[k+2]=((length+t*norm+(nx*tx+ny*ty)*radius)%10)*25.5
      pixels[k+3]=127+127*(ny*tx-nx*ty)
     }
    }
   }
   length+=norm
  }
 }
 if(sample){
  for(let y of [20,62,104])tube([[-30,y+39],[45,y],[108,y],[190,y+39]],19,0)
 }else{
  const mirror=([x,y])=>[852-x,y]
  const tail=[[426,372],[519,360],[587,348],[666,359],[761,392]]
  const half=[...strand,...tail]
  tube([...half.slice(1).reverse().map(mirror),...half],13,0)
  if(mode==='knots'){
   for(let x of [342,510]){
    for(let i=-1;i<=1;i++){
     const cx=x+i*15
     tube([[cx-7,351],[cx-3,346],[cx+3,355],[cx+5,375],[cx+2,386],[cx-5,383]],9,2)
    }
   }
  }
 }
 for(let i=0;i<depth.length;i++){
  if(!depth[i])continue
  const k=4*i,nx=pixels[k]/127-1,ny=pixels[k+1]/127-1,z=depth[i]%2
  const u=pixels[k+2]*Math.PI*2/255,v=Math.asin(pixels[k+3]/127-1)*9
  const weave=Math.cos(u+v)*Math.cos(u-v)+.42*Math.sin(4*u+3*v)
  const light=Math.max(0,.82*z-.49*ny-.28*nx)
  const shade=.46+.64*light+.11*weave+.035*Math.sin(173*i)
  const gloss=29*Math.pow(Math.max(0,.94*z-.29*ny-.16*nx),12)
  for(let j=0;j<3;j++)pixels[k+j]=rgb[j]*shade+gloss
  pixels[k+3]=Math.min(255,z*780)
 }
 ctx.putImageData(img,0,0)
 const url=canvas.toDataURL()
 if(cordCache.size>=32)cordCache.delete(cordCache.keys().next().value)
 cordCache.set(key,url)
 return url
}
function cordSample(name){
 return `<svg viewBox="0 0 160 140" aria-hidden="true"><image href="${renderCord(threadColor(name),'sample')}" width="160" height="140"/></svg>`
}
function necklace(item,metal){
 const lock=item.fastening==='Фиксатор'
 return `<image class="mould" href="${renderCord(threadColor(item.color),lock?'lock':'knots')}" y="300" width="852" height="520"/>`+(lock?`<g fill="${metal}" stroke="#665443" stroke-width="2">
 <rect x="402" y="314" width="48" height="30" rx="9"/>
 <rect x="380" y="331" width="92" height="61" rx="20"/>
 <path d="M398 349H454M398 359H454M398 369H454" stroke-linecap="round" stroke-width="4" opacity=".55"/></g>`:'')
}
function scene(model,mini=false){
 const item=model||d, cord=item.type!=='Адресник',tag=item.type!=='Шнурок'
 const uid='art'+(++previewNumber),metal='url(#'+uid+')'
 const view=!cord?'238 775 376 225':tag?'0 285 852 720':'0 285 852 605'
 const point=(x,y,label,action)=>`<button style="left:${x}%;top:${y}%" aria-label="${label}" onclick="${action}">+</button>`
 const charm=()=>`<ellipse rx="11" ry="23" stroke="${metal}" fill="none" stroke-width="7"/><path d="M0 16L-17 39H-10L-27 61H27L10 39H17Z" fill="#227054" stroke="#d3ab54" stroke-width="4"/>`
 return `<div class="scene"><svg viewBox="${view}" role="img" aria-label="Эскиз · ${esc(item.color)} ${esc(item.shape)}">
 <defs><linearGradient id="${uid}" x2="95%" y2="35%"><stop stop-color="#b79778"/><stop offset=".29" stop-color="#fff5dc"/><stop offset=".63" stop-color="#ddc3a6"/><stop offset=".92" stop-color="#fff6e6"/><stop offset="1" stop-color="#c5a688"/></linearGradient></defs>
 ${cord?necklace(item,metal)+cordParts(item,charm,mini):''}
 ${tag?dogTag(item,cord,metal):''}</svg>
 ${!mini&&cord?sideButton(item,-1,point,tag)+sideButton(item,1,point,tag):''}
 ${!mini&&tag?point(50,cord?84:48,'Изменить адресник',"setCategory('Адресник')"):''}</div>`
}
function regulation(){
 return `<div class="regulation"><button onclick="setModal('fastening')">Регулировка ›</button>${['Два узла','Фиксатор'].map(f=>`<button aria-pressed="${d.fastening===f}" onclick="setFastening('${f}')">${f}</button>`).join('')}</div>`
}
function studio(){
 const needsTag=tag()&&(!d.shape||(online&&!available(4).some(x=>x.name===d.shape)))
 const needsCord=cord()&&(!d.color||(online&&!available(1).some(x=>x.name===d.color)))
 const hint=needsCord?'Выберите цвет во вкладке «Шнурок».':needsTag?'Выберите форму во вкладке «Адресник».':''
 let cats=[...(cord()?['Шнурок']:[]),...(tag()?['Адресник']:[]),...(cord()?['Бусины','Подвески']:[])]
 if(!cats.includes(category))category=cats[0]
 const first={'Новый год':0,'Рождество':2,'Моя любовь':0,'Цветочная полянка':5,'Спортик':1,'На стиле':3,'Сочный фрукт':6,'Пляжный сезон':7,'Осенний вайб':4,'Хэллоуин':3}[d.theme]||0
 let choices=shades.map((name,i)=>`<button class="sample ${d.color===name?'selected':''}" aria-pressed="${d.color===name}" onclick="setColor('${name}')">${cordSample(name)}${name}</button>`).sort((a,b)=>Number(b.includes(shades[first]))-Number(a.includes(shades[first]))).join('')
 if(category!=='Шнурок')choices=panel()
 if(online||category==='Бусины'||category==='Подвески'){
 if(!online)stock=[
  {id:1,kind:2,name:'Керамическая бусина',color:'#a77955',themes:[]},
  ...extras.materials.map((name,i)=>({id:100+i,kind:2,name,asset:21+i,themes:[]})),
  ...(!d.theme||['Новый год','Рождество'].includes(d.theme)
    ?extras.charms.map((name,asset)=>({id:200+asset,kind:3,name,asset,themes:[]})):[]),
  {id:2,kind:3,name:'Ёлочка',themes:[]},
  ...(!d.theme||['Новый год','Рождество'].includes(d.theme)
    ?winter.beads.map((name,asset)=>({id:asset+3,kind:2,name,asset,themes:[]})):[])
 ]
 const k=['','Шнурок','Бусины','Подвески','Адресник'].indexOf(category)
 choices=k===2||k===3?'':samples(k)
 if(!available(k).length){
  const reset=d.theme&&stock.some(x=>x.kind===k)
  choices=`<div style="grid-column:1/-1"><p class="muted">${reset?'Для этой темы нет вариантов.':'Сейчас нет доступных вариантов.'}</p>${reset?'<button class="text-btn" onclick="setTheme(\'\')">Показать все материалы</button>':(k===1||k===4)?'<button class="text-btn" onclick="home()">Сохранить черновик и выйти</button>':''}</div>`
 }
 if((k===2||k===3)&&available(k).length)choices=partPicker(k)
 else if(k!==1)choices='<div class="samples">'+choices+'</div><p class="muted">'+(k===4?'Выбери форму. Кличку и телефон добавим дальше.':'Повторное нажатие убирает деталь. Можно пропустить.')+'</p>'
 }
 if(category==='Адресник'&&(!online||available(4).length))choices=tagOptions()
 return `<section class="studio"><div class="stage"><header><button aria-label="На главную" onclick="home()">${sprite(40,47,55,54,'width:60%')}</button>${sprite(379,45,95,65,'width:11cqw;margin-top:1.2cqw')}<button onclick="setModal('themes')">${sprite(728,35,78,75,'width:8.7cqw')}${esc(d.theme||'Выбрать тему')}</button></header>
 <h1>Собираем красоту</h1><p>1 из 4</p><div class="segments"><i></i><i></i><i></i><i></i></div></div>
 ${error?'<p role="alert" class="error">'+esc(error)+'</p>':''}
 ${scene()}<section class="tray">${cord()?regulation():""}<nav>${cats.map(c=>`<button class="${category===c?'on':''}" onclick="setCategory('${c}')">${c}</button>`).join('')}</nav>
 ${category==='Шнурок'?'<div class="samples">'+choices+'</div>':choices}
 </section>
 ${hint?'<p class="tagHint" id="tagHint">'+hint+'</p>':''}
 <footer><strong>от ${price().toLocaleString('ru-RU')} ₽</strong><button ${hint?'disabled aria-describedby="tagHint"':''} onclick="nextBuilder()">Дальше →</button></footer></section>`
}

function partPhoto(k,n,x,y,fallback,size=56){
 const part=online&&findPart(k,n)
 return part?.photo?`<image href="/photo/${part.id}?v=${stamp}" x="${x-size/2}" y="${y-size/2}" width="${size}" height="${size}"/>`:fallback
}

function winterIcon(i){
 return `<img class="winter" alt="" src="parts/bead-${i}.png">`
}
function winterSamples(){
 return '<div class="samples">'+winter.beads.map((n,i)=>`<button class="sample ${d.beads.includes(n)?'selected':''}" onclick="toggleItem('beads',winter.beads[${i}])">${winterIcon(i)}${n}</button>`).join('')+'</div>'
}
function tipsPanel(){
 return `<h3>Эглеты на кончиках</h3><div class="samples tips">${['',...winter.aglets].map((n,i)=>`<button class="sample ${(d.aglet||'')===n?'selected':''}" aria-pressed="${(d.aglet||'')===n}" onclick="d.aglet=winter.aglets[${i-1}]||'';save();render()">${i?'<img alt="" src="parts/aglet-'+(i-1)+'.png">':'<span class="material">—</span>'}${n||'Без эглетов'}</button>`).join('')}</div>
 <button class="primary wide" onclick="closeModal()">Готово</button>`
}
// Drag targets along the cord, from the tag towards the left knot.
const strand=[[426,773],[358,765],[294,747],[232,718],[176,676],[134,625],[105,580],[95,530],[104,482],[132,445],[176,411],[230,391],[292,377],[340,372]]
const arc=[0]
for(let i=1;i<strand.length;i++)arc.push(arc[i-1]+Math.hypot(...strand[i].map((x,j)=>x-strand[i-1][j])))
function onStrand(distance,side){
 const j=arc.findIndex(x=>x>=distance)
 const [x,y]=strand[j-1],dx=strand[j][0]-x,dy=strand[j][1]-y
 const t=(distance-arc[j-1])/(arc[j]-arc[j-1])
 return [426+side*(426-x-dx*t),y+dy*t,-side*Math.atan2(-dy,-dx)*180/Math.PI]
}
function cordParts(item,detail,mini){
 const tip=winter.aglets.indexOf(item.aglet)
 const caps=tip<0?'':[-1,1].map(side=>`<image class="mould" href="parts/aglet-${tip}.png" transform="translate(${426+side*347} 397) rotate(${-side*70})" x="-40" y="-40" width="80" height="80"/>`).join('')
 return caps+arrangement(item).map(({name,pos,kind,size:step},i)=>{
   const [x,y,angle]=onStrand(Math.abs(pos),Math.sign(pos))
   const attr=mini?'':`data-oncord="${i}"`
   const hit=`<circle cy="${kind===3?19:0}" r="${Math.min(60,step*.6)}" fill="transparent"/>`
   if(kind===3){
    const id=findPart(3,name)?.asset??extras.charms.indexOf(name)
    const pendant=id<0?detail():`<g class="mould">
      <ellipse rx="8" ry="17" stroke="#99632f" stroke-width="5" fill="none"/>
      <image href="parts/charm-${id}.svg" x="-35" y="10.7" width="70" height="84"/>
      <path d="M-8 0 Q-8 17 0 17 Q8 17 8 0" fill="none" stroke="#f8dfa7" stroke-width="3"/>
     </g>`
    return `<g ${attr} transform="translate(${x} ${y}) scale(${Math.min(1,step/85)})">${hit}${partPhoto(3,name,0,18,pendant,66)}</g>`
   }
   const part=findPart(2,name)
   const id=part?.asset??[...winter.beads,...extras.materials].indexOf(name)
   const size=id>=21?Math.min(id>=31?104:82,step*1.04):Math.min(116,step*1.1)
   const art=id>=0?`<image class="mould" href="parts/bead-${id}.png" x="${-size/2}" y="${-size/2-2}" width="${size}" height="${size}"/>`:`<g transform="scale(${step/53})">${beadArt(name,0,0)}</g>`
   return `<g ${attr} transform="translate(${x} ${y}) rotate(${angle})">${hit}${partPhoto(2,name,0,0,art,Math.min(101,step))}</g>`
 }).join('')
}

const partKey=k=>k===2?'beads':'charms'
function grouped(names){
 const counts=new Map()
 for(const n of names)counts.set(n,(counts.get(n)||0)+1)
 return [...counts].map(([n,q])=>q===1?n:n+' × '+q)
}
function partTile(x,label=x.name){
 const n=d[partKey(x.kind)].filter(name=>name===x.name).length
 return `<div class="partTile"><button class="sample ${n?'selected':''}" data-part="${x.id}" onclick="adjustPart(${x.id},1)" aria-label="Добавить: ${esc(x.name)}">${picture(x)}<span>${esc(label)}${x.kind===2&&x.asset>=22&&x.asset<=28?'<small style="display:block">Отверстие 3,8 мм</small>':''}</span></button>
${n ? ` <div class="stepper filled" role="group" aria-label="${esc(x.name)}"><button aria-label="Уменьшить: ${esc(x.name)}" onclick="adjustPart(${x.id},-1)">−</button><output>${n}</output><button aria-label="Увеличить: ${esc(x.name)}" onclick="adjustPart(${x.id},1)">+</button></div>` : ''}</div>`
}
// Signed arc lengths run from the left knot through the centre to the right knot.
function arrangement(item){
 const parts=[]
 for(const kind of [2,3]){
  const key=partKey(kind)
  item[key].forEach((name,index)=>{
   const pos=item.layout?.[key]?.[index]
   const fallback=kind===3?240+index*72:(index%2?1:-1)*(62+Math.floor(index/2)*75)
   parts.push({kind,name,index,pos:Number.isFinite(pos)?pos:fallback})
  })
 }
 return spaceParts(parts)
}
function spaceParts(parts){
 const edge=arc.at(-1)-10
 const gap=Math.min(105,(edge-53)/Math.max(1,Math.ceil(parts.length/2)-1))
 parts.sort((a,b)=>a.pos-b.pos)
 // Keep the two sides clear of the tag ring.
 const slots=Math.floor((edge-53)/gap+.0001)+1
 const left=Math.max(parts.length-slots,Math.min(slots,parts.filter(x=>x.pos<0).length))
 for(const side of [-1,1]){
  const row=side<0?parts.slice(0,left).reverse():parts.slice(left)
  let min=53
  row.forEach((x,i)=>{
   const distance=Math.max(min,Math.min(edge-(row.length-i-1)*gap,side*x.pos))
   x.pos=distance*side
   x.size=gap
   min=distance+gap
  })
 }
 return parts
}
function applyParts(parts){
 const tray=document.querySelector('.partsGrid')
 const offset=tray?.scrollTop||0
 d.layout={beads:[],charms:[]}
 d.beads=[];d.charms=[]
 for(const part of spaceParts(parts)){
  const key=partKey(part.kind)
  d[key].push(part.name)
  d.layout[key].push(part.pos)
 }
 error=''
 save();render()
 const grid=document.querySelector('.partsGrid')
 if(grid)grid.scrollTop=offset
}
function adjustPart(id,delta){
 const part=stock.find(x=>x.id===id)
 const parts=arrangement(d)
 if(delta<0){
  const index=parts.findLastIndex(x=>x.kind===part.kind&&x.name===part.name)
  if(index<0)return
  parts.splice(index,1)
 }else{
  const left=parts.filter(x=>x.pos<0).length
  const side=2*left<parts.length? -1:2*left>parts.length?1:part.kind===2?-1:1
  let pos=62*side
  while(parts.some(x=>Math.abs(x.pos-pos)<70))pos+=side*105
  parts.push({kind:part.kind,name:part.name,pos})
 }
 applyParts(parts)
}
function filterParts(){
 for(const k of [2,3]){
  const key=partKey(k),allowed=new Set(available(k).map(x=>x.name))
  if(d.layout?.[key])d.layout[key]=d.layout[key].filter((_,i)=>allowed.has(d[key][i]))
  d[key]=d[key].filter(n=>allowed.has(n))
 }
}
function nearestPoint(svg,e){
 const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
 let best=Infinity,result
 for(const side of [-1,1])for(let i=1;i<strand.length;i++){
  const [a,b]=strand[i-1], [x,y]=strand[i]
  const dx=x-a,dy=y-b,px=426-side*(p.x-426)
  const t=Math.max(0,Math.min(1,((px-a)*dx+(p.y-b)*dy)/(dx*dx+dy*dy)))
  const distance=Math.hypot(px-a-t*dx,p.y-b-t*dy)
  if(distance<best){
   best=distance
   result=side*Math.max(53,Math.min(arc.at(-1)-10,arc[i-1]+t*(arc[i]-arc[i-1])))
  }
 }
 // The band between snap and discard deliberately cancels a drop.
 return {pos:best<125?result:null,discard:best>160&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>46}
}
function removeFromCord(parts,index){
 const previous=parts.map(p=>({...p}))
 parts.splice(index,1)
 applyParts(parts)
 const undo=document.createElement('div')
 undo.className='cordNotice undoPart'
 undo.innerHTML='<span role="status">Деталь снята</span><button type="button">Вернуть</button>'
 document.querySelector('.studio').append(undo)
 undo.querySelector('button').onclick=()=>applyParts(previous)
 setTimeout(()=>undo.remove(),6000)
}
document.addEventListener('dragstart',e=>{
 if(e.target.closest('[data-part],[data-oncord]'))e.preventDefault()
})
let drag=null
document.addEventListener('pointerdown',e=>{
 if(e.target.closest('.partTile .sample>:last-child'))return
 const source=e.target.closest('.studio [data-part],.studio [data-oncord]')
 if(!source||!e.isPrimary||e.button!==0||drag||modal)return
 const svg=document.querySelector('.studio .scene>svg')
 const index=source.dataset.oncord
 const part=index==null?stock.find(x=>x.id===+source.dataset.part):arrangement(d)[+index]
 if(!part)return
 drag={source,svg,index,part,id:e.pointerId,x:e.clientX,y:e.clientY}
 if(index==null&&e.pointerType==='touch'){
  const pending=drag
  pending.timer=setTimeout(()=>{
   if(drag!==pending||!source.isConnected)return
   pending.held=true
   source.classList.add('held')
  },350)
 }
 source.setPointerCapture(e.pointerId)
})
document.addEventListener('touchmove',e=>{
 if(drag?.held&&e.cancelable)e.preventDefault()
},{passive:false})
document.addEventListener('contextmenu',e=>{
 if(e.target.closest('[data-part],[data-oncord]'))e.preventDefault()
})
document.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return
 const {source,svg,part}=drag
 if(drag.timer&&!drag.held){
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7){
   clearTimeout(drag.timer)
   drag=null
  }
  return
 }
 if(!drag.ghost){
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return
  const ghost=document.createElement('div')
  ghost.className='dragPart'
  const x=findPart(part.kind,part.name)
  ghost.innerHTML=x?picture(x):esc(part.name)
  document.body.append(ghost)
  drag.ghost=ghost
  source.classList.add('moving')
 }
 const {pos,discard}=nearestPoint(svg,e)
 if(drag.index!=null){
  if(!drag.notice){
   drag.notice=document.createElement('div')
   drag.notice.className='cordNotice dragNotice'
   document.body.append(drag.notice)
  }
  drag.discard=discard
  drag.ghost.classList.toggle('discard',discard)
  drag.notice.classList.toggle('discard',discard)
  drag.notice.classList.toggle('below',e.clientY<105)
  drag.notice.textContent=discard?'Отпустите, чтобы снять':pos===null?'Верните на шнурок или отведите дальше':'Отведите от шнурка, чтобы снять'
 }
 let px=e.clientX,py=e.clientY
 if(pos!==null){
  const [x,y]=onStrand(Math.abs(pos),Math.sign(pos))
  const snapped=new DOMPoint(x,y).matrixTransform(svg.getScreenCTM())
  px=snapped.x;py=snapped.y
 }
 drag.ghost.classList.toggle('snapped',pos!==null)
 drag.ghost.style.left=px+'px'
 drag.ghost.style.top=py+'px'
})
function endDrag(e){
 if(!drag||e.pointerId!==drag.id)return
 const {source,svg,index,part,ghost,notice,discard}=drag
 clearTimeout(drag.timer)
 source.classList.remove("held")
 notice?.remove()
 const target=ghost&&e.type==='pointerup'&&svg.isConnected?nearestPoint(svg,e):null
 drag=null
 if(!ghost)return
 ghost.remove();source.classList.remove('moving')
 if(!target)return
 const cancelClick=event=>{event.preventDefault();event.stopImmediatePropagation()}
 document.addEventListener('click',cancelClick,true)
 setTimeout(()=>document.removeEventListener('click',cancelClick,true),0)
 const {pos}=target
 if(index!=null&&discard&&target.discard)return removeFromCord(arrangement(d),+index)
 if(pos===null)return
 const parts=arrangement(d)
 if(index!=null)parts.splice(+index,1)
 parts.push({name:part.name,kind:part.kind,pos})
 applyParts(parts)
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&drag)endDrag({pointerId:drag.id,type:'pointercancel'})
})
for(const event of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(event,endDrag)

function sideButton(item,side,point,hasTag){
 const covered=arrangement(item).some(({pos})=>Math.abs(pos-side*arc[5])<80)
 if(covered)return ''
 return side<0?point(16,hasTag?47.2:56.2,'Выбрать бусины',"setCategory('Бусины')"):point(84,hasTag?47.2:56.2,'Выбрать подвески',"setCategory('Подвески')")
}

// Group only the visible catalog entries. Layout and quantities still use individual part names.
const families=[
 [2,'Узелок',Array.from({length:12},(_,i)=>31+i),true],
 [2,'Керамика',[22,23,24,25,26,27,28],true],
 [2,'Ёлочка',[0,4,15,16,17]],
 [2,'Звезда',[1,3,9,10]],
 [2,'Колокольчик',[2,14,20]],
 [2,'Шар',[5,8,11,18]],
 [2,'Сердце',[6,7,13,19]],
 [3,'Ёлочка',[0,4,6,13]],
 [3,'Варежка',[5,14]],
 [3,'Снеговик',[9,10]],
 [3,'Олень',[2,11,15]],
 [3,'Санта',[3,12,16]]
]
let familyIndex=-1, familyScroll=0
function showFamily(index){
 const old=familyIndex
 if(index>=0)familyScroll=document.querySelector('.partsGrid').scrollTop
 familyIndex=index
 render()
 const grid=document.querySelector('.partsGrid')
 if(index<0)grid.scrollTop=familyScroll
 document.querySelector(index<0?`[data-family="${old}"]`:'.familyBack')?.focus({preventScroll:true})
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!modal&&document.querySelector('.familyBack'))showFamily(-1)
})
function partPicker(kind){
 const groups=new Map()
 for(const x of available(kind)){
  const id=families.findIndex(([k,title,assets])=>k===kind&&(assets.includes(x.asset)||
   (k===3&&title==='Ёлочка'&&x.asset==null&&x.name==='Ёлочка')))
  const key=id<0?'single'+x.id:id
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(x)
 }
 const active=groups.get(familyIndex)
 const grid=html=>`<div class="samples partsGrid">${html}</div>`
 if(active?.length>1){
  const [,title,,colors]=families[familyIndex]
  return `<div class="familyHead"><button class="familyBack" onclick="showFamily(-1)">‹ Назад</button><strong>${title}</strong><span>${active.length} ${colors?'цветов':active.length<5?'варианта':'вариантов'}</span></div>`+
   grid(active.map(x=>partTile(x,colors?x.name.split(' · ').at(-1):x.name)).join(''))
 }
 familyIndex=-1
 const chosen=d[partKey(kind)]
 const tiles=Array.from(groups,([id,items])=>{
  if(items.length===1)return partTile(items[0])
  const [,title,,colors]=families[id]
  const picked=chosen.filter(name=>items.some(x=>x.name===name))
  const cover=items.find(x=>x.name===picked.at(-1))||items[0]
  const count=items.length
  const label=count+' '+(colors?'цветов':count<5?'варианта':'вариантов')
  return `<div class="partTile"><button class="sample family" data-family="${id}" data-part="${cover.id}" onclick="showFamily(${id})" aria-label="${title}, ${label}, на шнурке ${picked.length}">
    ${picture(cover)}${picked.length?`<b class="familyCount">×${picked.length}</b>`:''}
    <span>${title}<small>${label} ›</small></span></button></div>`
 }).join('')
 return '<p class="partHelp">Нажмите для выбора. Чтобы снять деталь, оттащите её подальше от шнурка.</p>'+grid(tiles)
}
