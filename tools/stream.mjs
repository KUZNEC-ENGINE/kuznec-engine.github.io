// Pass a KON checkout as the first argument. Only read the pinned sources.
import {execFileSync} from 'node:child_process'
import {mkdirSync, readFileSync, writeFileSync, copyFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

const revision = 'eedf3322dd8ea6bbd4666dd06de6efac7d23b4fb'
const checkout = resolve(process.argv[2] || '../KON')
const root = fileURLToPath(new URL('../', import.meta.url))
const work = resolve(root, '.servakov/stream')
const out = resolve(root, 'public/kon')
const read = file => execFileSync('git', ['-C', checkout, 'show', revision+':'+file])
mkdirSync(resolve(work, 'src'), {recursive:true})
mkdirSync(out, {recursive:true})
writeFileSync(resolve(work, 'kova.toml'), read('kova.toml'))
for (const name of ['kon','preview','encoder']) {
  const path = 'src/'+name+'.kova'
  writeFileSync(resolve(work,path), read(path))
}
copyFileSync(resolve(root,'tools/stream.kova'), resolve(work,'src/stream.kova'))
for (const args of [['check'],['build','--release']]) {
  execFileSync(process.env.KOVA || 'kova', [...args,'--target=browser-wasm'], {cwd:work, stdio:'inherit'})
}
for (const name of ['app.js','app.wasm','app.d.ts']) {
  const data = readFileSync(resolve(work,'kova-out/browser-wasm/release',name))
  writeFileSync(resolve(out,name), name.endsWith('.wasm') ? data : data.toString().trimEnd()+'\n')
}
writeFileSync(resolve(out,'LICENSE'), read('LICENSE'))
