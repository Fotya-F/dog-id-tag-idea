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
 const status=o.status||'Продолжить сборку'
 const title=[o.theme||'Без темы',o.name].filter(Boolean).join(' · ')
 return `<button class="piece" onclick="${action}" aria-label="${esc([title,o.type,status].join(', '))}">
 <span class="chip state${statuses.indexOf(status)+1}">${esc(status)}</span>
 <span class="mini">${scene({...empty(),...o},true)}</span>
 <strong>${esc(title)}</strong><small>${esc(o.type)}</small></button>`
}
function landing(){
 const drafts=(d.type?card(d,'resume()'):'')+shelf().map((o,i)=>card(o,'switchDraft('+i+')')).join('')
 return `<div class="landing">
 <header>${bone}<button aria-label="Профиль" onclick="byId('profile').showModal()"><svg viewBox="0 0 24 24" width="25" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg></button></header>
 <dialog id="profile"><form method="dialog"><button aria-label="Закрыть">×</button></form><h2>Мой профиль</h2><p>Заказы и черновики привязаны к этому браузеру.</p><button class="primary" onclick="byId('profile').close();byId('collection').scrollIntoView()">Мои украшения</button></dialog>
 <p style="padding:10px;background:#fff0dd;border-radius:12px;font-size:14px">Демоверсия. Заказ останется в этом браузере и не отправится мастеру. Используйте вымышленные данные.</p><section class="dogHero"><h1>Хорошая девочка,<br>отличный вкус!</h1><p>Соберём украшение по вашим<br>пожеланиям, а любимка соберёт<br>комплименты.</p></section>
 <button class="createPiece" onclick="startNew()">Собрать украшение <span>→</span></button>
 <section id="collection">${drafts?'<h2>Черновики</h2><div class="pieces">'+drafts+'</div>':''}
 <h2>Мои заказы</h2><div class="pieces" id="records">${listOrders()}</div>
 ${orders.length?'<div class="pieces">'+orders.map((o,i)=>card(o,'openOrder('+i+')')).join('')+'</div>':records.length?'':'<p id="emptyOrders">Пока пусто. А хвостик уже ждёт обновку!</p>'}</section></div>`
}

