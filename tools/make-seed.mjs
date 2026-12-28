// Regenerate only when the starter exercise changes. No user Git config is used.
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readdirSync,readFileSync,writeFileSync,rmSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const root=mkdtempSync(join(tmpdir(),'basic-studio-'));
try{
 const cwd=join(root,'photo');
 mkdirSync(cwd);
 const env={HOME:root,PATH:process.env.PATH,GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:join(root,'.gitconfig'),
   GIT_AUTHOR_DATE:'2026-01-08T10:00:00+0900',GIT_COMMITTER_DATE:'2026-01-08T10:00:00+0900'};
 execFileSync('bash',['-eu'],{cwd,env,input:readFileSync(new URL('example.sh',import.meta.url))});
 const files={};
 for(const path of readdirSync(root,{recursive:true,withFileTypes:true})){
   if(!path.isFile())continue;
   const name=join(path.parentPath,path.name).slice(root.length+1);
   if(name.includes('/.git/logs/')||name.endsWith('COMMIT_EDITMSG'))continue;
   files['home/'+name]=readFileSync(join(root,name)).toString('base64');
 }
 writeFileSync('public/studio/seed.json',JSON.stringify(files,null,2)+'\n');
}finally{rmSync(root,{recursive:true,force:true});}
