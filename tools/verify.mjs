import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {join,sep} from 'node:path'
import {runInNewContext} from 'node:vm'

const root=fileURLToPath(new URL('../dist/public/',import.meta.url))
const read=path=>readFile(join(root,path),'utf8')
const {instantiate}=await import('../dist/public/kon/app.js')
const konParser=await instantiate()
const streamSample=page=>page.match(/id="stream"[\s\S]*?<code class="language-kon">([\s\S]*?)<\/code>/)[1]
const scene=streamSample(await read('news/kon/index.html'))
let buffer=''
const ids=[]
for(const token of scene.match(/\s*(?:"[^"]*"|\w+(?:\.\d+)?|\S)/g)){
  buffer+=token
  const frame=JSON.parse(konParser.snapshot(buffer))
  if(token.trim()==='}' && buffer!==scene)ids.push(buffer.match(/id: "([^"]+)"/g).at(-1).split('"')[1])
  assert.deepEqual(frame.items.map(item=>item.id),ids)
  if(ids.length)assert.equal(frame.complete,buffer===scene)
}
assert.deepEqual(ids,['pine_01','pine_02','pine_03','rocks','pine_04','sun'])
assert.equal(buffer,scene)
const config=JSON.parse(await readFile(new URL('../servakov.json',import.meta.url),'utf8'))
const locales=[config.lang,...config.languages]
const prefixes=['',...config.languages.map(s=>s+'/')]
const preferences=await read('preferences.js')
const origin='https://kuznec-engine.github.io'
const links=locales.map((hreflang,i)=>({hreflang,href:origin+'/'+prefixes[i]+'news/kon/'}))
function landing(languages,saved,lang='ru',search='?tag=engine'){
  let destination
  runInNewContext(preferences,{
    URL,URLSearchParams,navigator:{languages},
    document:{documentElement:{lang},querySelectorAll:()=>links},
    localStorage:{getItem:key=>key==='kuznec-language'?saved:null},
    location:{search,hash:'#stream',replace:url=>{destination=url}}
  })
  return destination
}
for(const lang of ['ru-RU','uk-UA','be','rue'])assert.equal(landing([lang,'en']),undefined)
for(const lang of ['es','es-ES','es-MX','es-AR']){
  assert.equal(landing([lang]),origin+'/es-AR/news/kon/?tag=engine#stream')
}
assert.equal(landing(['fr','ja-JP']),origin+'/ja/news/kon/?tag=engine#stream')
assert.equal(landing(['de-DE']),origin+'/en/news/kon/?tag=engine#stream')
assert.equal(landing(['en'],'ru'),undefined)
assert.equal(landing(['ru'],'ja'),origin+'/ja/news/kon/?tag=engine#stream')
assert.equal(landing(['en'],'ru','ja'),undefined)
assert.equal(landing(['en'],null,'ru','?lang=ru'),undefined)
const html=(await readdir(root,{recursive:true})).map(file=>file.split(sep).join('/')).filter(f=>f.endsWith('index.html'))
const expected=new Set()
let aliases=0
for (const file of html) {
  const page=await read(file)
  const route=file.slice(0,-10)
  const markdown=await read(route+'index.md')
  assert.match(page,/<body>\s*<script src="\/preferences\.js"><\/script>/,file)
  const prefix=prefixes.find(p=>p && route.startsWith(p)) || ''
  const relative=route.slice(prefix.length)
  assert.ok(page.includes('<html lang="'+locales[prefixes.indexOf(prefix)]+'">'),file)
  for(const [i,lang] of locales.entries()){
    const url='/'+prefixes[i]+relative
    assert.ok(page.includes('rel="alternate" hreflang="'+lang+'" href="'+url+'"'),file+' alternate '+lang)
    assert.ok(page.includes('<a hreflang="'+lang+'" lang="'+lang+'" href="'+url+'"'),file+' menu '+lang)
  }
  if(prefix==='ja/'){
    assert.match(markdown,/^# .*?[ぁ-んァ-ン一-龠]/,file)
    assert.doesNotMatch(markdown,/\/figures\/[^)]+-(?:ru|en|es-AR)\.svg/,file)
  }
  const release=route.match(/news\/kova-(\d+-\d+-\d+)\/$/)
  if(release){
    const url='https://kovalang.org/changelog/#v'+release[1].replaceAll('-','.')
    assert.ok(page.includes('href="'+url+'"'),file)
    assert.ok(markdown.includes(']('+url+')'),route+'index.md')
  }
  const home=prefixes.includes(route)
  const path=home?route+'index.md':route.slice(0,-1)+'.md'
  if(!home) {
    assert.equal(await read(path),markdown,file)
    aliases++
  }
  if(page.includes('<html lang="en">'))expected.add('/'+path)
  assert.ok(markdown.startsWith('# ')&&!markdown.includes('{{'),file)
  for(const [,url] of page.matchAll(/(?:src|href)="(\/[^"]*)"/g)){
    const path=decodeURI(url.split('#')[0])
    await read(path.endsWith('/')?path+'index.html':path)
  }
}
for(const prefix of prefixes){
  assert.match(await read(prefix+'index.html'),/<title>KUZNEC<\/title>/)
  for(const ext of ['html','md']){
    const kon=await read(prefix+'news/kon/index.'+ext)
    assert.ok(kon.includes('10\u200a000') && kon.includes('7.3979') && kon.includes('170.4120'),prefix+'kon')
    assert.ok(!kon.includes('{timings}'))
    if(ext==='html'){
      assert.equal(kon.match(/class="timings"/g)?.length,2)
      assert.equal(streamSample(kon),scene)
    }
    const flight=await read(prefix+'news/sdl/index.'+ext)
    assert.ok(flight.includes('1\u200a276') && flight.includes('48\u200a600'),prefix+'sdl')
    const bench=await read(prefix+'news/kova-0-3-3/index.'+ext)
    assert.ok(bench.includes('207.7') && bench.includes('2.125'),prefix+'kova-0-3-3')
  }
  assert.doesNotMatch(await read(prefix+'about/index.html'),/class="sky"|horizon\.webp/)
  const index=prefix+'news/index.html'
  const archive=await read(index)
  const routes=[...archive.matchAll(/<h3[^>]*><a href="([^"]+)"/g)].map(m=>m[1]).reverse()
  const files=html.filter(f=>f.startsWith(prefix+'news/')&&f!==index)
  assert.equal(routes.length,files.length)
  const kon=routes.indexOf('/'+prefix+'news/kon/')
  assert.equal(routes[kon-1],'/'+prefix+'news/kova-0-3-2/')
  assert.equal(routes[kon+1],'/'+prefix+'news/kova-0-3-3/')
  assert.deepEqual(new Set(routes),new Set(files.map(f=>'/'+f.slice(0,-10))))
  let last=''
  for(const [i,url] of routes.entries()){
    const page=await read(url+'index.html')
    const date=page.match(/<time datetime="([^"]+)"/)[1]
    assert.ok(date>=last,url)
    last=date
    for(const [rel,idx] of [['prev',i-1],['next',i+1]]){
      assert.equal(page.match(new RegExp('rel="'+rel+'" href="([^"]*)"'))[1],routes[idx]||'',url)
    }
  }
}
const entries=[...(await read('llms.txt')).matchAll(/^[-] \[.*?\]\((.*?)\)/gm)].map(m=>m[1])
assert.equal(entries.length,expected.size)
assert.deepEqual(new Set(entries),expected)
for(const name of Object.keys(JSON.parse(await read('figures/speed.json')))){
  for(const locale of locales){
    const figure=await read('figures/'+name+'-'+locale+'.svg')
    assert.match(figure,/>0\.25×<\/text>/)
  }
}
console.log(html.length,'HTML ·',aliases,'Markdown aliases ·',entries.length,'English entries')
