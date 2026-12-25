const shades=['Коралловый','Синий','Молочный','Чёрный','Олива','Сирень','Лимон','Небесный']
const filters=['none','hue-rotate(210deg) saturate(1.3)','grayscale(.95) sepia(.24) brightness(1.6)','grayscale(1) brightness(.42)','hue-rotate(61deg) saturate(.55)','hue-rotate(265deg) saturate(.57) brightness(1.26)','hue-rotate(42deg) brightness(1.45)','hue-rotate(185deg) saturate(.7) brightness(1.46)']
function sprite(x,y,w,h,style='',locks=false){
 return `<svg aria-hidden="true" style="${style}" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="xMidYMid slice"><image href="${locks?'locks':'design'}.png" width="${locks?1774:852}" height="${locks?887:1846}"/></svg>`
}
let previewNumber=0
function beadArt(name,x,y){
 const color=esc(findPart(2,name)?.color||'#905331')
 const shape=name.includes('куб')?'<rect x="-21" y="-21" width="42" height="42" rx="9"/>':name.includes('грань')?'<path d="M-10 -23H10L23 -10V10L10 23H-10L-23 10V-10Z"/>':'<circle r="23"/>'
 return `<g transform="translate(${x} ${y}) rotate(20)" fill="${color}" stroke="#36190842" stroke-width="2">${shape}<circle cx="-8" cy="-8" r="6" fill="#ffffffaa" stroke="none"/></g>`
}
function scene(model,mini=false){
 const item=model||d
 const cord=()=>item.type!=='Адресник',tag=()=>item.type!=='Шнурок'
 const uid=mini?'mini'+(++previewNumber):'studio'
 const palette=online&&findPart(1,item.color)
 const only=!cord(), lock=item.fastening==='Фиксатор', f=palette&&palette.id>19?'url(#customTone)':item.color==='Барби'?'hue-rotate(-35deg)':filters[shades.indexOf(item.color)]||'none'
 const view=mini?(only?'268 790 316 214':tag()?'60 315 732 680':'40 315 772 505'):only?'258 788 336 252':tag()?'0 303 852 755':'0 303 852 516'
 const point=(x,y,label,action)=>`<button style="left:${x}%;top:${y}%" aria-label="${label}" onclick="${action}"></button>`
 const detail=(x,y,tree)=>`<g transform="translate(${x} ${y})">${tree?'<ellipse rx="9" ry="18" stroke="#a98a47" fill="none" stroke-width="5"/><path d="M0 12L-17 37H-10L-27 59H27L10 37H17Z" fill="#227054" stroke="#d3ab54" stroke-width="4"/>':'<circle r="24" fill="url(#ceramic)"/>'}</g>`
 const art=`<div class="scene"><svg viewBox="${view}" role="img" aria-label="Эскиз · ${esc(item.color)} ${esc(item.shape)}">
 <defs><filter id="customTone" color-interpolation-filters="sRGB"><feColorMatrix values="${[1,3,5].map(i=>'0.5 0.3 0.2 0 '+(parseInt((palette?.color||'#cccccc').slice(i,i+2),16)/255-.6)).join(' ')} 0 0 0 1 0"/></filter><radialGradient id="ceramic" cx=".32" cy=".23" r=".8"><stop stop-color="#fff3dc"/><stop offset=".36" stop-color="#bf8755"/><stop offset="1" stop-color="#58321f"/></radialGradient>
 <clipPath id="rope"><path d="M55 315H795V790H445V715H405V790H55Z"/></clipPath></defs>
 ${mini?'<clipPath id="'+uid+'crop"><path d="M60 315H792V795H590V1000H263V795H60Z"/></clipPath><g clip-path="url(#'+uid+'crop)">':''}
 <image href="design.png" width="852" height="1846"/>
 ${cord()&&f!=='none'?`<g clip-path="url(#rope)"><image href="design.png" width="852" height="1846" style="filter:${f}"/></g>`:''}
 ${!tag()?'<path d="M407 753L443 753" stroke="#fbf2e7" stroke-width="52"/><svg x="399" y="720" width="54" height="71" viewBox="350 716 54 71"><image href="design.png" width="852" height="1846" style="filter:'+f+'"/></svg>':''}
 ${lock&&cord()?'<svg x="352" y="314" width="148" height="95" viewBox="1197 143 128 82"><image href="locks.png" width="1774" height="887" style="filter:'+f+'"/></svg>':''}
 ${mini?`</g>${cord()?`<rect x="396" y="334" width="60" height="52" rx="6" fill="#bab2ac"/><path d="M112 596L156 654M731 596L687 654" stroke="#fbf2e7" stroke-width="53"/>${[134,709].map((x,i)=>`<svg x="${x-37}" y="604" width="74" height="42" transform="rotate(${i?-55:55} ${x} 625)" viewBox="313 739 74 42"><image href="design.png" width="852" height="1846" style="filter:${f}"/></svg>`).join('')}`:''}${tag()?'<circle cx="426" cy="880" r="28" fill="#c6bfba"/>':''}`:''}
 ${cord()?cordParts(item,detail,mini):""}
 ${online&&findPart(4,item.shape)?.photo?partPhoto(4,item.shape,426,880,'',158):item.shape&&(!mini||item.name)?'<path d="M400 854H452V906H400Z" fill="#c6bfba"/><text x="426" y="895" text-anchor="middle" font-size="32" fill="#48403c">'+esc(item.name.slice(0,10)||(mini?'':item.shape.slice(0,10)))+'</text>':''}
 </svg>${!mini&&cord()?point(50,tag()?7.6:11.3,'Регулировка',"setModal('fastening')")+sideButton(item,-1,point,tag())+sideButton(item,1,point,tag()):''}
 ${!mini&&tag()?point(50,only?36:76,'Изменить адресник',"setCategory('Адресник')"):''}</div>`
 return art.replace(/(id="|url\(#)(customTone|ceramic|rope)/g,(_,prefix,id)=>prefix+uid+id)
}
function studio(){
 const needsTag=tag()&&(!d.shape||(online&&!available(4).some(x=>x.name===d.shape)))
 const needsCord=cord()&&(!d.color||(online&&!available(1).some(x=>x.name===d.color)))
 const hint=needsCord?'Выберите цвет во вкладке «Шнурок».':needsTag?'Выберите форму во вкладке «Адресник».':''
 let cats=[...(cord()?['Шнурок']:[]),...(tag()?['Адресник']:[]),...(cord()?['Бусины','Подвески']:[])]
 if(!cats.includes(category))category=cats[0]
 const first={'Новый год':0,'Рождество':2,'Моя любовь':0,'Цветочная полянка':5,'Спортик':1,'На стиле':3,'Сочный фрукт':6,'Пляжный сезон':7,'Осенний вайб':4,'Хэллоуин':3}[d.theme]||0
 let choices=shades.map((name,i)=>`<button class="sample ${d.color===name?'selected':''}" aria-pressed="${d.color===name}" onclick="setColor('${name}')">${sprite([40,237,440,643][i%4],i===0?1294:i<4?1244:1471,i===0?110:180,i===0?96:154,i===0?'transform:none':'')}${name}</button>`).sort((a,b)=>Number(b.includes(shades[first]))-Number(a.includes(shades[first]))).join('')
 if(category!=='Шнурок')choices=panel()
 if(online||category==='Бусины'||category==='Подвески'){
 if(!online)stock=[
  {id:1,kind:2,name:'Керамическая бусина',color:'#a77955',themes:[]},
  {id:2,kind:3,name:'Ёлочка',themes:[]},
  ...(!d.theme||['Новый год','Рождество'].includes(d.theme)
    ?winter.beads.map((name,asset)=>({id:asset+3,kind:2,name,asset,themes:[]})):[])
 ]
 const k=['','Шнурок','Бусины','Подвески','Адресник'].indexOf(category)
 choices=samples(k)
 if(!available(k).length){
  const reset=d.theme&&stock.some(x=>x.kind===k)
  choices=`<div style="grid-column:1/-1"><p class="muted">${reset?'Для этой темы нет вариантов.':'Сейчас нет доступных вариантов.'}</p>${reset?'<button class="text-btn" onclick="setTheme(\'\')">Показать все материалы</button>':(k===1||k===4)?'<button class="text-btn" onclick="home()">Сохранить черновик и выйти</button>':''}</div>`
 }
 if((k===2||k===3)&&available(k).length)choices='<p class="partHelp">Листайте для выбора. Удерживайте деталь для переноса или нажмите «+».</p><div class="samples partsGrid">'+choices+'</div>'
 else if(k!==1)choices='<div class="samples">'+choices+'</div><p class="muted">'+(k===4?'Выбери форму. Кличку и телефон добавим дальше.':'Повторное нажатие убирает деталь. Можно пропустить.')+'</p>'
 }
 return `<section class="studio"><div class="stage"><header><button aria-label="На главную" onclick="home()">${sprite(40,47,55,54,'width:60%')}</button>${sprite(379,45,95,65,'width:11cqw;margin-top:1.2cqw')}<button onclick="setModal('themes')">${sprite(728,35,78,75,'width:8.7cqw')}${esc(d.theme||'Выбрать тему')}</button></header>
 <h1>Собираем красоту</h1><p>1 из 4</p><div class="segments"><i></i><i></i><i></i><i></i></div></div>
 ${error?'<p role="alert" class="error">'+esc(error)+'</p>':''}
 ${scene()}<section class="tray"><nav>${cats.map(c=>`<button class="${category===c?'on':''}" onclick="setCategory('${c}')">${c}</button>`).join('')}</nav>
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
// Centreline samples on design.png, from the tag towards the left knot.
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
 const caps=tip<0?'':[-1,1].map(side=>`<image class="mould" href="parts/aglet-${tip}.png" transform="translate(${426+side*337} 392) rotate(${-side*70})" x="-40" y="-40" width="80" height="80"/>`).join('')
 return caps+arrangement(item).map(({name,pos,kind,size:step},i)=>{
   const [x,y,angle]=onStrand(Math.abs(pos),Math.sign(pos))
   const attr=mini?'':`data-oncord="${i}"`
   const hit=`<circle cy="${kind===3?19:0}" r="${Math.min(60,step*.6)}" fill="transparent"/>`
   if(kind===3)return `<g ${attr} transform="translate(${x} ${y}) scale(${step/68})">${hit}${partPhoto(3,name,0,18,detail(0,0,true),66)}</g>`
   const part=findPart(2,name)
   const id=part?.asset??winter.beads.indexOf(name)
   const size=Math.min(116,step*1.1)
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
function partTile(x){
 const n=d[partKey(x.kind)].filter(name=>name===x.name).length
 return `<div class="partTile"><button class="sample ${n?'selected':''}" data-part="${x.id}" onclick="adjustPart(${x.id},1)" aria-label="Добавить: ${esc(x.name)}">${picture(x)}<span>${esc(x.name)}</span></button>
 <div class="stepper ${n?'filled':''}" role="group" aria-label="${esc(x.name)}"><button aria-label="Уменьшить: ${esc(x.name)}" ${n?'':'disabled'} onclick="adjustPart(${x.id},-1)">−</button><output>${n}</output><button aria-label="Увеличить: ${esc(x.name)}" onclick="adjustPart(${x.id},1)">+</button></div></div>`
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
 return best<125?result:null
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
 const pos=nearestPoint(svg,e)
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
 const {source,svg,index,part,ghost}=drag
 clearTimeout(drag.timer)
 source.classList.remove("held")
 drag=null
 if(!ghost)return
 ghost.remove();source.classList.remove('moving')
 if(e.type!=='pointerup'||!svg.isConnected)return
 const cancelClick=event=>{event.preventDefault();event.stopImmediatePropagation()}
 document.addEventListener('click',cancelClick,true)
 setTimeout(()=>document.removeEventListener('click',cancelClick,true),0)
 const pos=nearestPoint(svg,e)
 if(pos===null)return
 const parts=arrangement(d)
 if(index!=null)parts.splice(+index,1)
 parts.push({name:part.name,kind:part.kind,pos})
 applyParts(parts)
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(event,endDrag)

function sideButton(item,side,point,hasTag){
 const covered=arrangement(item).some(({pos})=>Math.abs(pos-side*arc[5])<80)
 if(covered)return ''
 return side<0?point(16,hasTag?43:62.5,'Выбрать бусины',"setCategory('Бусины')"):point(83,hasTag?43:62.5,'Выбрать подвески',"setCategory('Подвески')")
}
