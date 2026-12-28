// Build only the browser runtime. Keep binary artifacts out of the source tree.
import {readFile, writeFile, mkdir, copyFile} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';

const target='public/studio/vendor/';
await mkdir(target,{recursive:true});
const source='node_modules/@ai-ecoverse/';
const copy=(base,name,to=name)=>copyFile(base+'/'+name,target+to);
for(const name of ['index','kernel-worker','driver-worker','process-worker','async-process','meta']){
  await copy(source+'slicc-kernel/dist',name+'.js');
}
await copy('node_modules/@xterm/xterm','lib/xterm.mjs','xterm.mjs');
await copy('node_modules/@xterm/xterm','css/xterm.css','xterm.css');
await copy('node_modules/@xterm/addon-fit','lib/addon-fit.mjs','fit.mjs');
const notices=[], entries={}, chunks=[];
async function notice(pkg,name='LICENSE'){
  notices.push(pkg+' / '+name+'\n'+await readFile('node_modules/'+pkg+'/'+name,'utf8'));
}
for (const pkg of ['@xterm/xterm','@xterm/addon-fit','@ai-ecoverse/slicc-kernel']) await notice(pkg);
for (const tool of ['git','bash','coreutils','grep','sed','sqlite3','nano']) {
  const pkg='@ai-ecoverse/wasm-'+tool;
  const directory='node_modules/'+pkg+'/';
  const data=JSON.parse(await readFile(directory+'package.json'));
  // No remote helpers, TLS transport or package installer in the teaching shell.
  if(tool==='git') data.slicc.commands={git:data.slicc.commands.git};
  const paths=new Set(Object.values(data.slicc.commands).flatMap(c=>[c.glue,c.wasm]));
  for(const file of ['package.json',...paths]){
    const bytes=file==='package.json'?Buffer.from(JSON.stringify(data)):await readFile(directory+file);
    entries[directory+file]=bytes.length;
    chunks.push(bytes);
  }
  notices.push(pkg+' '+data.version+' · '+data.homepage);
  await notice(pkg);
  await notice(pkg,'THIRD-PARTY-NOTICES.md');
}
const bundle=gzipSync(Buffer.concat(chunks));
const id=createHash('sha256').update(bundle).digest('hex').slice(0,16);
await writeFile(target+'runtime.pack',bundle);
await writeFile(target+'manifest.json',JSON.stringify({id,entries}));
await writeFile(target+'notices.txt',notices.join('\n\n---------------------\n\n'));
console.log('Git studio',id,Math.round(bundle.length/1024)+' KiB');
