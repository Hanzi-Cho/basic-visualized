import {Terminal} from './vendor/xterm.mjs';
import {FitAddon} from './vendor/fit.mjs';
import {cwd} from './runtime.js';
import {shellEnv} from './project.js';

export async function startTerminal(kernel,onPrompt){
  const screen=document.getElementById('screen');
  const xterm=new Terminal({
    allowProposedApi:true,scrollback:3000,cursorBlink:true,cursorStyle:'bar',
    fontFamily:'Consolas, "Liberation Mono", monospace',fontSize:14,lineHeight:1.26,
    theme:{background:'#11141b',foreground:'#e5e8f4',cursor:'#b5a2ff',green:'#66e1ad',red:'#ff828d',
      blue:'#92bfff',yellow:'#f2cb84',brightGreen:'#7deebb',brightRed:'#ff9fa2',selectionBackground:'#474065'}
  });
  const fit=new FitAddon();
  xterm.loadAddon(fit);xterm.open(screen);
  let tty,atPrompt=false,active=true,commandPending=false;
  const dimensions=()=>{
    if(screen.clientWidth<50||screen.clientHeight<50)return;
    fit.fit();
    tty?.resize(xterm.cols,xterm.rows);
  };
  const observer=new ResizeObserver(dimensions);
  observer.observe(screen);
  dimensions();
  xterm.parser.registerOscHandler(777,info=>{
    if(/^ready;\d+$/.test(info)){
      atPrompt=true;
      const userCommand=commandPending;
      commandPending=false;
      onPrompt(Number(info.slice(6)),userCommand);
    }
    return true;
  });
  xterm.onData(data=>{
    if(!tty||!active)return;
    if(data.includes('\r')||data.includes('\x03')){
      atPrompt=false;commandPending=true;
    }
    tty.write(data);
  });
  xterm.attachCustomKeyEventHandler(e=>{
    if(e.ctrlKey&&e.key==='c'&&xterm.hasSelection()){
      if(e.type==='keydown')navigator.clipboard?.writeText(xterm.getSelection()).catch(()=>{});
      return false;
    }
    return true;
  });
  async function start(){
    xterm.writeln('\x1b[38;5;147mBash\x1b[0m  /home/photo   \x1b[90m↑ 이전 명령   Tab 자동 완성\x1b[0m');
    tty=await kernel.openTerminal(['bash','--noprofile','--norc','-i'],{
      cwd,env:shellEnv,cols:xterm.cols,rows:xterm.rows,onData:data=>xterm.write(data)
    });
    tty.ended.then(()=>{
      if(active){atPrompt=false;commandPending=true;return start();}
    }).catch(error=>{if(active)xterm.writeln('셸 종료 · '+error.message);});
    dimensions();
  }
  await start();
  return {
    focus:()=>xterm.focus(),
    insert(command,enter=false){
      if(!atPrompt)throw Error('명령 실행이 끝나면 다시 시도하세요. Ctrl C로 중단할 수 있습니다.');
      xterm.focus();
      if(enter){atPrompt=false;commandPending=true;}
      tty.write('\x15'+command+(enter?'\r':''));
    },
    interrupt(){commandPending=true;tty.write('\x03');xterm.focus();},
    clear(){xterm.clear();xterm.focus();},
    close(){active=false;observer.disconnect();tty.close();xterm.dispose();}
  };
}
