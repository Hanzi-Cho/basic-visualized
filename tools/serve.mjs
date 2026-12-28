import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const base=resolve('public');
const headers=JSON.parse(await readFile('vercel.json')).headers;
const types={'.html':'text/html; charset=utf-8','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.json':'application/json','.txt':'text/plain; charset=utf-8'};
const port=Number(process.env.PORT||4173);
http.createServer(async(req,res)=>{
  try {
    const url=new URL(req.url,'http://localhost');
    let path=decodeURIComponent(url.pathname);
    if(path==='/studio') {res.writeHead(302,{Location:'/studio/'+url.search});return res.end();}
    if(path.endsWith('/'))path+='index.html';
    const file=resolve(base,'.'+path);
    if(!file.startsWith(base+sep))throw Error('outside root');
    const list=path.startsWith('/studio/')?[0,2]:[0,1];
    if(path.startsWith('/studio/vendor/')&&path.endsWith('.js'))list.push(3);
    for(const i of list)for(const h of headers[i].headers)res.setHeader(h.key,h.value);
    const data=await readFile(file);
    res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream');
    if(path==='/studio/photo.json'){
      const tag='"'+data.toString('base64')+'"';
      res.setHeader('ETag',tag);
      if(req.headers['if-none-match']===tag){res.writeHead(304);return res.end();}
    }
    res.end(data);
  }catch{res.writeHead(404);res.end('Not found');}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/studio/'));
