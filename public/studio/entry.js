// Keep the terminal in a separate, cross-origin isolated document.
const button=document.querySelector('#launch-studio');
function route(){
  const [,subject,lesson]=location.hash.split('/');
  let tab=({linux:'shell',testing:'test',jenkins:'test',database:'sql',network:'http'})[subject]||'git';
  if(subject==='cases'&&lesson==='preview')tab='test';
  if(subject==='git'&&lesson==='merge') tab='merge';
  button.href='./studio/?lab='+tab+'&back='+encodeURIComponent(location.hash);
}
addEventListener('hashchange',route);
route();
