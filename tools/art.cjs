// Run with Node and sharp. All geometry is rendered offline.
const sharp = require('sharp')
const {join} = require('node:path')
const {sin,cos,PI,exp,abs,sqrt,pow,max,min,hypot}=Math
const TAU=2*PI
const out=join(__dirname,'../public')
let seed=984576
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const clamp=x=>min(1,max(0,x))
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*clamp(t))
const rgb=a=>'rgb('+a.map(v=>Math.round(min(255,max(v,0)))).join(',')+')'
const pts=points=>points.map(pair=>pair.map(v=>Number(v.toFixed(2))).join(',')).join(' ')
function path(d,col,width=1,opacity=1,fill='none'){
 return `<path d="${d}" stroke="${col}" stroke-width="${width}" opacity="${opacity}" fill="${fill}"/>`
}
function circle(x,y,r,fill,opacity=1){
 return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${opacity}"/>`
}
function gradient(id,colors,radial=false){
 const el=radial?'radialGradient':'linearGradient'
 return `<${el} id="${id}" ${radial?'':'x2="0" y2="1"'}>`+colors.map(([p,c,a=1])=>`<stop offset="${p}" stop-color="${c}" stop-opacity="${a}"/>`).join('')+`</${el}>`
}
async function render(name,w,h,body){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`
 await sharp(Buffer.from(svg),{density:144}).resize(w,h).webp({quality:95,effort:5,smartSubsample:true}).toFile(join(out,name+'.webp'))
}
function stars(w,h,n){
 let s=''
 for(let i=0;i<n;i++){
  const x=rand()*w,y=rand()*h,r=rand()**5
  s+=circle(x,y,.45+r*1.35,'#ffecec',.25+rand()*.65)
  if(r>.96)s+=path(`M${x-6} ${y}h12M${x} ${y-6}v12`,'#ffbba4',1,.7)
 }
 return s
}
const vals=Array.from({length:4096},rand)
function noise(x){
 const i=Math.floor(x),f=x-i
 return vals[i&4095]+(vals[(i+1)&4095]-vals[i&4095])*f*f*(3-2*f)
}
function ridges(x,z){
 let n=0
 for(let k=0;k<7;k++){
  const f=2**k
  n+=(.48-abs(noise(x*f+43*k+z*f)-noise(x*f*.71+50*k-z*f*.64)))/f
 }
 return n
}
async function landscape(){
 const W=2700,H=900,cx=1910,cy=347,r=220
 let s=gradient('space',[[0,'#080d20'],[.47,'#29214b'],[.68,'#ed705d'],[1,'#060c1f']])
 s+=gradient('nebula',[[0,'#ffdb95'],[.21,'#ff653d',.94],[.43,'#e83048',.6],[.76,'#ad4569',.18],[1,'#50204a',0]],true)
 s+=gradient('sun',[[0,'#fff6b8'],[.35,'#ffb55b'],[.72,'#ff533d'],[1,'#a92059']])
 s+=gradient('haze',[[0,'#ffae79',.8],[.45,'#ff5050',.32],[1,'#ff5e3d',0]],true)
 s+='<rect width="2700" height="900" fill="url(#space)"/>'
 s+=`<ellipse cx="${cx}" cy="524" rx="1310" ry="811" fill="url(#nebula)"/>`
 s+=stars(W,490,1230)
 for(let i=0;i<5;i++){
  const a=[284,328,545,550,732][i]
  s+=`<circle cx="${cx}" cy="${cy}" r="${a}" fill="none" stroke="#ffd0b6" opacity=".34" stroke-width="${i===1?1.6:.85}"/>`
 }
 for(let i=0;i<144;i++){
  const t=TAU*i/144
  const p=d=>[cx+cos(t)*(328+d),cy+sin(t)*(328+d)]
  s+=path('M'+pts([p(0),p(i%6===0?13:5)]),'#ffd79c',1,.6)
 }
 for(const [a,t,sz] of [[328,-2.58,12],[545,-.52,6],[732,-2.94,5],[284,-.15,4]]){
  s+=circle(cx+a*cos(t),cy+a*sin(t),sz,'#ffe6c0')
 }
 s+=circle(cx,cy,450,'url(#haze)')
 s+=circle(cx,cy,r,'url(#sun)')
 for(let i=0;i<23;i++){
  const offset=i*10-18,half=sqrt(r*r-offset*offset)
  s+=path(`M${cx-half} ${cy+offset}h${half*2}`,'#c43243',.65+i*.28,.42)
 }
 // Distant ridgelines with atmospheric scattering along the valley.
 const layers=['#ff9163','#ec6954','#bd4a59','#854066','#563568','#352956','#201b3d']
 for(let j=0;j<layers.length;j++){
  const line=[]
  for(let x=0;x<=W;x+=2){
    const dx=Math.abs((x-cx)/710)
    const y=514+32*j-(108+185*min(dx,1))*ridges(x/162,28*j)-min(1,dx)*130
    line.push([x,y])
  }
  s+=path('M'+pts(line)+'V900H0Z','none',0,1,layers[j])
  s+=path('M'+pts(line),'#ffbd8b',1.8,.47)
 }
 s+=`<ellipse cx="${cx}" cy="536" rx="540" ry="238" fill="url(#haze)"/>`
 // Front-to-back perspective grid. Nearer mesh rows hide the far side of each peak.
 const hill=(x,z)=>exp(-x*x-z*z)
 const sky=s
 s=''
 let ridge='',foregroundStart=0
 let prev=[]
 for(let i=0;i<=83;i++){
  // Extend the distant grid below the moving foreground, including at maximum zoom.
  if(i===51)foregroundStart=s.length
  if(i===68)ridge=s
  const z=i/83,row=[],t=z*z
  const col=rgb(mix([72,36,82],[7,10,26],z*1.4))
  for(let j=-116;j<=116;j++){
   const x=cx+j*(19+39*t)
   const left=hill((x-1400+z*250)/320,(z-.46)/.37)
   const right=hill((x-2450-z*175)/289,(z-.55)/.4)
   const foot=hill((x-1850)/390,(z-.92)/.22)
   const height=left*252+right*313+foot*105+42
   const y=620+477*t-height*(.69+.66*ridges(x/260,z*1.95)+.09*sin(x/54+z*23))
   row.push([x,y])
  }
  if(i){
   const lineColor=rgb(mix([255,104,75],[114,77,189],z*1.1))
   let d=''
   for(let j=1;j<row.length;j++){
    if(row[j][0]<-50||row[j][0]>W+70)continue
    d+='M'+pts([prev[j],row[j],prev[j-1]])
   }
   s+=path('M'+pts(row)+'V1100H-5000Z','none',0,1,col)
   s+=path(d,lineColor,.94,.46)
   s+=path('M'+pts(row),i%6===0?'#ff8b67':lineColor,i%6===0?1.75:1.04,.78)
   for(let j=0;j<row.length;j+=5)if(i%4===0)s+=circle(...row[j],1.9,'#ff9677',.96)
  }
  prev=row
 }
 const fade='<linearGradient id="night"><stop stop-color="#070b19"/><stop offset=".23" stop-color="#090e22" stop-opacity=".93"/><stop offset=".45" stop-color="#090d21" stop-opacity=".54"/><stop offset=".62" stop-color="#0e1028" stop-opacity="0"/></linearGradient><rect width="2700" height="900" fill="url(#night)"/>'
 await render('horizon',W,H,sky+fade+stars(1250,685,180))
 // Keep empty sky pixels transparent on the two independently projected mesh layers.
 const shade=body=>'<clipPath id="mesh">'+body.replaceAll(/<path[^>]+fill="none"\/>|<circle[^>]*\/>/g,'')+'</clipPath>'
   +body+'<g clip-path="url(#mesh)">'+fade+'</g>'
 await render('ridge',W,H,shade(ridge))
 await render('terrain',W,H,shade(s.slice(foregroundStart)))
}

// Kova release illustrations. Use the same optical centre for the sign and numerals.
function mark(x,y,size,diamond,ink='#fff'){
 return `<g transform="translate(${x} ${y}) scale(${size/42}) translate(-33 -32)" fill="${ink}"><path d="M14 11H24V20L14 30V11ZM14 34L24 44V53H14V34ZM38 11H52L33.5 29.5L26.5 22.5L38 11ZM26.5 41.5L33.5 34.5L52 53H38L26.5 41.5Z"/><path fill="${diamond}" d="M17 32L24 25L31 32L24 39L17 32Z"/></g>`
}
function rect(x,y,w,h,r,fill,line='none',sw=1){
 return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${line}" stroke-width="${sw}"/>`
}
function group(transform,s){return '<g transform="'+transform+'">'+s+'</g>'}
function label(x,y,size,t,c='#fff',font='Arial, sans-serif'){
 return `<text x="${x}" y="${y}" font-family="${font}" font-weight="bold" font-size="${size}" letter-spacing="-2" text-anchor="middle" fill="${c}">${t}</text>`
}
function ring(x,y,r,c,width=2,opacity=1){
 return `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${width}" opacity="${opacity}"/>`
}
const panel='url(#plate)',shine='url(#shine)',glow='url(#aura)'
const mint=['#23dcc0','#a4ffdc','#154e54','#05202b']
function mobile([a,b,c,d]){
 function phone(android){
  let s=''
  for(let n=13;n>=0;n--)s+=rect(-102+n,-194+n*.35,204,388,36,n?c:d,n===0?b:n===13?a:c,3)
  s+=rect(-94,-185,188,370,29,panel,a,2)
  s+=rect(-86,-178,172,356,24,'none',c)
  s+=circle(0,0,124,glow)
  for(let i=0;i<5;i++)s+=ring(0,0,64+4*i,b,1,.55-i*.08)
  s+=rect(-32,160,64,5,3,b)
  if(android){
   s+=circle(0,-164,6,d)+ring(0,-164,7,a,1)
   s+=path('M-51 18A51 46 0 0 1 51 18Z','none',0,1,b)
   s+=circle(-23,-1,4.7,c)+circle(23,-1,4.7,c)
   s+=path('M-24 -20l-12 -20M24 -20l12 -20',b,5)
  }else s+=rect(-27,-169,54,14,7,d)+label(0,15,49,'iOS',b)
  for(let i=-1;i<=1;i++)s+=rect(i*34-11,110,22,22,6,i===0?a:c,b,1)
  return s
 }
 let s=group('translate(894 252) rotate(13) skewY(-6)',phone(true))
 s+=group('translate(676 298) rotate(-13) skewY(6)',phone(false))
 return s
}
function web([a,b,c,d]){
 let s=''
 for(let i=18;i>=0;i--)s+=rect(-212+i,-161+i,424,322,25,i?c:panel,i?a:b,i===0?4:1)
 s+=path('M-212 -106H212',a,2)
 for(let i=0;i<3;i++)s+=circle(-177+i*25,-133,7,i===0?b:a)
 s+=rect(-73,-143,244,20,10,d,c)
 s+=circle(0,49,185,glow)
 let g=circle(0,0,129,panel)+ring(0,0,129,b,4)
 for(let i=1;i<=6;i++){
  const r=129*sin(i*PI/14)
  g+=`<ellipse cx="0" cy="0" rx="${r}" ry="129" fill="none" stroke="${a}" stroke-width="2"/>`
 }
 for(let i=-5;i<=5;i++){
  const y=129*sin(i*PI/12),x=sqrt(129**2-y**2)
  g+=path('M'+pts([[-x,y],[x,y]]),a,2)
 }
 g+=path('M0 -129V129',b,2)
 s+=group('translate(-26 32) rotate(16)',g)
 s=group('translate(774 254) skewY(-8)',s)
 s+=group('translate(902 395) skewY(7)',rect(-100,-63,200,126,21,d,b,3)+rect(-92,-55,184,110,17,panel,a,1)+path('M-38 -28L-72 0L-38 28M38 -28L72 0L38 28M12 -39L-12 39',b,13))
 return s
}
function editor([a,b,c,d]){
 let s=rect(-211,-181,430,344,22,d,a,3)+rect(-220,-192,430,344,22,panel,b,3)
 for(let i=0;i<3;i++)s+=circle(-184+i*24,-164,6,i===0?b:a)
 s+=path('M-220 -138H210M-165 -138V152',a,2,.56)
 for(let i=0;i<8;i++){
  const y=i*34-113
  s+=rect(-198,y,13,9,3,a)
  if(i===2){s+=label(-73,y+13,32,'scene.',b,'Consolas, monospace')+rect(-11,y-13,3,33,1,b);continue}
  let x=-139+(i%3)*17
  for(let j=0;j<3;j++){
   const w=30+rand()*53
   s+=rect(x,y,w,10,5,j===0?a:j===1?b:c)
   x+=w+12
  }
 }
 s=group('translate(783 262) skewY(-7)',s)
 let completion=rect(-139,-90,278,180,18,d,b,3)+rect(-129,-79,258,50,12,a)
 for(const [j,l] of ['mesh','model','move'].entries()){
  const y=-54+54*j
  completion+=rect(-108,y-9,18,18,5,'none',j===0?d:a,3)+label(3,y+10,34,l,j===0?d:b,'Consolas, monospace')
 }
 return s+group('translate(890 367) skewY(-7)',completion)+path('M955 315L1018 364L986 367L970 395Z',d,6,1,'#fff')
}
function loop([a,b,c,d]){
 let s=circle(0,0,250,glow)
 for(let i=0;i<2;i++){
  let band=''
  for(let k=0;k<11;k++){
   const r=158+k*5
   band+=path(`M${-r} 0 A${r} ${r} 0 0 1 ${r*.9} ${-r*.436}`,k===10||k===0?b:a,k===10?4:2)
  }
  band+=path('M102 -79L199 -116L187 -16Z',b,3,1,shine)
  band+=circle(-183,0,24,d)+ring(-183,0,24,b,4)+circle(-183,0,10,a)
  s+=group('rotate('+180*i+')',band)
 }
 s+=path('M0 -116L102 -58V58L0 116L-102 58V-58Z',b,3,1,panel)
 s+=path('M-48 -2L-12 33L52 -36',b,18)
 return group('translate(790 278) rotate(-10)',s)
}
function bootstrap([a,b,c,d]){
 let s=''
 for(let i=0;i<3;i++){
  let slab=''
  for(let n=15;n>=0;n--)slab+=rect(-145,-145+n,290,290,18,n?d:panel,n===0?b:n===15?a:d,3)
  for(let j=-112;j<=112;j+=28){
   for(let side=0;side<4;side++)slab+=group('rotate('+90*side+')',path('M'+j+' 145v28',a,6)+circle(j,173,4,b))
  }
  slab+=rect(-112,-112,224,224,12,c,a,2)+rect(-105,-105,210,210,10,d,b,1)
  if(i===2)slab+=mark(0,0,151,a,b)
  s+=group('translate(792 '+(387-i*100)+') scale(1 .60) rotate(-40)',slab)
 }
 return s
}
function shatter([a,b,c,d]){
 let s=circle(0,0,253,glow)
 const crack='M23 -122L-8 -52L16 -48L-15 1L11 2L-18 51L0 46L-40 122'
 for(let i=0;i<2;i++){
  const side=i?1:-1
  const p=crack+'H'+side*211+'V-122Z'
  let part=path(p,a,4,1,panel)
  part+=label(side*92,33,93,i?'VM':'LL',b)
  part+=path(crack,'#fff1c8',5)
  for(const x of [side*187])for(const y of [-99,99])part+=circle(x,y,5,a)
  s+=group('translate('+side*25+' '+(-side*8)+') rotate('+side*7+')',part)
 }
 for(let i=0;i<100;i++){
  const t=rand()*TAU,r=140+rand()*121
  if(abs(sin(t))<.6&&r<241)continue
  const l=rand()**2*34+3,x=r*cos(t),y=r*sin(t)
  s+=group(`translate(${x} ${y}) rotate(${t*180/PI+rand()*40})`,path(`M${-l} 0L${l/3} ${-l*.36}L${l*.68} ${l*.5}Z`,a,1,1,i%3?b:a))
 }
 return group('translate(784 277) rotate(-10)',s)
}

function life([a,b,c,d]){
 const width=114,height=18
 let cells=Array.from({length:width*height},()=>Number(rand()<.34))
 const at=(x,y)=>cells[((x+width)%width)*height+(y+height)%height]
 for(let step=0;step<6;step++){
  cells=cells.map((alive,i)=>{
   const x=Math.floor(i/height),y=i%height
   let count=-alive
   for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)count+=at(x+dx,y+dy)
   return Number(count===3||alive&&count===2)
  })
 }
 // Use the two periodic coordinates of the trefoil tube as the board.
 const sub=(p,q)=>p.map((x,i)=>x-q[i])
 const unit=v=>v.map(t=>t/hypot(...v))
 const point=q=>[(155+56*cos(3*q))*cos(2*q),(155+56*cos(3*q))*sin(2*q),77*sin(3*q)]
 const vertices=[]
 for(let i=0;i<width;i++){
  const q=TAU*i/width
  const [x,y,z]=unit(sub(point(q+.001),point(q-.001)))
  const right=unit([y,-x,0]),up=[-right[1]*z,right[0]*z,right[1]*x-right[0]*y]
  for(let j=0;j<height;j++){
   const t=TAU*j/height
   let [X,Y,Z]=point(q).map((v,n)=>v+52*(cos(t)*right[n]+sin(t)*up[n]))
   ;[X,Z]=[X*cos(.12)-Z*sin(.12),X*sin(.12)+Z*cos(.12)]
   ;[Y,Z]=[Y*cos(.4)+Z*sin(.4),Z*cos(.4)-Y*sin(.4)]
   const f=1100/(1100-Z)
   vertices.push([793+(X*cos(.54)+Y*sin(.54))*f,280+(Y*cos(.54)-X*sin(.54))*f,Z])
  }
 }
 const faces=[]
 for(let i=0;i<width;i++)for(let j=0;j<height;j++){
  const quad=[[0,0],[1,0],[1,1],[0,1]].map(([u,w])=>vertices[(i+u)%width*height+(j+w)%height])
  const z=quad.reduce((n,p)=>p[2]+n,0)/4
  const on=at(i,j)
  const fill=on?(z>22?'#c5ffcf':a):rgb(mix([2,18,29],[17,105,98],(z+100)/240))
  const svg=path('M'+pts(quad.map(p=>p.slice(0,2)))+'Z',on?c:'#3bb8a4',1.25,1,fill)
  faces.push({z,svg})
 }
 return faces.sort((l,r)=>l.z-r.z).map(f=>f.svg).join('')
}
async function konCover(){
 // A scene assembled from instances of the same low-poly pine.
 const coral='#ff8567',mint='#73ffe1'
 let s='<defs>'+gradient('sky',[[0,'#1b1638'],[1,'#090f23']])+
  gradient('day',[[0,'#554483'],[.56,'#24345c'],[1,'#101427',0]],true)+
  gradient('sun',[[0,'#fff9b4'],[.6,'#ffb96a'],[1,'#ff745a']])+
  gradient('light',[[0,'#ff785a',.9],[1,'#ff7b5a',0]],true)+
  gradient('ground',[[0,'#288e99'],[1,'#164261']])+'</defs>'
 s+=rect(0,0,1120,560,0,'url(#sky)')+circle(782,266,552,'url(#day)')
 for(let x=0;x<=1120;x+=40)for(let y=0;y<=560;y+=40)s+=circle(x,y,1.3,'#b3caff',.28)
 for(const r of [268,303,391])s+=ring(783,278,r,'#aeabff',1,.21)
 for(const [x,y] of [[566,145],[1016,226],[891,66],[626,225],[990,112],[487,372],[911,455],[671,75]]){
  s+=group('translate('+x+' '+y+')',path('M0 -7L1 0L0 7L-1 0ZM-6 0H6','#ffd4af',1,.8,'#fff'))
 }
 s+=circle(875,161,187,'url(#light)')+ring(875,161,94,'#ffae79',1.5,.7)+circle(875,161,73,'url(#sun)')
 const polygon=(points,fill,stroke=fill,sw=1)=>path('M'+pts(points)+'Z',stroke,sw,1,fill)
 const iso=(u,v,h=0)=>[778+28*(u-v),326+13*(u+v)-h]
 for(const z of [-47,-27,0]){
  const face=[iso(-5,-5,z),iso(5,-5,z),iso(5,5,z),iso(-5,5,z)]
  const edge=z===0?mint:z===-27?'#76aafa':'#877ae8'
  for(const i of [1,2]){
   const [a,b]=face.slice(i,i+2),base=p=>[p[0],p[1]+(z===0?17:8)]
   s+=polygon([a,b,base(b),base(a)],i===1?'#111935':'#1c3252',edge,1)
  }
  s+=polygon(face,z===0?'url(#ground)':'#121f38',edge,2)
 }
 for(let n=-4;n<=4;n++){
  s+=path('M'+pts([iso(n,-5),iso(n,5)])+'M'+pts([iso(-5,n),iso(5,n)]),mint,1,.38)
  for(let m=-4;m<=4;m++)s+=circle(...iso(n,m),1.9,mint,.75)
 }
 const pine=(u,v,scale)=>{
  const [x,y]=iso(u,v)
  const bright=['#b5ffe1','#5ce8b9','#22b8a6','#08768a','#104c69']
  const dark=['#73deda','#30b2b6','#197b9e','#155378','#123857']
  const c=u+v<0?dark:bright
  let tree=polygon([[-12,-35],[12,-35],[12,0],[0,6],[-12,0]],'#482f42')
  tree+=polygon([[0,-28],[12,-35],[12,0],[0,6]],'#ff955f')
  for(let i=0;i<3;i++){
   const w=65-i*13,b=-42-i*52,t=b-110+i*10
   const base=[[-w,b],[-w*.38,b+14],[w*.31,b+17],[w,b-1]]
   for(let j=0;j<3;j++)tree+=polygon([[0,t],base[j],base[j+1]],c[4-j])
   tree+=polygon([[0,t],base[3],[w*.65,b-8]],c[0])
   tree+=path('M0 '+t+'L'+pts([base[2]]),c[1],1.2,.7)
  }
  return group('translate('+x+' '+y+') scale('+scale+')',tree)
 }
 const trees=[[-3,-1,.67],[0,-3,.55],[-3,1,.88],[3,-2,.78],[0,1,1.19],[3,0,.49],[1,3,.54]]
 for(const [u,v,k] of trees){
  const [x,y]=iso(u,v)
  s+=path('M'+x+' '+y+'l'+(-90*k)+' '+(26*k)+'l'+(56*k)+' '+(-4*k)+'Z','#113352',1,.72,'#113352')
 }
 for(const p of trees)s+=pine(...p)
 for(const [u,v,k] of [[3,2,1],[3.6,1.6,.6],[2,4,.65],[-1,3,.84],[-1.4,3.8,.4],[1,-3,.7]]){
  const [x,y]=iso(u,v)
  s+=group('translate('+x+' '+y+') scale('+k+')',path('M-16 0L-9 -13L2 -18L14 -9L17 1L0 9Z','#366480',1,1,'#436591')+
    path('M-9 -13L2 -18L14 -9L1 -5Z M1 -5V8L17 1L14 -9Z','#a5d4dd',1,1,'#b3e4eb'))
 }
 s+=label(250,321,120,'KON')+label(76,313,125,'{',coral,'Consolas')+label(425,313,125,'}',coral,'Consolas')
 await render('kon',1120,560,s)
}
const series=[
 ['0.1.0',shatter,['#ff527d','#ffe2d9','#8e1940','#240e23']],
 ['0.2.0',bootstrap,['#ffaf34','#ffefae','#9a5223','#261a10']],
 ['0.3.0',web,mint],['0.3.1',loop,mint],['0.3.2',editor,mint],['0.3.3',life,mint],
 ['0.4.0',mobile,['#ff6539','#ffde93','#8d301c','#290e17']]
]
async function cover([v,draw,palette]){
 const [a,b,c,d]=palette
 let s=gradient('field',[[0,c],[1,d]],true)
 s+=gradient('aura',[[0,a,.65],[1,a,0]],true)
 s+=gradient('plate',[[0,c],[.46,d],[1,c]])
 s+=gradient('shine',[[0,b],[1,a]])
 s+=rect(0,0,1120,560,0,d)+circle(788,280,610,'url(#field)')
 for(let x=0;x<=1120;x+=40)for(let y=0;y<=560;y+=40)s+=circle(x,y,1.3,b,.3)
 for(const r of [268,303,391])s+=ring(788,280,r,b,1,.21)
 for(let i=0;i<108;i++){
  const t=TAU*i/108,p=r=>[788+r*cos(t),280+r*sin(t)]
  s+=path('M'+pts([p(268),p(i%9?273:282)]),b,1,.42)
 }
 s+=draw(palette)
 s+=mark(137,280,82,a)
 s+=label(312,319,110,v)
 await render('kova-'+v.replaceAll('.','-'),1120,560,s)
}
;(async()=>{
 if(process.argv.includes('--kon'))return konCover()
 if(!process.argv.includes('--covers'))await landscape()
 seed=2175
 for(const entry of series)await cover(entry)
 if(!process.argv.includes('--covers'))await konCover()
})().catch(err=>{console.error(err);process.exitCode=1})
