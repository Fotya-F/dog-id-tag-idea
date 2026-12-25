import json, sqlite3, secrets, time, re
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
from contextlib import closing

root=Path(__file__).resolve().parent
db=root.parent/'pet-orders.sqlite3'
with closing(sqlite3.connect(db)) as con:
    con.execute('CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY, owner TEXT, body TEXT)')
from catalog import initialize, catalog, change, quote
initialize(db)
class Handler(BaseHTTPRequestHandler):
    def send(self,data,status=200,mime='application/json'):
        if not isinstance(data,bytes):
            data=json.dumps(data,ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header('Content-Type',mime+'; charset=utf-8')
        self.send_header('Content-Length',str(len(data)))
        self.send_header('Cache-Control','no-store')
        self.end_headers()
        self.wfile.write(data)
    def do_GET(self):
        name=urlsplit(self.path).path[1:] or 'index.html'
        if name=='catalog':
            with closing(sqlite3.connect(db)) as c: return self.send(catalog(c))
        if name.startswith('photo/') and name[6:].isdigit():
            with closing(sqlite3.connect(db)) as c:
                row=c.execute('SELECT photo FROM catalog WHERE id=?',(name[6:],)).fetchone()
                if row and row[0]: return self.send(row[0],200,'image/jpeg')
            return self.send({},404)
        if name.startswith(('parts/bead-','parts/aglet-')) and name.endswith('.png') and name.split('-')[-1][:-4].isdigit() and Path(name).name==name[6:] and (root/name).is_file():
            return self.send((root/name).read_bytes(),200,'image/png')
        if name not in ('tags.js','parts.js','index.html','studio.js','studio.css','design.png','locks.png','dog.png','hero-doberman.png','products-orange.png','home.js','orders.js','catalog.js'):
            return self.send({},404)
        self.send((root/name).read_bytes(),200,{'png':'image/png','html':'text/html','css':'text/css','js':'text/javascript'}[name.split('.')[-1]])
    def do_POST(self):
        host=self.headers.get('Host','')
        master=self.client_address[0]=='127.0.0.1' and host in ('localhost:8767','127.0.0.1:8767') and self.path in ('/master','/manage')
        if (not master and self.path!='/orders') or self.headers.get('Origin')!='http://'+host or self.headers.get('Content-Type')!='application/json':
            return self.send({},403)
        try:
            n=int(self.headers['Content-Length'])
            if not 0<n<(5000000 if master else 32000): raise ValueError()
            q=json.loads(self.rfile.read(n))
            owner=q['owner']
            if not isinstance(owner,str) or len(owner)!=48: raise ValueError()
            with closing(sqlite3.connect(db,timeout=5)) as c, c:
                c.execute('BEGIN IMMEDIATE')
                if self.path=='/manage':
                    if 'kind' in q: change(c,q)
                    return self.send(catalog(c,True))
                if 'create' in q and not master:
                    item=q['create']
                    if item['type'] not in ['Комплект','Шнурок','Адресник']: raise ValueError()
                    duplicate=any(json.loads(row[0]).get('request')==item['request']
                                  for row in c.execute('SELECT body FROM orders WHERE owner=?',(owner,)))
                    if not duplicate:
                        if item['type']!='Адресник':
                            neck=str(item.get('neck',''))
                            if not re.fullmatch(r'[0-9]{1,3}(?:\.[0-9])?',neck) or not 20<=float(neck)<=70:
                                return self.send({'field':'neck'},422)
                        try:
                            expected=quote(c,item)
                        except (KeyError,ValueError):
                            return self.send({},409)
                        if item['estimate']!=expected: return self.send({},409)
                        item.update(status='На проверке',messages=[],createdAt=int(time.time()*1000),id=secrets.token_hex(10))
                        c.execute('INSERT INTO orders VALUES(?,?,?)',(item['id'],owner,json.dumps(item)))
                if 'id' in q:
                    row=c.execute('SELECT owner,body FROM orders WHERE id=?',(q['id'],)).fetchone()
                    if not row or not(master or row[0]==owner): raise ValueError()
                    item=json.loads(row[1])
                    if master and 'status' in q:
                        item.update(status=q['status'],due=q['due'],total=q['total'])
                    if q.get('message'):
                        item['messages'].append(['Мастер' if master else 'Покупатель',q['message']])
                    c.execute('UPDATE orders SET body=? WHERE id=?',(json.dumps(item),q['id']))
                rows=c.execute('SELECT body FROM orders WHERE ? OR owner=? ORDER BY rowid DESC',(master,owner))
                result=[json.loads(row[0]) for row in rows]
            self.send(result)
        except (ValueError,TypeError,KeyError,AttributeError,sqlite3.Error):
            self.send({},400)
ThreadingHTTPServer(('0.0.0.0',8767),Handler).serve_forever()
