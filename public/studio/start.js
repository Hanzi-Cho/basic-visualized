// Make missing build assets or a blocked module recoverable on static hosts.
import('./studio.js').catch(error=>{
  console.error(error);
  document.getElementById('progress').textContent='실습 모듈을 불러오지 못했습니다. 연결을 확인하고 다시 여세요. 로컬에서는 npm ci --ignore-scripts 후 npm run dev를 실행하세요.';
  document.getElementById('meter').hidden=true;
  document.getElementById('recovery').hidden=false;
  document.getElementById('wipe').hidden=true;
  document.getElementById('retry').onclick=()=>location.reload();
});
