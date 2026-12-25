import sqlite3
from contextlib import closing
import base64, json
from pathlib import Path
winter=json.loads((Path(__file__).parent/'parts/catalog.json').read_text(encoding='utf8'))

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

    if not c.in_transaction: c.execute('BEGIN IMMEDIATE')
    if 'themes' not in {r[1] for r in c.execute('PRAGMA table_info(catalog)')}:
        c.execute("ALTER TABLE catalog ADD COLUMN themes TEXT NOT NULL DEFAULT '[]'")
        ids=dict(c.execute('SELECT name,id FROM catalog WHERE kind=0'))
        def tags(numbers):
            return json.dumps([ids[defaults[0][i-1]] for i in numbers if defaults[0][i-1] in ids])
        palettes=[[1,3,4,5,7,8,9],[2,5,6,8],[1,2,3,4,6,8,9],[5,6,9,10],
                  [1,4,7,9],[3,4,6,8],[4,5,7,8,9,10],[2,4,5,8],[3,4,6,7]]
        for name,numbers in zip(defaults[1],palettes):
            c.execute('UPDATE catalog SET themes=? WHERE kind=1 AND name=? AND theme=0',(tags(numbers),name))
        c.execute("UPDATE catalog SET themes=? WHERE kind=3 AND name='Ёлочка' AND theme=0",(tags([1,2]),))
        c.execute("UPDATE catalog SET themes=?,color='#905331' WHERE kind=2 AND name='Керамическая бусина' AND theme=0 AND photo IS NULL",(tags([1,6,9,10]),))
        for name,color,numbers in [
            ('Алый шар','#d92d32',[1,3,5,7,10]),('Белая грань','#fffdf3',[1,2,3,4,5,6,7,8,9,10]),
            ('Золотой шар','#dca442',[1,2,3,4,6,8,9]),('Зелёный куб','#278252',[1,4,5,7,9]),
            ('Серебряная грань','#b3bdc9',[2,5,6,8]),('Голубой шар','#76bee9',[2,4,5,8]),
            ('Бордовый куб','#87243e',[2,3,6,9,10])]:
            c.execute('INSERT OR IGNORE INTO catalog(kind,name,price,theme,active,color,themes) VALUES(2,?,1000,0,1,?,?)',(name,color,tags(numbers)))
        for part,theme in c.execute('SELECT id,theme FROM catalog WHERE theme>0').fetchall():
            c.execute('UPDATE catalog SET themes=? WHERE id=?',(json.dumps([theme]),part))

    if 'asset' not in {r[1] for r in c.execute('PRAGMA table_info(catalog)')}:
        c.execute('ALTER TABLE catalog ADD COLUMN asset INTEGER')
        holidays=json.dumps([r[0] for r in c.execute('SELECT id FROM catalog WHERE kind=0 AND name IN (?,?)',defaults[0][:2])])
        for i,name in enumerate(winter['beads']):
            c.execute('INSERT OR IGNORE INTO catalog(kind,name,price,theme,active,color,themes,asset) VALUES(2,?,1000,0,1,?, ?,?)',(name,'#c98b5c',holidays,i))

    for asset,shape in enumerate(['Косточка','Кружок','Ромбик','Снежинка','Сердечко']):
        c.execute('UPDATE catalog SET asset=? WHERE kind=4 AND name=? AND asset IS NULL',(asset,shape))
        if asset:
            c.execute('''INSERT OR IGNORE INTO catalog(kind,name,price,theme,active,color,themes,asset)
                         SELECT 4,?,0,0,1,'#292436','[]',? WHERE NOT EXISTS
                         (SELECT 1 FROM catalog WHERE kind=4 AND asset=?)''',(shape,asset,asset))

def catalog(c,admin=False):
    c.row_factory=sqlite3.Row
    rows=[dict(r) for r in c.execute('SELECT id,kind,name,price,themes,active,photo IS NOT NULL AS photo,color,asset FROM catalog ORDER BY id')]
    for r in rows: r['themes']=json.loads(r['themes'])
    return [r for r in rows if admin or r['active']]

def change(c,q):
    k,name,price,theme=q['kind'],q['name'].strip(),q['price'],q.get('themes',[])
    if k not in range(5) or not 0<len(name)<=60 or type(price)!=int or not 0<=price<=100000000: raise ValueError()
    if not isinstance(theme,list) or (theme and not k): raise ValueError()
    valid={r[0] for r in c.execute('SELECT id FROM catalog WHERE kind=0')}
    if any(type(t)!=int or t not in valid for t in theme): raise ValueError()
    theme=json.dumps(sorted(set(theme)))
    photo=base64.b64decode(q.get('image',''),validate=True)
    if photo and not photo.startswith(b'\xff\xd8\xff'): raise ValueError()
    values=(name,price,theme,int(bool(q['active'])),photo or None,q['color'])
    if q.get('id'):
        c.execute('UPDATE catalog SET name=?,price=?,themes=?,active=?,photo=coalesce(?,photo),color=? WHERE id=? AND kind=?',(*values,q['id'],k))
    else:
        c.execute('INSERT INTO catalog(name,price,themes,active,photo,color,kind) VALUES(?,?,?,?,?,?,?)',(*values,k))

def quote(c,o):
    cord=o['type']!='Адресник'
    tag=o['type']!='Шнурок'
    entries={(r['kind'],r['name']):r for r in catalog(c)}
    theme=entries[0,o['theme']]['id'] if o['theme'] else 0
    picks=[(0,o['theme'])] if theme else []
    if cord:
        picks+=[(1,o['color'])]+[(2,x) for x in o['beads']]+[(3,x) for x in o['charms']]
    if tag: picks.append((4,o['shape']))
    total=(1490 if cord and tag else 700 if cord else 175)*100
    for key in picks:
        row=entries[key]
        if theme and row['themes'] and theme not in row['themes']: raise ValueError()
        total+=row['price']+(200 if key[0]==3 else 0)
    return (total+50)//100

