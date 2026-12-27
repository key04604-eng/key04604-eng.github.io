import {client,verifyOwner} from './publish.js?v=5';

const key=document.getElementById('key');
const enter=document.getElementById('enter');
const problem=document.getElementById('problem');

async function unlock(){
  if(enter.disabled)return;
  enter.disabled=key.disabled=true;
  problem.textContent='正在向 GitHub 確認身分…';
  try{
    const session=client(key.value.trim());
    key.value='';
    await verifyOwner(session);
    const {openEditor}=await import('./editor.js?v=5');
    const workspace=document.getElementById('workspace').content;
    document.body.replaceChildren(workspace);
    await openEditor(session);
  }catch(err){
    if(!key.isConnected){
      document.body.replaceChildren('編輯器載入失敗，請重新整理。');
      return;
    }
    problem.textContent=err.name==='TimeoutError'||err instanceof TypeError
      ?'連線未完成，請確認網路後重試。':err.message;
    key.value='';
    enter.disabled=key.disabled=false;
    key.focus();
  }
}

// Local drafts and the editor are initialized only after GitHub identifies the owner.
if(self!==top || location.origin!=='https://key04604-eng.github.io'){
  document.body.replaceChildren('請從個人網站的後台網址開啟。');
}else{
  key.value='';
  enter.disabled=false;
  enter.onclick=unlock;
  key.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)unlock()};
  window.addEventListener('pagehide',e=>{
    key.value='';
    if(e.persisted)document.documentElement.hidden=true;
  });
  window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
}
