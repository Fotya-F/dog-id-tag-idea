const online=location.port==='8767'
const admin=online&&['localhost','127.0.0.1'].includes(location.hostname)&&location.hash==='#master'
const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,'0')).join('')
let owner=localStorage.getItem('pet-owner')||token()
localStorage.setItem('pet-owner',owner)
let records=[],current='',busy=false
const statuses=['На проверке','Создаётся','Готов к выдаче','Получен']
async function api(params={}){
 const response=await fetch(admin?'/master':'/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({owner,...params}),signal:AbortSignal.timeout(10000)})
 if(response.status===409){await loadStock();cleanSelection();go('builder');error='Каталог изменился. Проверь выбор и новую стоимость.';render();throw Error('catalog')}
 if(!response.ok)throw Error()
 records=await response.json()
}
function items(o){
 const a=[]
 if(o.type!=='Адресник'){
 a.push('Паракорд · '+o.color+' · метраж уточнить',o.fastening)
 if(o.beads.length)a.push(...o.beads)
 else a.push('Бусины на выбор мастера')
 if(o.charms.length)a.push(...o.charms,'Соединительное кольцо × '+o.charms.length)
 }
 if(o.type!=='Шнурок')a.push(o.shape+' · 3D-печать, UV-смола')
 return a.join('\n')
}
function receipt(o){
 return [o.type,o.theme,o.name,o.phone,o.neck&&o.neck+' см',o.wishes&&'Пожелания · '+o.wishes,items(o),'Самовывоз · Любимые лапки',o.estimate&&'Предварительно от '+o.estimate+' ₽',o.period].filter(Boolean).join('\n')
}
function listOrders(){
 return records.map((o,i)=>`<button class="order" onclick="showRecord(${i})"><strong>${esc(o.type)} · ${esc(o.name||o.theme)}</strong><small>${esc(o.status)} · ${new Date(o.createdAt).toLocaleDateString('ru-RU')} →</small></button>`).join('')
}
function showRecord(i){current=records[i].id;screen='record';recordView();scrollTo(0,0)}
function recordView(){
 const o=records.find(x=>x.id===current)
 if(!o)return dashboard()
 app.innerHTML=`<section class="flow"><button class="text-btn" onclick="dashboard()">← Все заказы</button>
 <h1>${esc(o.type)} · ${esc(o.name||o.theme)}</h1><span class="pill">${esc(o.status)}</span>
 <p>${esc(o.due||o.period)} · ${o.total?esc(o.total)+' ₽':'от '+esc(o.estimate)+' ₽'}</p>
 <p class="muted">${o.due&&o.total?'Мастер уточнил срок и стоимость.':'Мастер уточнит срок и стоимость после проверки материалов.'}</p>
 <details ${admin?'open':''}><summary>Данные и материалы</summary><div class="summary" style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(receipt(o))}</div></details>
 <p>Самовывоз в «Любимых лапках»<br>Москва, 1-й Тушинский проезд, д. 8, к. 1<br>Оплата при получении</p>
 ${admin?`<label>Статус <select id="status">${statuses.map(x=>'<option '+(o.status===x?'selected':'')+'>'+x+'</option>').join('')}</select></label><label>Срок готовности<input id="due" value="${esc(o.due)}"></label><label>Итоговая цена, ₽<input type="number" min="1" id="total" value="${esc(o.total)}"></label><button class="primary" onclick="updateRecord(true)">Сохранить изменения</button>`:''}
 <h2>${admin?'Переписка':'Написать мастеру'}</h2>
 ${o.messages.map(([from,msg])=>'<p class="summary" style="overflow-wrap:anywhere"><b>'+esc(from)+'</b><br>'+esc(msg)+'</p>').join('')}
 <textarea id="msg" placeholder="Сообщение" maxlength="1500"></textarea>
 <div class="actions"><button class="secondary" onclick="refreshList()">Обновить</button><button class="primary" onclick="updateRecord(false)">Отправить</button></div><p role="status" id="notice"></p></section>`
}
async function updateRecord(edit){
 const val=id=>document.getElementById(id).value.trim()
 const params=edit?{status:val('status'),due:val('due'),total:val('total')}:{message:val('msg')}
 if(busy||(!edit&&!params.message))return
 if(edit&&params.total&&Number(params.total)<=0)return
 busy=true
 try{await api({id:current,...params});recordView();document.getElementById('notice').textContent=edit?'Изменения сохранены':'Сообщение отправлено'}
 catch{document.getElementById('notice').textContent='Нет связи. Повтори попытку.'}finally{busy=false}
}
function dashboard(){
 screen='home'
 if(admin)app.innerHTML='<section class="flow"><span class="pill">Мастер</span><h1>Заказы мастерской</h1><button class="primary" onclick="catalogPage()">Каталог</button> <button class="secondary" onclick="refreshList()">Обновить</button><div id="records">'+(listOrders()||'<p>Пока нет заказов</p>')+'</div></section>'
 else render()
 scrollTo(0,0)
}
async function refreshList(){
 try{await api();if(screen==='record')recordView();else if(screen==='home')dashboard()}
 catch{const el=document.querySelector('#notice,#records');if(el)el.textContent='Не удалось обновить заказы. Проверь подключение.'}
}
async function orderNow(){
 if(!online)return submit()
 if(busy)return
 busy=true
 d.request ||= token()
 save()
 try{
 await api({create:{...d,estimate:price(),period:times()}})
 localStorage.removeItem(DRAFT);localStorage.removeItem(OLD)
 d=empty();screen='done';render();scrollTo(0,0)
 }catch(e){if(e.message==='catalog')return;error='Нет подтверждения от мастерской. Данные сохранены. Повтори попытку или скопируй заказ для мастера.';render()}
 finally{busy=false}
}
async function begin(){
 if(online&&!admin)try{await loadStock()}catch{app.innerHTML='<button class="primary" onclick="begin()">Повторить загрузку каталога</button>';return}
 if(admin)dashboard()
 else render()
 if(online)refreshList()
}
