// Source: kovalang.org, #chart > div.xy, 31 December 2026.
// Rows: language, program, compile speed, run speed, optional upper bound.
const fs=require('node:fs')
const {join}=require('node:path')
const out=join(__dirname,'../public/figures')
fs.mkdirSync(out,{recursive:true})
const data={
 JSON:[['Kova','kjq',68.13,13.51],['C','jq',1,1],['Go','gojq',11.49,.9925,true],['Rust','jaq',.5123,2.121],['Blood','bjq',.8151,5.872]],
 Terminal:[['Kova','kvt',28.14,12.61],['Go','cvt',1.627,.2392],['Rust','alacritty_terminal',.3115,.8522],['Zig','libghostty-vt',.06357,1.815],['Blood','blood-vt',.4881,2.031],['C','foot',1,1]],
 Markdown:[['Kova','kmark',29.36,2.125],['C','md4c',1,1],['Go','goldmark',3.536,.4395],['Rust','pulldown-cmark',.4164,.92],['Zig','md4x',.259,.7938],['Blood','bmd',.6115,1.561]]
}
const colors={Kova:'#ff795a',C:'#e5e8ff',Rust:'#e4ae7d',Go:'#41d7fa',Blood:'#ff70a9',Zig:'#ffd459'}
fs.writeFileSync(join(out,'speed.json'),JSON.stringify(data,null,2)+'\n')
const text=(x,y,t,size=21,fill='#edf1fc',anchor='start',weight=500)=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-weight="${weight}" font-size="${size}" fill="${fill}">${t}</text>`
const line=(x,y,X,Y,c='#343845',w=1)=>`<path d="M${x} ${y} L${X} ${Y}" fill="none" stroke="${c}" stroke-width="${w}"/>`
const rect=(x,y,w,h,fill,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`
const locales=['ru','en','es-AR','ja']
const num=x=>x.toLocaleString('en-US',{maximumFractionDigits:10}).replaceAll(',','\u200a')
for(const [i,lang] of locales.entries()){
 const t=(ru,en,ar,ja)=>[ru,en,ar,ja][i]
 function save(name,h,s){
  fs.writeFileSync(join(out,name+'-'+lang+'.svg'),`<svg xmlns="http://www.w3.org/2000/svg" width="760" height="${h}" viewBox="0 0 760 ${h}" font-family="Arial, sans-serif">${rect(0,0,760,h,'#151823',16)}${s}</svg>\n`)
 }
 for(const [name,rows] of Object.entries(data)){
  const x=v=>95+Math.log2(v*8)*77,y=v=>435-Math.log2(v*32)*32
  let s=rect(x(1),y(128),x(32)-x(1),y(1)-y(128),'#2d2229')
  for(const n of [.25,.5,1,2,4,8,16]){
   s+=line(x(n),y(128),x(n),435,n===1?'#8990a6':undefined)
   s+=text(x(n),461,num(n)+'×',18,'#bcc2d4','middle')
  }
  for(const n of [.0625,.25,1,4,16,64]){
   s+=line(95,y(n),711,y(n),n===1?'#8990a6':undefined)
   s+=text(82,y(n)+6,num(+n.toPrecision(2))+'×',18,'#bcc2d4','end')
  }
  s+=text(38,33,'↑ '+t('Скорость сборки','Build speed','Velocidad de compilación','ビルド速度'),22,colors.C,'start',700)
  s+=text(707,503,t('Скорость выполнения','Run speed','Velocidad de ejecución','実行速度')+' →',22,colors.C,'end',700)
  for(const [lang,program,build,run] of rows){
   const px=x(run),py=y(build),c=colors[lang]
   let dx=16,dy=7
   if(run>7||program==='md4x'||program==='alacritty_terminal')dx=-16
   if(program==='foot'||program==='md4c'||program==='jq')dy=-11
   if(program==='blood-vt')dy=-4
   if(program==='pulldown-cmark')dy=15
   s+=`<circle cx="${px}" cy="${py}" r="13" opacity=".17" fill="${c}"/><circle cx="${px}" cy="${py}" r="6" fill="${c}"/>`
   s+=text(px+dx,py+dy,lang,22,c,dx>0?'start':'end',700)
  }
  save(name,526,s)
 }
 function bars(id,title,before,after,rows,unit){
  let s=text(30,46,title,27,'#f3f4fd','start',700)
  const high=Math.max(...rows.flatMap(r=>r.slice(1)))
  for(const [j,l] of [before,after].entries()){
   s+=rect(32+j*220,72,16,16,j?'#ff7857':'#828bba',4)+text(58+j*220,88,l,21)
  }
  rows.forEach(([l,a,b],j)=>{
   const y=137+j*117
   s+=text(32,y,l,23)
   for(const [u,v] of [a,b].entries()){
    const width=v/high*540
    s+=rect(32,y+16+u*30,width,17,u?'#ff7857':'#828bba',4)+text(47+width,y+32+u*30,num(v)+' '+unit,21)
   }
  })
  save(id,125+117*rows.length,s)
 }
 const ms=t('мс','ms','ms','ms')
 bars('k02',t('Время работы программ','Program runtime','Tiempo de ejecución','プログラムの実行時間'),'0.1.0','0.2.0',[
  [t('Вывод 5 млн строк с ценами','Formatting 5 million prices','Formateo de 5 millones de precios','価格を500万行出力'),2.27,.77],
  [t('Обмен сообщениями между задачами','Messages between tasks','Mensajes entre tareas','タスク間のメッセージ送信'),3.81,1.23]
 ],t('с','s','s','秒'))
 bars('k03',t('Сборка миллиона строк','Building a million lines','Compilación de un millón de líneas','100万行のビルド'),'0.2.0','0.3.0',[
  [t('Правка одной функции','Editing one function','Cambio en una función','関数を一つ変更した後'),889,143],
  [t('Первый запуск в новом рабочем дереве','First build in a new worktree','Primera compilación en otro árbol de trabajo','新しい作業ツリーでの初回ビルド'),828,126]
 ],ms)
 bars('k032',t('От проверки до сборки','From check to build','De la verificación a la compilación','チェックからビルドまで'),'0.3.1','0.3.2',[
  ['kova check',34.5,27.5],['kova build',96.3,64.6],['kova build --release',129.6,114.6]
 ],ms)
 bars('flight',t('Сборка «Небесной почты»','Building Sky Mail','Compilación de Correo aéreo','『空の郵便屋さん』のビルド'),t('Разработка','Development','Desarrollo','開発用'),t('Релиз','Release','Producción','リリース用'),[
  ['kova check',119,126],['kova build --no-cache',528,536],[t('После изменения скорости','After changing speed','Después de cambiar la velocidad','速度を変更した後'),541,527]
 ],ms)
 function flow(id,heading,source,left,right){
  let s=text(380,49,heading,27,'#edf1fc','middle',700)
  s+=rect(180,79,400,65,'#353141',12)+text(380,120,source,25,'#ffb198','middle',700)
  s+=line(380,144,380,174,'#ff795a',3)+line(197,174,563,174,'#ff795a',3)
  for(const [j,list] of [left,right].entries()){
   const x=197+j*366
   s+=line(x,174,x,210,'#ff795a',3)+rect(x-164,210,328,119,'#212534',12)
   s+=text(x,257,list[0],26,j?'#6cdecd':'#ff9676','middle',700)+text(x,296,list[1],22,'#d7d9e7','middle')
  }
  save(id,360,s)
 }
 flow('k04',t('Один пакет для двух платформ','One package, two platforms','Un paquete para dos plataformas','一つのパッケージで両OSに対応'),'export c fn',['iOS','XCFramework'],['Android','.h    ·    .so    ·    .a'])
 flow('k031',t('Сборка одного и того же цикла','Building the same loop','Compilación del mismo bucle','同じループのビルド結果'),'Map / Set  ·  --release',['0.2.0   /   0.3.0','InvalidGraph'],['0.3.1',t('Сборка завершена','Build complete','Compilación correcta','ビルド成功')])
 flow('k01',t('Владение данными','Data ownership','Propiedad de los datos','データの所有権'),'String',['own',t('Передать значение','Move the value','Transferir el valor','所有権を移す')],['.clone()',t('Создать копию','Create a copy','Crear una copia','コピーを作る')])
}
