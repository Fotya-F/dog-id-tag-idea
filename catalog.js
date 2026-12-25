const sections=['Тематики','Палитры','Бусины','Подвески','Формы адресников']
let stock=[],section=0,stamp=Date.now()
const byId=id=>document.getElementById(id)
const findPart=(k,name)=>stock.find(x=>x.kind===k&&x.name===name)
const available=k=>stock.filter(x=>x.kind===k&&(!d.theme||!x.themes.length||x.themes.includes(findPart(0,d.theme)?.id)))
function picture(x){
 if(x.photo)return '<img alt="" src="/photo/'+x.id+'?v='+stamp+'">'
 if(!x.kind)return '<img alt="" src="'+P(themeIds[x.id-1]||10603207)+'">'
 if(x.kind===3&&x.asset!=null)return `<img class="winter" alt="" src="parts/charm-${x.asset}.svg">`
 if(x.kind===2&&x.asset!=null)return winterIcon(x.asset)
 if(x.kind===2)return beadIcon(x)
 if(x.kind===1)return cordSample(x.name)
 if(x.kind===4)return tagIcon({shape:x.name})
 return '<span class="material" style="background:'+esc(x.kind===1?x.color:'#f8efe7')+'">'+(['','','🟤','🌲'][x.kind]||'')+'</span>'
}
async function loadStock(change){
 const r=await fetch(admin?'/manage':'/catalog',admin?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({owner,...change})}:{})
 if(!r.ok)throw Error()
 stock=await r.json();stamp=Date.now()
}
async function catalogPage(k=section,read=true){
 screen='catalog';section=k
 if(read)try{await loadStock()}catch{app.innerHTML='<section class="flow">Каталог недоступен. <button onclick="catalogPage()">Повторить</button></section>';return}
 app.innerHTML=`<section class="flow"><button class="text-btn" onclick="dashboard()">← Заказы мастерской</button><h1>Каталог</h1>
 <select aria-label="Раздел каталога" onchange="catalogPage(+this.value,false)">${sections.map((s,i)=>`<option value="${i}" ${k===i?'selected':''}>${s}</option>`).join('')}</select>
 <button class="primary wide" onclick="editPart()">＋ Добавить</button>
 ${stock.filter(x=>x.kind===k).map(x=>`<button class="order entry" onclick="editPart(${x.id})"><span class="thumb">${picture(x)}</span><span>${esc(x.name)}<small>${x.price/100} ₽ · ${x.active?'Показывается':'Скрыто'} ${x.themes.length?' · '+esc(stock.filter(t=>x.themes.includes(t.id)).map(t=>t.name).join(', ')):''}</small></span>›</button>`).join('')}</section>`
 scrollTo(0,0)
}
function editPart(id){
 const x=stock.find(a=>a.id===id)||{kind:section,name:'',active:true,price:0,color:'#ed5848'}
 app.innerHTML=`<form class="flow" id="editor"><button type="button" class="text-btn" onclick="catalogPage(section,false)">← Каталог</button><h1>${sections[section]}</h1>
 <label>Название<input id="title" required maxlength="60" value="${esc(x.name)}"></label>
 <div class="thumb large" id="preview">${id?picture(x):''}</div><label>Фотография<input type="file" id="file" accept="image/*" ${id?'':'required'}></label>
 ${section===1?'<label>Цвет шнурка на эскизе<input id="tone" type="color" value="'+esc(x.color)+'"></label>':''}
 ${section?`<fieldset class="tags"><legend>Тематики</legend><small>Без отметок подходит ко всем темам.</small>${stock.filter(t=>!t.kind).map(t=>`<label><input type="checkbox" name="theme" value="${t.id}" ${x.themes?.includes(t.id)?'checked':''}> ${esc(t.name)}</label>`).join('')}</fieldset>`:''}
 <label>Цена, ₽ <input type="number" step=".01" min="0" max="1000000" required id="cost" value="${x.price/100}"></label>
 <p class="muted">Сумма добавится к базовой цене один раз при выборе. ${section===3?'Кольцо за 2 ₽ учтём отдельно.':''}</p>
 <label><input id="active" type="checkbox" ${x.active?'checked':''}> Показывать покупателям</label>
 <p id="issue" role="alert" class="error"></p><button class="primary wide">Сохранить</button></form>`
 scrollTo(0,0)
 const file=byId('file')
 file.onchange=()=>{if(file.files[0]){const img=new Image();img.src=URL.createObjectURL(file.files[0]);img.onload=()=>URL.revokeObjectURL(img.src);byId('preview').replaceChildren(img)}}
 byId('editor').onsubmit=async e=>{
  e.preventDefault()
  const b=e.submitter;b.disabled=true
  try{
   let image=''
   if(file.files[0]){
    const img=await createImageBitmap(file.files[0])
    const canvas=document.createElement('canvas'),scale=Math.min(1,1200/Math.max(img.width,img.height))
    canvas.width=img.width*scale;canvas.height=img.height*scale
    const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);img.close()
    image=canvas.toDataURL('image/jpeg',.9).split(',')[1]
   }
   await loadStock({id,kind:section,name:byId('title').value,price:Math.round(+byId('cost').value*100),themes:Array.from(document.querySelectorAll('[name=theme]:checked'),el=>+el.value),color:byId('tone')?.value||x.color,active:byId('active').checked,image})
   catalogPage(section,false)
  }catch{b.disabled=false;byId('issue').textContent='Не удалось сохранить. Проверь уникальность названия, фото и связь с мастерской.'}
 }
}
function pick(id){
 const x=stock.find(a=>a.id===id)
 error=''
 if(!x.kind){
 d.theme=x.name;modal=''
 for(const [k,key] of [[1,'color'],[4,'shape']])if(!available(k).some(t=>t.name===d[key]))d[key]=''
 filterParts()
 }else if(x.kind===1)d.color=x.name
 else if(x.kind===4)d.shape=x.name
 else return toggleItem(x.kind===2?'beads':'charms',x.name)
 save();render()
}
function samples(k){
 const selected=[[d.theme],[d.color],d.beads,d.charms,[d.shape]][k]
 return available(k).map(x=>k===2||k===3?partTile(x):`<button class="${k?'sample':'theme'} ${selected.includes(x.name)?'selected active':''}" aria-pressed="${selected.includes(x.name)}" onclick="pick(${x.id})">${picture(x)}<span>${esc(x.name)}</span></button>`).join('')||'<p class="muted">Нет вариантов для этой темы</p>'
}
function estimate(){
 const add=(k,n)=>findPart(k,n)?.price||0
 return Math.round(base()+(add(0,d.theme)+add(1,d.color)+add(4,d.shape)+d.beads.reduce((s,n)=>s+add(2,n),0)+d.charms.reduce((s,n)=>s+add(3,n)+200,0))/100)
}

function cleanSelection(){
 if(!online)return
 if(d.theme&&!findPart(0,d.theme))d.theme=''
 for(const [k,key] of [[1,'color'],[4,'shape']])if(!available(k).some(t=>t.name===d[key]))d[key]=''
 filterParts()
}
