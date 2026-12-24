const fs=require('fs'),z=require('zlib'),{sin,cos,PI,hypot,sqrt,min,max,exp,abs,pow}=Math
const N=400, S=4, T=2*PI
function png(file,pixels){
 const int=n=>{let b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
 function chunk(k,data){let b=Buffer.concat([Buffer.from(k),data]);return Buffer.concat([int(data.length),b,int(z.crc32(b))])}
 fs.writeFileSync('parts/'+file+'.png',Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([int(N),int(N),Buffer.from([8,6,0,0,0])])),chunk('IDAT',z.deflateSync(pixels)),chunk('IEND',Buffer.alloc(0))]))
}
const grid=()=>new Float32Array(N*N).fill(100)
function distance(a){
 for(let d of [1,-1])for(let i=d>0?N+1:a.length-N-2;i>=N+1&&i<a.length-N-1;i+=d)
 a[i]=min(a[i],a[i-d]+.25,a[i-d*N]+.25,a[i-d*N-1]+.35355,a[i-d*N+1]+.35355)
 return a
}
const tree=[0,-44,23,-16,16,-16,32,5,24,5,40,26,10,26,9,36,-9,36,-10,26,-40,26,-24,5,-32,5,-16,-16,-23,-16]
const bell=[-39,24,-29,7,-24,-21,-15,-33,0,-38,15,-33,24,-21,29,7,39,24,10,24,6,34,-6,34,-10,24]
const heart=Array.from({length:160},(_,i)=>{let a=T*i/160;return [35*sin(a)**3, -6-2.29*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))]}).flat()
const star=n=>Array.from({length:n*2},(_,i)=>{let r=i%2?25:44;return [r*sin(i*PI/n),-r*cos(i*PI/n)]}).flat()
const man=[-11,-11,-20,-15,-30,-15,-38,-9,-38,0,-31,6,-17,6,-29,26,-26,36,-17,40,-10,37,0,23,10,37,17,40,26,36,29,26,17,6,31,6,38,0,38,-9,30,-15,20,-15,11,-11]
const shapes={t:tree,b:bell,h:heart,s:star(6),m:man}
const names=['Ёлка в снегу','Звезда с завитками','Колокол с сердцами','Звезда с узором','Ёлка с лентой','Снегопад','Сердце с завитками','Два сердца','Шар с сердцами','Звезда с лентой','Снежинка','Зимнее солнце','Пряничный человечек','Сердце с лентой','Морозный звон','Лесная ёлка','Ёлка с огнями','Сахарная ёлка','Сахарный шар','Пряничное сердце','Рождественский звон']
const caps=['Песочный цилиндр','Розовый цилиндр','Голубой рифлёный','Лимонные кольца','Голубой овальный','Розовый овальный']
fs.writeFileSync('parts/catalog.json',JSON.stringify({beads:names,aglets:caps},null,2))
fs.writeFileSync('parts.js','const winter = '+JSON.stringify({beads:names,aglets:caps},null,2)+'\n')
function render(k){
 const cap=k-21, type='tsbstchhcsscmhbtttchb'[k], poly=shapes[type]
 let edge=grid(), icing=grid(), inside=grid(), height=grid(),white=grid()
 function path(points,r=2.1,a=icing){
 for(let j=2;j<points.length;j+=2){
 let [x,y,u,v]=points.slice(j-2,j+2),steps=Math.ceil(hypot(u-x,v-y)*7)||1
 for(let l=0;l<=steps;l++){
 let i=Math.round((50+y+(v-y)*l/steps)*S)*N+Math.round((50+x+(u-x)*l/steps)*S)
 a[i]=min(a[i],-r)
 }}}
 function curve(f,r){path(Array.from({length:161},(_,i)=>f(i*T/160)).flat(),r)}
 const dot=(x,y,r=2.4)=>path([x,y,x,y],r)
 const flake=(x,y,r,w=1.8)=>{for(let i=0;i<6;i++){
 let a=T*i/6,pt=(u,v)=>[x+r*(u*sin(a)+v*cos(a)),y+r*(v*sin(a)-u*cos(a))]
 path([x,y,...pt(1,0)],w)
 if(r>25)path([...pt(.79,-.21),...pt(.57,0),...pt(.79,.21)],1.55)
 }}
 const outline=(p,s,x=0,y=0,r=2)=>{let q=p.map((v,i)=>v*s+(i%2?y:x));path([...q,...q.slice(0,2)],r)}
 const zig=(w,h)=>path([ -7,-h,11,-h*.8,-w*.74,-h*.39,w*.92,-h*.27,-w,h*.16,w,h*.24,-w*.62,h*.61,9,h*.83,0,h],2.65)
 if(poly){path([...poly,...poly.slice(0,2)],0,edge);distance(edge)}
 if(type==='c')curve(a=>[31*cos(a),31*sin(a)],1.9)
 switch(k){
 case 0: for(let j=0;j<3;j++){let w=8+j*9;path(Array.from({length:61},(_,i)=>[w*(i/30-1),j*15-15+1.6*cos(i*.31)]).flat(),1.8);for(let x=-j;x<=j;x++)dot(x*10,j*15-22,1.9)}break
 case 1:for(let j=0;j<6;j++)curve(a=>{let b=j*T/6,r=8-a*.98,u=20+r*cos(a),v=r*sin(a);return [u*sin(b)+v*cos(b),v*sin(b)-u*cos(b)]},1.7);break
 case 2:case 14:case 20:
 path([-29,18,-22,5,-18,-17,-12,-25,0,-30,12,-25,18,-17,22,5,29,18],1.9)
 path(k===20?[-29,18,-20,14,-10,19,0,14,10,19,20,14,29,18]:[-29,18,29,18])
 path([-5,23,0,27,5,23],1.7)
 if(k===20)outline(heart,.26,0,-4)
 else {path([-19,10,19,10],1.6);if(k===2){outline(heart,.13,0,-16,1.6);for(let x of [-9,9])outline(heart,.12,x,0,1.6)}else{flake(0,-11,9);for(let x of [-13,0,13])dot(x,3,2)}}break
 case 3:outline(poly,.73);flake(0,0,10);for(let j=0;j<6;j++)dot(15*sin(j*T/6),15*cos(j*T/6),1.6);break
 case 4:case 16:case 17:path([0,-31,8,-20,-11,-14,16,-5,-19,2,24,12,-26,19,1,21,0,28],k===16?1.8:2.9);if(k===16)for(let [x,y] of [[-4,-23],[5,-12],[-12,-5],[12,4],[-19,11]])dot(x,y,1.9);break
 case 5:flake(-12,-11,8);flake(13,-3,9);flake(-8,14,8);for(let [x,y] of [[6,-20],[-22,2],[13,17]])dot(x,y);break
 case 6:for(let s of [-1,1]){path([s*2,27,s*21,8,s*28,-5,s*27,-17,s*20,-23,s*11,-22,s*6,-15,s*10,-10,s*15,-12],2.4)}break
 case 7:case 19:outline(heart,.75,0,0,2.4);if(k===7)outline(heart,.31,0,0,1.9);break
 case 8:for(let y of [-7,7])path([-24,y,24,y]);for(let x of [-16,0,16])dot(x,0);for(let y of [-18,18])outline(heart,.13,0,y,1.7);break
 case 9:zig(21,22);break
 case 10:flake(0,0,31,2.1);break
 case 11:flake(0,0,23,2.7);for(let j=0;j<6;j++)dot(22*cos(j*T/6),22*sin(j*T/6),2);break
 case 12:for(let s of [-1,1]){dot(s*7,-28,2.1);path([s*26,-13,s*24,-7,s*27,-1,s*25,4],1.65);path([s*11,29,s*16,24,s*21,25,s*25,21],1.65)}
 curve(a=>[(a-PI)*2.2,-19+3*sin(a/2)],1.65);dot(0,0,2.7);dot(0,12,2.7);break
 case 13:zig(21,20);break
 case 15:outline(tree,.72);break
 case 18:zig(24,24)
 }
 distance(icing)
 // Round the mould and piping before computing surface normals.
 for(let a of [inside,icing]){
 const temp=grid(),r=a===inside?10:3
 for(let pass=0;pass<3;pass++)for(let stride of [1,N]){
   temp.set(a)
   for(let i=N*r;i<a.length-N*r;i++){
     let sum=0
     for(let j=-r;j<=r;j++)sum+=temp[i+j*stride]
     a[i]=sum/(2*r+1)
   }
 }
 }
 let buf=Buffer.alloc(N*(N*4+1))
 for(let i=0;i<N*N;i++){
 let x=i%N/4-50,y=Math.floor(i/N)/4-50,b=false
 if(poly)for(let j=0,l=poly.length-2;j<poly.length;l=j,j+=2){
 let u=poly[j],v=poly[j+1],p=poly[l],q=poly[l+1]
 if((v>y)!=(q>y)&&x<u+(y-v)*(p-u)/(q-v))b=!b
 }
 let d=poly?(b?1:-1)*edge[i]+4:39-hypot(x,y)
 if(type==='h')d=min(d,35-y);if(type==='m')d=max(d,20-hypot(x,y+24))
 inside[i]=d
 }
 for(let i=0;i<N*N;i++){
 let x=i%N/4-50,y=Math.floor(i/N)/4-50,d=inside[i],depth=0
 if(cap>=0){
 let r=cap===3?31:23,yy=cap===3?y*1.12:y
 let rib=cap===3?3.5*cos(yy*T/25):0
 let u=x/(r+rib),h=sqrt(max(0,1-u*u))
 if(abs(u)>1||yy< -35-4*h||yy> (cap>=4?16+23*h:35+5*h))continue
 height[i]=min(22*h+rib+(cap===2?1.65*cos(16*Math.asin(u)):0),cap>=4?sqrt(max(0,23**2-x*x-max(0,yy-16)**2)):max(0,(40-yy)*3.1), (yy+35+4*h)*4)
 white[i]=0;continue
 }
 while(d<0&&depth<6){depth+=.25;d=inside[i-depth*4*N]}
 if(!(d>=0))continue
 let t=icing[i],w=max(0,min(1,.5-t*3))
 height[i]=sqrt(max(0,49-min(7,max(0,7-d))**2))-depth*1.25-.0016*(x*x+y*y)+w*1.2+sqrt(max(0,6.25-max(0,t+2.5)**2))
 white[i]=w
 }
 let seed=123,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<N*N;i++){
 if(height[i]===100)continue
 let x=i%N/4-50,y=Math.floor(i/N)/4-50
 function h(j){return height[j]===100?height[i]-2:height[j]}
 let u=(h(i+3)-h(i-3))/1.5,v=(h(i+3*N)-h(i-3*N))/1.5,l=hypot(u,v,1)
 let light=(.44*u+.58*v+.68)/l,spec=pow(max(0,(.25*u+.32*v+.913)/l),28)
 let w=white[i],a=cap>=0?[[208,166,102],[244,163,187],[101,200,231],[248,217,111],[101,200,231],[244,163,187]][cap]:[201,139,92]
 let noise=(rand()+rand()-1)*(cap>=0?6:14)+1.4*sin(y*13)
 let shade=.57+.56*light-.21*exp(-abs(icing[i])/1.35)*(1-w)+.08*spec
 if(cap<0&&inside[i]<0)shade*=.84
 let j=1+Math.floor(i/N)+i*4
 for(let c=0;c<3;c++)buf[j+c]=min(255,max(0,((1-w)*a[c]+w*[255,252,239][c])*shade+noise+spec*22))
 buf[j+3]=255
 }
 png(cap<0?'bead-'+k:'aglet-'+cap,buf)
}
for(let k=0;k<27;k++)render(k)
