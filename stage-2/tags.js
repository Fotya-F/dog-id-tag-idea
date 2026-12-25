const resinColors=[
 ['Графит','#292436'],['Молоко','#fffaf1'],['Лайм','#d9fb5f'],['Манго','#ff901f'],
 ['Пион','#ff73ad'],['Сирень','#c8aeff'],['Океан','#2546af'],['Хвоя','#126657']
]
const resinShapes=['Косточка','Кружок','Ромбик','Снежинка','Сердечко']
function resinIndex(o){
 const asset=online&&findPart(4,o.shape)?.asset
 return Number.isInteger(asset)?asset:Math.max(0,resinShapes.indexOf(o.shape))
}
const resinColor=o=>resinColors.find(([label])=>label===o.tagColor)||resinColors[0]
function resinText(hex){
 const [r,g,b]=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
 return .2126*r+.7152*g+.0722*b>.179?'#100e14':'#ffffff'
}
function tagSummary(o){
 if(online&&findPart(4,o.shape)?.photo)return o.shape
 return [o.shape,resinColor(o)[0],resinIndex(o)===0&&o.tagBorder?'белая обводка':''].filter(Boolean).join(' · ')
}
function resinArt(o,icon=false){
 const index=resinIndex(o),[,color]=resinColor(o)
 const shape=[
 'M-85-46C-110-100-183-46-143-3C-184 43-113 96-85 46H85C113 96 184 43 143-3C183-46 110-100 85-46Z',
 'M0-87A87 87 0 1 1 0 87A87 87 0 1 1 0-87Z',
 'M-9-86Q0-94 9-86L108-8Q117 0 108 8L9 86Q0 94-9 86L-108 8Q-117 0-108-8Z',
 Array.from({length:6},(_,i)=>[[-26,-46],[-9,-51],[-31,-68],[-25,-75],[-7,-63],[-7,-89],[7,-89],[7,-63],[25,-75],[31,-68],[9,-51],[26,-46]].map(([x,y])=>{
  const a=i*Math.PI/3
  return [x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)].join(' ')
 }).join('L')).join('L').replace(/^/,'M')+'Z',
 'M0 86C-36 58-112 6-94-48C-80-90-27-89 0-54C27-89 80-90 94-48C112 6 36 58 0 86Z'
 ][index]||'M0-87A87 87 0 1 1 0 87A87 87 0 1 1 0-87Z'
 const name=Array.from(o.name||'').slice(0,10).join('')||'♥'
 const width=[215,140,146,101,135][index]||135
 const size=Math.min(36,width/(Array.from(name).length*.68))
 const hole=[-32,-65,-63,-43,-40][index]||-60
 const uid='resin'+(++previewNumber)
 return `<g transform="translate(426 888)" stroke-linejoin="round">
 <defs><linearGradient id="${uid}" x2=".28" y2="1"><stop stop-color="white" stop-opacity=".42"/><stop offset=".32" stop-color="white" stop-opacity="0"/><stop offset=".8" stop-opacity="0"/><stop offset="1" stop-opacity=".14"/></linearGradient></defs>
 <path d="${shape}" fill="${color}" transform="translate(0 5)" stroke="#25193145" stroke-width="4"/>
 <path d="${shape}" fill="${color}" stroke="${index===0&&o.tagBorder?'#fff': '#24183a30'}" stroke-width="${index===0&&o.tagBorder?10:2}"/>
 <path d="${shape}" fill="url(#${uid})"/>
 <circle cy="${hole}" r="8" fill="#201a26" stroke="#fff9" stroke-width="3"/>
 ${icon?'':`<text text-anchor="middle" y="12" font-family="Arial" font-weight="700" font-size="${size}" fill="${resinText(color)}" ${Array.from(name).length*24>width?'textLength="'+width+'" lengthAdjust="spacingAndGlyphs"':''}>${esc(name)}</text>`}
 </g>`
}
function dogTag(item,attached,metal){
 const y=888+([-32,-65,-63,-43,-40][resinIndex(item)]||-60)
 return partPhoto(4,item.shape,426,888,resinArt(item),180)+(attached?`<path d="M412 766 Q406 743 437 761 C450 780 444 ${y} 426 ${y} Q408 ${y} 410 787" fill="none" stroke="${metal}" stroke-width="10" stroke-linecap="round"/>`:'')
}
function tagIcon(o){
 return `<svg viewBox="250 782 352 217" aria-hidden="true">${resinArt(o,true)}</svg>`
}
function chooseTag(i){
 const shape=online?available(4)[i]?.name:resinShapes[i]
 if(!shape)return
 d.shape=shape
 if(resinIndex(d)!==0)d.tagBorder=false
 d.tagColor=resinColor(d)[0]
 error='';save();render()
}
function tagOptions(){
 const shapes=online?available(4).map(x=>x.name):resinShapes
 const selected=shapes.includes(d.shape)
 const photo=online&&findPart(4,d.shape)?.photo
 return `<div class="resinMenu"><div class="tagForms">${shapes.map((shape,i)=>`<button aria-pressed="${shape===d.shape}" onclick="chooseTag(${i})">${online&&available(4)[i].photo?picture(available(4)[i]):tagIcon({...d,shape})}${esc(shape)}</button>`).join('')}</div>
 ${!selected?'<p>Выберите форму, затем цвет.</p>':photo?'':`<div class="tagLabel">Цвет · ${resinColor(d)[0]}${resinIndex(d)===0?`<label><input type="checkbox" ${d.tagBorder?'checked':''} onchange="d.tagBorder=this.checked;save();render()"> Белая обводка</label>`:''}</div>
 <div class="tagTones">${resinColors.map(([name,color],i)=>`<button aria-label="${name}" title="${name}" aria-pressed="${name===resinColor(d)[0]}" onclick="d.tagColor=resinColors[${i}][0];save();render()"><span style="background:${color};color:${resinText(color)}">${name===resinColor(d)[0]?'✓':''}</span></button>`).join('')}</div>`}
 </div>`
}
