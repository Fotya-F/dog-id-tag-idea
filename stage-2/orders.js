const pickupBox=`<section class="pickupBox"><b>Только самовывоз</b><strong>Заберите заказ в студии «Любимые лапки»</strong><p>Москва, 1-й Тушинский проезд, д. 8, к. 1</p><p>Приходите, когда статус изменится на «Готов к выдаче». Оплата при получении.</p></section>`
const online=location.port==='8767'
const admin=online&&['localhost','127.0.0.1'].includes(location.hostname)&&location.hash==='#master'
const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,'0')).join('')
let owner=localStorage.getItem('pet-owner')||token()
localStorage.setItem('pet-owner',owner)
let records=[],current='',busy=false
const statuses=['На проверке','Создаётся','Готов к выдаче','Получен']
let requestNumber=0, confirmedIndex=0
async function api(params={}){
 const number=++requestNumber
 const response=await fetch(admin?'/master':'/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({owner,...params}),signal:AbortSignal.timeout(10000)})
 if(response.status===422&&params.create){
  errorField='neck';error=neckIssue(d.neck)||'Проверьте обхват шеи — от 20 до 70 см.'
  goToMeasure();throw Error('neck')
 }
 if(response.status===409){await loadStock();cleanSelection();catalogChanged();throw Error('catalog')}
 if(!response.ok)throw Error()
 const next=await response.json()
 if(number!==requestNumber)return
 const previous=records
 records=next
 return previous
}
function items(o){
 const a=[]
 if(o.type!=='Адресник'){
 a.push('Паракорд · '+o.color+' · метраж уточнить',o.fastening)
 if(o.aglet)a.push('Эглеты · '+o.aglet+' × 2')
 if(o.beads.length)a.push(...grouped(o.beads))
 else a.push('Бусины на выбор мастера')
 if(o.charms.length)a.push(...grouped(o.charms),'Соединительное кольцо × '+o.charms.length)
 }
 if(o.type!=='Шнурок')a.push(tagSummary(o)+' · смола или пластик со смолой')
 return a.join('\n')
}
function receipt(o){
 return [o.type,o.theme,o.name,o.phone,o.neck&&o.neck+' см',o.wishes&&'Пожелания · '+o.wishes,items(o),'Самовывоз · Любимые лапки',o.estimate&&'Предварительно от '+o.estimate+' ₽',o.period].filter(Boolean).join('\n')
}
function listOrders(){
 if(!admin){
  const priority=o=>o.status!=='Получен'&&o.messages?.at(-1)?.[0]==='Мастер'?1:0
  return records.map((o,i)=>({o,i})).sort((a,b)=>priority(b.o)-priority(a.o)).map(({o,i})=>card(o,'showRecord('+i+')')).join('')
 }
 return records.map((o,i)=>`<button class="order" onclick="showRecord(${i})"><strong>${esc(o.type)} · ${esc(o.name||o.theme)}</strong><small>${esc(o.status)} · ${new Date(o.createdAt).toLocaleDateString('ru-RU')} →</small></button>`).join('')
}
function showRecord(i){current=records[i].id;screen='record';recordView();scrollTo(0,0)}
function messagesHTML(o){return o.messages.map(([from,msg])=>'<p class="summary" style="overflow-wrap:anywhere"><b>'+esc(from)+'</b><br>'+esc(msg)+'</p>').join('')}
function infoHTML(o){return `<span class="pill">${esc(o.status)}</span>
 <p>${esc(o.due||o.period)} · ${o.total?esc(o.total)+' ₽':'от '+esc(o.estimate)+' ₽'}</p>
 <p class="muted">${o.due&&o.total?'Мастер уточнил срок и стоимость.':'Мастер уточнит срок и стоимость после проверки материалов.'}</p>`}
function recordView(){
 const o=records.find(x=>x.id===current)
 if(!o)return dashboard()
 app.innerHTML=`<section class="flow"><button class="text-btn" onclick="dashboard()">← Все заказы</button>
 <h1>${esc(o.type)} · ${esc(o.name||o.theme)}</h1><div id="orderInfo" aria-live="polite">${infoHTML(o)}</div>
 <details ${admin?'open':''}><summary>Данные и материалы</summary><div class="orderSketch">${scene({...empty(),...o},true)}</div><div class="summary" style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(receipt(o))}</div></details>
 ${pickupBox}
 ${admin?`<label>Статус <select id="status">${statuses.map(x=>'<option '+(o.status===x?'selected':'')+'>'+x+'</option>').join('')}</select></label><label>Срок готовности<input id="due" value="${esc(o.due)}"></label><label>Итоговая цена, ₽<input type="number" min="1" id="total" value="${esc(o.total)}"></label><button class="primary" onclick="updateRecord(true)">Сохранить изменения</button>`:''}
 <h2>${admin?'Переписка':'Написать мастеру'}</h2>
 <div id="messages" aria-live="polite">${messagesHTML(o)}</div>
 <textarea id="msg" placeholder="Сообщение" maxlength="1500"></textarea>
 <div class="actions"><button class="primary" onclick="updateRecord(false)">Отправить</button></div><p role="status" id="notice"></p></section>`
}
async function updateRecord(edit){
 const val=id=>document.getElementById(id).value.trim()
 const params=edit?{status:val('status'),due:val('due'),total:val('total')}:{message:val('msg')}
 if(busy||(!edit&&!params.message))return
 if(edit&&params.total&&Number(params.total)<=0)return
 busy=true
 const id=current, box=document.getElementById('msg'), sent=box.value
 try{
  const previous=await api({id,...params})
  syncView(previous)
  if(box!==document.getElementById('msg'))return
  if(!edit&&box.value===sent)box.value=''
  document.getElementById('notice').textContent=edit?'Изменения сохранены':'Сообщение отправлено'}
 catch{if(box===document.getElementById('msg'))document.getElementById('notice').textContent='Нет связи. Повтори попытку.'}finally{busy=false}
}
function dashboard(){
 screen='home'
 if(admin)app.innerHTML='<section class="flow"><span class="pill">Мастер</span><h1>Заказы мастерской</h1><button class="primary" onclick="catalogPage()">Каталог</button> <div id="records">'+(listOrders()||'<p>Пока нет заказов</p>')+'</div></section>'
 else render()
 scrollTo(0,0)
}
function syncView(previous){
 if(!previous||JSON.stringify(previous)===JSON.stringify(records))return
 if(screen==='home'){
  const list=document.getElementById('records')
  if(list)list.innerHTML=listOrders()||(admin?'<p>Пока нет заказов</p>':'')
  if(records.length){
   document.getElementById('emptyOrders')?.remove()
   if(!admin&&list)list.closest('.history').hidden=false
  }
 }else if(screen==='record'){
  const old=previous.find(x=>x.id===current)
  const o=records.find(x=>x.id===current)
  if(!o)return dashboard()
  if(!old)return recordView()
  if(infoHTML(old)!==infoHTML(o))document.getElementById('orderInfo').innerHTML=infoHTML(o)
  if(o.messages.length!==old.messages.length)document.getElementById('messages').innerHTML=messagesHTML(o)
  if(admin)for(const key of ['status','due','total']){
   const input=document.getElementById(key)
   if(input.value===String(old[key]??'')&&o[key]!==old[key])input.value=o[key]??''
  }
 }
}
let refreshing=false, timer, delay=3000
async function refreshList(){
 if(refreshing)return
 clearTimeout(timer)
 refreshing=true
 try{
  if(document.hidden||busy||!['home','record'].includes(screen))return
  syncView(await api())
  document.getElementById('syncError')?.remove()
  delay=3000
 }catch{
  delay=Math.min(delay*2,30000)
  const target=document.querySelector('#records,#notice')
  if(target&&!document.getElementById('syncError'))target.insertAdjacentHTML('beforebegin','<p role="status" id="syncError">Нет связи. Повторяем подключение автоматически.</p>')
 }finally{
  refreshing=false
  if(!document.hidden)timer=setTimeout(refreshList,delay)
 }
}
async function orderNow(){
 if(!online)return submit()
 if(busy)return
 busy=true
 const controls=app.querySelectorAll('button:not(:disabled)')
 controls.forEach(button=>button.disabled=true)
 d.request ||= token()
 save()
 try{
 await api({create:{...d,estimate:price(),period:times()}})
 confirmedIndex=records.findIndex(o=>o.request===d.request)
 if(confirmedIndex<0)throw Error()
 localStorage.removeItem(DRAFT);localStorage.removeItem(OLD)
 d=empty();screen='done';render();scrollTo(0,0)
 }catch(e){if(e.message==='catalog'||e.message==='neck')return;error='Нет подтверждения от мастерской. Данные сохранены. Повтори попытку или скопируй заказ для мастера.';render()}
 finally{controls.forEach(button=>button.disabled=false);busy=false}
}
async function begin(){
 if(online&&!admin)try{await loadStock()}catch{app.innerHTML='<button class="primary" onclick="begin()">Повторить загрузку каталога</button>';return}
 if(admin){try{await loadStock()}catch{}dashboard()}
 else render()
 if(online){
  document.addEventListener('visibilitychange',refreshList)
  window.addEventListener('online',refreshList)
  refreshList()
 }
}
