const shelfKey='pet-other-drafts'
function shelf(){
 try{return JSON.parse(localStorage.getItem(shelfKey)||'[]')}catch{return []}
}
function switchDraft(index=-1){
 const other=shelf()
 const next=index<0?empty():other.splice(index,1)[0]
 if(d.type)other.unshift(d)
 localStorage.setItem(shelfKey,JSON.stringify(other))
 d={...empty(),...next}
 if(index>=0){save();resume()}
}
function beadIcon(part){
 return '<span class="material"><i class="pearl '+(part.name.includes('куб')?'cube':part.name.includes('грань')?'facet':'')+'" style="background-color:'+esc(part.color)+'"></i></span>'
}
function card(o,action){
 const item={...empty(),...o}
 const preview=`<span class="mini">${miniature(item)}</span>`
 const name=o.type==='Шнурок'?'Шнурок с бусинами':o.type
 const description=[o.shape||o.color,o.name].filter(Boolean).join(' · ')
 if(!o.status){
  const subtitle=online?description:'от '+demoPrice(item).toLocaleString('ru-RU')+' ₽'
  return `<button class="draftCard" onclick="${action}">${preview}<span><strong>${esc(name)}</strong><small>${esc(subtitle)}</small><b>Продолжить сборку →</b></span></button>`
 }
 return `<button class="piece" onclick="${action}">${preview}<span><strong>${esc(o.type)}</strong><small>${esc(description)}</small></span><span class="chip state${statuses.indexOf(o.status)+1}">${esc(o.status)}</span></button>`
}
function sectionTitle(label,id){
 return `<h2><button onclick="openCollection('${id}')">${label}<svg viewBox="0 0 28 24" aria-hidden="true"><path d="M2 12H26M16 2l10 10-10 10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></h2>`
}
function openCollection(id){
 const box=byId('profile')
 const section=id?byId(id):byId('collection')
 box.querySelector('.profileBody').innerHTML=section.innerHTML
 box.querySelectorAll('h2 button').forEach(b=>b.replaceWith(b.textContent))
 box.querySelectorAll('section[id],div[id]').forEach(x=>x.removeAttribute('id'))
 box.querySelector('h2').textContent=id==='drafts'?'Черновики':id==='history'?'Мои заказы':'Профиль'
 box.querySelector('.profileBody').innerHTML=box.querySelector('.profileBody').innerHTML.replace(/(id="|url\(#)(mini|paper)/g,'$1profile$2')
 box.showModal()
}
function landing(){
 const drafts=(d.type?card(d,'resume()'):'')+shelf().map((o,i)=>card(o,'switchDraft('+i+')')).join('')
 return `<div class="landing">
 <header><span class="brand">Догема</span><button onclick="openCollection()">Профиль<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="20" cy="14" r="5.6"/><path d="M10 30c0-11 20-11 20 0"/></g></svg></button></header>
 <dialog id="profile" class="sheet" aria-label="Мои украшения"><div class="sheethead"><h2>Профиль</h2><button class="close" aria-label="Закрыть" onclick="byId('profile').close()">×</button></div><p>Заказы и черновики сохранены в этом браузере.</p><div class="profileBody"></div></dialog>
 <div class="homeGrid"><div class="intro">
 <section class="dogHero"><h1>Хорошая<br>девочка,<br><em>отличный<br>вкус!</em></h1>
 <svg class="flourish" viewBox="0 0 315 47" aria-hidden="true"><path d="M5 33Q140 -5 308 9Q209 15 114 42" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>
 <svg class="stars" viewBox="0 0 84 102" aria-hidden="true"><path fill="currentColor" d="M31 27Q35 61 62 64Q35 67 31 101Q27 67 0 64Q27 61 31 27M70 0Q72 14 84 16Q72 18 70 33Q68 18 56 16Q68 14 70 0"/></svg>
 <p>Соберём украшение<br>по вашим пожеланиям,<br>а любимка соберёт<br>комплименты.</p></section>
 <button class="createPiece" onclick="startNew()">Собрать украшение<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M16 16H32V32M32 16L15 33" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg></button>
 <p class="offer">Шнурок, адресник или всё сразу</p></div>
 <section id="collection">${drafts?sectionTitle('Черновики','drafts')+'<div id="drafts" class="draftRow">'+drafts+'</div>':''}
 ${sectionTitle('Мои заказы','history')}<section id="history" class="history"><div class="pieces" id="records">${listOrders()}</div>
 ${orders.length?'<div class="pieces">'+orders.map((o,i)=>card(o,'openOrder('+i+')')).join('')+'</div>':records.length?'':'<p id="emptyOrders">Здесь появятся готовые сборки.</p>'}</section></section></div>
 ${online?'':'<p class="demoNote">Демо · Заказ останется в браузере и не уйдёт мастеру.</p>'}</div>`
}
function miniature(item){
 const code=scene(item,true)
 if(!code.includes('href="design.png"'))return code
 const id='paper'+previewNumber
 // Fade the light backdrop of the source photograph, leaving the parts intact.
 const filter=`<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 -4 -4 -4 1 10.55"/></filter>`
 let art=code.replace('<defs>','<defs>'+filter).replaceAll('<image href="design.png"',`<image filter="url(#${id})" href="design.png"`)
 art=art.replaceAll('style="filter:',`style="filter:url(#${id}) `)
 if(item.type==='Шнурок')art=art.replace('H590V1000H263V795','H263V795')
 return art
}
