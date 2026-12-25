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
 const title=[o.name,o.type==='Адресник'?o.shape:o.color].filter(Boolean).join(' · ')
 const name=(!o.name&&o.type==='Шнурок'&&o.color&&/ый$|ий$/.test(o.color))?o.color+' шнурок':o.type+(title?' · '+title:'')
 const preview=`<span class="mini">${miniature(item)}</span>`
 if(!o.status){
  const count=item.beads.length, details=[]
  if(count)details.push(count+' '+({one:'бусина',few:'бусины',many:'бусин'}[new Intl.PluralRules('ru').select(count)]))
  if(item.charms.length)details.push('Подвески × '+item.charms.length)
  if(o.theme)details.push(o.theme)
  if(!online)details.push('от '+demoPrice(item)+' ₽')
  return `<button class="draftCard" onclick="${action}">${preview}<span><strong>${esc(name)}</strong><small>${esc(details.join(' · '))}</small><b>Продолжить сборку →</b></span></button>`
 }
 return `<button class="piece" onclick="${action}"><span class="chip state${statuses.indexOf(o.status)+1}">${esc(o.status)}</span>${preview}<strong>${esc(name)}</strong><small>${esc(o.theme||o.shape||'')}</small></button>`
}
function landing(){
 const drafts=(d.type?card(d,'resume()'):'')+shelf().map((o,i)=>card(o,'switchDraft('+i+')')).join('')
 const hasOrders=orders.length||records.length
 return `<div class="landing">
 <header><span class="brand">${bone}Адресники</span>${online?'':'<span class="demoBadge">Демо</span>'}<button onclick="const el=document.querySelector('#collection h2');el.tabIndex=-1;el.focus();el.scrollIntoView()">Мои украшения</button></header>
 <div class="homeGrid">
 <div class="intro">
 <section class="dogHero"><div><h1>Хорошая девочка,<br>отличный вкус!</h1></div><p>Соберём украшение по вашим пожеланиям, а любимка соберёт комплименты.</p></section>
 <p class="offer">Шнурок, адресник или всё сразу</p>
 <button class="createPiece" onclick="startNew()">Собрать украшение <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M1 14 14 2l-2 8h11L9 23l3-9Z"/></svg></button>
 ${online?'':'<p class="demoNote">Заказ останется в браузере и не уйдёт мастеру.</p>'}
 </div>
 <section id="collection" tabindex="-1">${drafts?'<h2>Черновики</h2><div class="draftRow">'+drafts+'</div>':''}
 <section class="history" ${drafts&&!hasOrders?'hidden':''}><h2>Мои заказы</h2><div class="pieces" id="records">${listOrders()}</div>
 ${orders.length?'<div class="pieces">'+orders.map((o,i)=>card(o,'openOrder('+i+')')).join('')+'</div>':records.length?'':'<p id="emptyOrders">'+bone+'Здесь появятся готовые сборки.</p>'}</section></section></div></div>`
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
