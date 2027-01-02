// Refresh the localized feeds and both static article links from the same timeline.
import {readFileSync,writeFileSync,mkdirSync,readdirSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {dirname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

const root=fileURLToPath(new URL('../',import.meta.url))
const local=resolve(root,'../.cache/ServaKov/kova-out/release/servakov.exe')
const cli=process.env.SERVAKOV || (existsSync(local)?local:'servakov')
const jobs=JSON.parse(execFileSync(cli,['plan','.'],{cwd:root,encoding:'utf8'}))
const source=file=>readFileSync(resolve(root,file),'utf8').replaceAll('\r\n','\n')
const slugs=readdirSync(resolve(root,'pages/news'),{withFileTypes:true}).filter(f=>f.isDirectory()).map(f=>f.name)
const field=(s,k)=>s.match(new RegExp('^'+k+': (.+)$','m'))[1]
// Russian originals are read afresh. Translations already use the site's
// notation, so a decimal like 2.125 must never be parsed as a grouped integer.
function articleNumbers(markdown){
 return markdown.replace(/```[\s\S]*?```|`[^`\n]*`|https?:\/\/\S+|\d+ тысяч строк|\d+(?:[ \u00a0\u202f]\d{3}\b)*(?:,\d+)?/g,part=>{
  if(!/^\d/.test(part))return part
  if(part.endsWith(' тысяч строк'))return part.replace(' тысяч','\u200a000')
  return part.replace(/[ \u00a0\u202f]/g,'\u200a').replace(',','.')
 })
}
// UTC publication times for entries sharing a calendar date.
const times={
 'kova-0-3-0':'13:16:27','kova-0-3-1':'14:02:27',sdl:'17:02:11',
 'kova-0-3-2':'14:46:35',kon:'17:19:17'
}
const locales={
 ru:['Новости','Все публикации о движке KUZNEC, языке Kova и сообществе.'],
 en:['News','All updates on the KUZNEC engine, the Kova language and the community.'],
 ja:['ニュース','KUZNECエンジン、プログラミング言語Kova、コミュニティの最新情報をお届けします。'],
 'es-AR':['Noticias','Todas las novedades del motor KUZNEC, el lenguaje Kova y la comunidad.']
}
const outputs=[]
for(const [lang,[heading,description]] of Object.entries(locales)){
 const prefix=lang==='ru'?'/':'/'+lang+'/'
 const input=file=>source((lang==='ru'?'pages/':'generated/'+lang+'/')+file)
 const output=(file,body)=>{
  const job=jobs.find(j=>j.source==='pages/'+file&&j.lang===lang)
  if(job.status==='stale')throw Error('Review translation or override before updating '+job.target)
  outputs.push([resolve(root,job.target),job.stamp+'\n'+body.trimEnd()+'\n'])
 }
 const articles=slugs.map(slug=>{
  const file='news/'+slug+'/index.html.md'
  let text=input(file).replace(/^<!-- servakov: .* -->\n/,'')
  if(lang==='ru')text=articleNumbers(text)
  const release=slug.match(/^kova-(\d+-\d+-\d+)$/)
  if(release){
   const section='https://kovalang.org/changelog/#v'+release[1].replaceAll('-','.')
   text=text.replaceAll('https://kovalang.org/changelog.md',section)
  }
  const iso=field(text,'iso')
  const time=Date.parse(iso+'T'+(times[slug]||'00:00:00')+'Z')
  const title=text.match(/^# (.+)$/m)[1]
  const picture=text.match(/^!\[.*?\]\((.+?)\)/m)[1]
  const type=release?'language':'engine'
  const url=prefix+'news/'+slug+'/'
  const card='{'+type+'}\n![]('+picture+')\n\n'+field(text,'published')+'\n\n### ['+title+']('+url+')\n{/'+type+'}'
  return {file,text,time,title,url,card}
 }).sort((a,b)=>a.time-b.time)
 for(const [i,post] of articles.entries()){
  if(!Number.isFinite(post.time)||post.time===articles[i-1]?.time)throw Error('Missing or ambiguous publication time: '+post.file)
  const metadata=[]
  for(const [rel,target] of [['prev',articles[i-1]],['next',articles[i+1]]]){
   if(target)metadata.push(rel+'url: '+target.url,rel+'title: '+target.title)
  }
  const clean=post.text.replace(/^(prev|next)(url|slug|title): .*\n/gm,'')
  output(post.file,clean.replace('\n---\n{article}', '\n'+metadata.join('\n')+'\n---\n{article}'))
 }
 const cards=articles.reverse().map(p=>p.card).join('\n\n')
 const feed=level=>'{feed}\n'+level+' '+heading+'\n\n{stories}\n'+cards+'\n{/stories}\n{/feed}'
 const intro=input('index.html.md').replace(/^<!-- servakov: .* -->\n/,'').split('{feed}')[0].replace(/^title: .+$/m,'title: KUZNEC')
 output('index.html.md',intro+feed('##'))
 output('news/index.html.md','---\ntitle: '+heading+' — KUZNEC\ndescription: '+description+'\n---\n'+feed('#'))
}
for(const [path,body] of outputs){
 mkdirSync(dirname(path),{recursive:true})
 writeFileSync(path,body)
}
