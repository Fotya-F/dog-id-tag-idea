const shades=['Коралловый','Синий','Молочный','Чёрный','Олива','Сирень','Лимон','Небесный']
const filters=['none','hue-rotate(210deg) saturate(1.3)','grayscale(.95) sepia(.24) brightness(1.6)','grayscale(1) brightness(.42)','hue-rotate(61deg) saturate(.55)','hue-rotate(265deg) saturate(.57) brightness(1.26)','hue-rotate(42deg) brightness(1.45)','hue-rotate(185deg) saturate(.7) brightness(1.46)']
function sprite(x,y,w,h,style='',locks=false){
 return `<svg aria-hidden="true" style="${style}" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="xMidYMid slice"><image href="${locks?'locks':'design'}.png" width="${locks?1774:852}" height="${locks?887:1846}"/></svg>`
}
function scene(){
 const palette=online&&findPart(1,d.color)
 const only=!cord(), lock=d.fastening==='Фиксатор', f=palette&&palette.id>19?'url(#customTone)':d.color==='Барби'?'hue-rotate(-35deg)':filters[shades.indexOf(d.color)]||'none'
 const view=only?'258 788 336 252':tag()?'0 303 852 755':'0 303 852 488'
 const point=(x,y,label,action)=>`<button style="left:${x}%;top:${y}%" aria-label="${label}" onclick="${action}"></button>`
 const detail=(x,y,tree)=>`<g transform="translate(${x} ${y})">${tree?'<ellipse rx="9" ry="18" stroke="#a98a47" fill="none" stroke-width="5"/><path d="M0 12L-17 37H-10L-27 59H27L10 37H17Z" fill="#227054" stroke="#d3ab54" stroke-width="4"/>':'<circle r="24" fill="url(#ceramic)"/>'}</g>`
 return `<div class="scene"><svg viewBox="${view}" role="img" aria-label="Эскиз · ${esc(d.color)} ${esc(d.shape)}">
 <defs><filter id="customTone" color-interpolation-filters="sRGB"><feColorMatrix values="${[1,3,5].map(i=>'0.5 0.3 0.2 0 '+(parseInt((palette?.color||'#cccccc').slice(i,i+2),16)/255-.6)).join(' ')} 0 0 0 1 0"/></filter><radialGradient id="ceramic" cx=".32" cy=".23" r=".8"><stop stop-color="#fff3dc"/><stop offset=".36" stop-color="#bf8755"/><stop offset="1" stop-color="#58321f"/></radialGradient>
 <clipPath id="rope"><path d="M55 315H795V790H445V715H405V790H55Z"/></clipPath></defs>
 <image href="design.png" width="852" height="1846"/>
 ${cord()&&f!=='none'?`<g clip-path="url(#rope)"><image href="design.png" width="852" height="1846" style="filter:${f}"/></g>`:''}
 ${!tag()?'<path d="M407 753L443 753" stroke="#fbf2e7" stroke-width="52"/><svg x="399" y="720" width="54" height="71" viewBox="350 716 54 71"><image href="design.png" width="852" height="1846" style="filter:'+f+'"/></svg>':''}
 ${lock&&cord()?'<svg x="352" y="314" width="148" height="95" viewBox="1197 143 128 82"><image href="locks.png" width="1774" height="887" style="filter:'+f+'"/></svg>':''}
 ${d.beads.map((n,i)=>partPhoto(2,n,205+i%4*45,688+i%4*18,detail(205,688,false))).join('')}${d.charms.map((n,i)=>partPhoto(3,n,649-i%4*45,687+i%4*18,detail(649,687,true))).join('')}
 ${online&&findPart(4,d.shape)?.photo?partPhoto(4,d.shape,426,880,'',158):d.shape?'<path d="M386 845H465V915H386Z" fill="#c6bfba"/><text x="426" y="895" text-anchor="middle" font-size="32" fill="#48403c">'+esc(d.name.slice(0,10)||d.shape.slice(0,10))+'</text>':''}
 </svg>${cord()?point(50,tag()?7.6:12,'Регулировка',"setModal('fastening')")+point(16,tag()?43:66,'Выбрать бусины',"setCategory('Бусины')")+point(83,tag()?43:66,'Выбрать подвески',"setCategory('Подвески')"):''}
 ${tag()?point(50,only?36:76,'Изменить адресник',"setCategory('Адресник')"):''}</div>`
}
function studio(){
 let cats=[...(cord()?['Шнурок']:[]),...(tag()?['Адресник']:[]),...(cord()?['Бусины','Подвески']:[])]
 if(!cats.includes(category))category=cats[0]
 const first={'Новый год':0,'Рождество':2,'Моя любовь':0,'Цветочная полянка':5,'Спортик':1,'На стиле':3,'Сочный фрукт':6,'Пляжный сезон':7,'Осенний вайб':4,'Хэллоуин':3}[d.theme]||0
 let choices=shades.map((name,i)=>`<button class="sample ${d.color===name?'selected':''}" aria-pressed="${d.color===name}" onclick="setColor('${name}')">${sprite([40,237,440,643][i%4],i===0?1294:i<4?1244:1471,i===0?110:180,i===0?96:154,i===0?'transform:none':'')}${name}</button>`).sort((a,b)=>Number(b.includes(shades[first]))-Number(a.includes(shades[first]))).join('')
 if(category!=='Шнурок')choices=panel()
 if(online){
 const k=['','Шнурок','Бусины','Подвески','Адресник'].indexOf(category)
 choices=samples(k)
 if(k!==1)choices='<div class="samples">'+choices+'</div><p class="muted">'+(k===4?'Выбери форму. Кличку и телефон добавим дальше.':'Повторное нажатие убирает деталь. Можно пропустить.')+'</p>'
 }
 return `<section class="studio"><div class="stage"><header><button aria-label="На главную" onclick="home()">${sprite(40,47,55,54,'width:60%')}</button>${sprite(379,45,95,65,'width:11cqw;margin-top:1.2cqw')}<button onclick="setModal('themes')">${sprite(728,35,78,75,'width:8.7cqw')}${esc(d.theme||'Выбрать тему')}</button></header>
 <h1>${tag()?'Собери свой адресник':'Собери свой шнурок'}</h1><p>1 из 4</p><div class="segments"><i></i><i></i><i></i><i></i></div></div>
 ${scene()}<section class="tray"><nav>${cats.map(c=>`<button class="${category===c?'on':''}" onclick="setCategory('${c}')">${c}</button>`).join('')}</nav>
 ${category==='Шнурок'?'<div class="samples">'+choices+'</div>':choices}
 ${error?'<p class="error">'+esc(error)+'</p>':''}</section>
 <footer><strong>от ${price().toLocaleString('ru-RU')} ₽</strong><button onclick="nextBuilder()">Дальше →</button></footer></section>`
}

function partPhoto(k,n,x,y,fallback,size=56){
 const part=online&&findPart(k,n)
 return part?.photo?`<image href="/photo/${part.id}?v=${stamp}" x="${x-size/2}" y="${y-size/2}" width="${size}" height="${size}"/>`:fallback
}
