import {createKernel} from './vendor/index.js';

export const cwd='/home/photo';
const decoder = new TextDecoder();
export const decode=bytes=>typeof bytes==='string'?bytes:decoder.decode(bytes);
const dir=(parent,name)=>parent.getDirectoryHandle(name,{create:true});

async function write(root,path,bytes){
  const names=path.split('/');
  const name=names.pop();
  for(const part of names)root=await dir(root,part);
  const file=await root.getFileHandle(name,{create:true});
  const out=await file.createWritable();
  await out.write(bytes);
  await out.close();
}

const version='basic-studio-v1';
async function rootDir(){
  return dir(await navigator.storage.getDirectory(),version);
}
export async function reset(){
  const fs=await navigator.storage.getDirectory();
  await fs.removeEntry(version,{recursive:true});
}

async function install(root,progress){
  const meta=await fetch('/studio/vendor/manifest.json',{cache:'no-cache'});
  if(!meta.ok)throw Error('실습 파일이 없습니다. npm run build 후 열어 주세요.');
  const {entries,id}=await meta.json();
  const current=await root.getFileHandle('runtime-version').then(h=>h.getFile()).then(f=>f.text()).catch(()=>'');
  if(current===id)return;
  const res=await fetch('/studio/vendor/runtime.pack?v='+id);
  if(!res.ok)throw Error('실습 파일 다운로드 실패');
  const bytes=new Uint8Array(await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  let offset=0;
  for(const [path,size] of Object.entries(entries)){
    progress('실습 도구 설치 중 · '+Math.round(100*offset/bytes.length)+'%');
    await write(root,path,bytes.subarray(offset,offset+size));
    offset+=size;
  }
  if(offset!==bytes.length)throw Error('다운로드가 불완전합니다.');
  await write(root,'runtime-version',id);
}

export async function boot(progress=()=>{}){
  if(!crossOriginIsolated||!navigator.storage?.getDirectory)
    throw Error('보안 헤더와 브라우저 저장소가 필요합니다. 최신 Chrome·Edge에서 HTTPS 또는 npm run dev를 사용해 주세요.');
  const root=await rootDir();
  progress('Git과 Bash 준비 중');
  await install(root,progress);
  progress('예제 저장소 여는 중');
  const marker=await root.getFileHandle('seed-installed').catch(()=>null);
  if(!marker){
    const seed=await (await fetch('/studio/seed.json')).json();
    await Promise.all(Object.entries(seed).map(([path,bytes])=>
      write(root,path,Uint8Array.from(atob(bytes),c=>c.charCodeAt(0)))));
    await write(root,'seed-installed','1');
  }
  const kernel=await createKernel({
    root,hostname:'studio',protect:{paths:['/node_modules']},
    env:{LANG:'C.UTF-8',TERM:'xterm-256color',GIT_PAGER:'',GIT_MERGE_AUTOEDIT:'no',
      GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/home/.gitconfig',
      GIT_CONFIG_COUNT:'1',GIT_CONFIG_KEY_0:'maintenance.auto',GIT_CONFIG_VALUE_0:'false'}
  });
  async function run(argv,opts={}){
    const result=await kernel.run(argv,{cwd,...opts});
    return {code:result.status,out:decode(result.stdout),err:decode(result.stderr)};
  }
  return {kernel,run,root};
}
