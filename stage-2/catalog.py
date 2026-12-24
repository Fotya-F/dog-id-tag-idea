import sqlite3
from contextlib import closing
import base64

defaults=[
 ['Новый год','Рождество','Моя любовь','Цветочная полянка','Спортик','На стиле','Сочный фрукт','Пляжный сезон','Осенний вайб','Хэллоуин'],
 ['Коралловый','Синий','Молочный','Чёрный','Олива','Сирень','Лимон','Небесный','Барби'],
 ['Керамическая бусина'],['Ёлочка'],['Косточка']]
def initialize(db):
  with closing(sqlite3.connect(db)) as c,c:
    c.execute('CREATE TABLE IF NOT EXISTS catalog(id INTEGER PRIMARY KEY,kind INTEGER,name TEXT,price INTEGER,theme INTEGER,active INTEGER,photo BLOB,color TEXT, UNIQUE(kind,name))')
    if not c.execute('SELECT 1 FROM catalog').fetchone():
        for k,names in enumerate(defaults):
            for name in names:
                c.execute('INSERT INTO catalog(kind,name,price,theme,active,color) VALUES(?,?,?,0,1,?)',(k,name,[0,0,1000,2500,0][k],'#e98caf'))

def catalog(c,admin=False):
    c.row_factory=sqlite3.Row
    rows=[dict(r) for r in c.execute('SELECT id,kind,name,price,theme,active,photo IS NOT NULL AS photo,color FROM catalog ORDER BY id')]
    active={r['id'] for r in rows if r['active']}
    return [r for r in rows if admin or (r['active'] and (not r['theme'] or r['theme'] in active))]

def change(c,q):
    k,name,price,theme=q['kind'],q['name'].strip(),q['price'],q['theme']
    if k not in range(5) or not 0<len(name)<=60 or type(price)!=int or not 0<=price<=100000000: raise ValueError()
    if theme and (not k or not c.execute('SELECT 1 FROM catalog WHERE kind=0 AND id=?',(theme,)).fetchone()): raise ValueError()
    photo=base64.b64decode(q.get('image',''),validate=True)
    if photo and not photo.startswith(b'\xff\xd8\xff'): raise ValueError()
    values=(name,price,theme,int(bool(q['active'])),photo or None,q['color'])
    if q.get('id'):
        c.execute('UPDATE catalog SET name=?,price=?,theme=?,active=?,photo=coalesce(?,photo),color=? WHERE id=? AND kind=?',(*values,q['id'],k))
    else:
        c.execute('INSERT INTO catalog(name,price,theme,active,photo,color,kind) VALUES(?,?,?,?,?,?,?)',(*values,k))

def quote(c,o):
    cord=o['type']!='Адресник'
    tag=o['type']!='Шнурок'
    entries={(r['kind'],r['name']):r for r in catalog(c)}
    theme=entries[0,o['theme']]['id'] if cord or o['theme'] else 0
    picks=[(0,o['theme'])] if theme else []
    if cord:
        picks+=[(1,o['color'])]+[(2,x) for x in o['beads']]+[(3,x) for x in o['charms']]
    if tag: picks.append((4,o['shape']))
    total=(1490 if cord and tag else 700 if cord else 175)*100
    for key in picks:
        row=entries[key]
        if row['theme'] and row['theme']!=theme: raise ValueError()
        total+=row['price']+(200 if key[0]==3 else 0)
    return (total+50)//100

