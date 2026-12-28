// Fixed same-origin endpoints. No user URL, credentials, redirects or VM network adapter.
export const requests=[
  {method:'GET',url:'photo.json'},
  {method:'HEAD',url:'photo.json'},
  {method:'GET',url:'photo.json',conditional:true},
  {method:'GET',url:'missing-photo.json'}
];
let etag;
export async function request(i){
  const {url,method,conditional}=requests[i];
  if(conditional&&!etag)return '먼저 GET으로 photo.json을 읽어 ETag를 확인하세요. 서버가 ETag를 주지 않으면 조건부 요청을 만들 수 없습니다.';
  const headers=conditional?{'If-None-Match':etag}:{};
  const start=performance.now();
  const response=await fetch('/studio/'+url,{method,headers,cache:'no-store',credentials:'omit',redirect:'error'});
  const body=await response.text();
  const duration=performance.now()-start;
  if(url==='photo.json'&&response.status===200)etag=response.headers.get('etag');
  const lines=[method+' /studio/'+url];
  if(conditional)lines.push('If-None-Match: '+headers['If-None-Match']);
  lines.push('','HTTP '+response.status+' '+response.statusText+' · '+duration.toFixed(1)+' ms');
  for(const key of ['content-type','etag','cache-control']){
    if(response.headers.has(key))lines.push(key+': '+response.headers.get(key));
  }
  lines.push('',body?body.slice(0,400):'(본문 없음)');
  return lines.join('\n');
}
