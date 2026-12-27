// Keep the anchor as a fallback for browsers without dialogs and modified clicks.
(() => {
  const links = [...document.querySelectorAll('.essay-body a.photo')];
  if (!links.length || !window.HTMLDialogElement?.prototype.showModal) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'viewer';
  dialog.setAttribute('aria-label', '圖片檢視');
  dialog.innerHTML = `<div class="viewer-bar">
    <button type="button" aria-label="上一張">←</button>
    <span aria-live="polite"></span>
    <button type="button" aria-label="下一張">→</button>
    <a target="_blank" rel="noopener noreferrer"></a>
    <button type="button" autofocus>關閉</button>
  </div><div class="viewer-content"><img alt=""></div>`;
  const [prev,next,close] = dialog.querySelectorAll('button');
  const image = dialog.querySelector('img');
  const area = image.parentElement;
  const sourceLink = dialog.querySelector('a');
  const project = links[0].closest('[data-behance]')?.dataset.behance;
  const behance = project?.startsWith('https://www.behance.net/gallery/') ? project : '';
  sourceLink.textContent = behance ? '從 Behance 查看 ↗' : '開啟原圖 ↗';
  const counter = dialog.querySelector('span');
  let idx = 0, origin;
  // Opt in to a visible, keyboard-accessible zoom control on portfolio pages.
  let zoom;
  if (links[0].closest('[data-zoom-control]')) {
    zoom = document.createElement('button');
    zoom.type = 'button';
    zoom.textContent = '放大';
    zoom.onclick = () => toggleZoom(.5, .5);
    sourceLink.before(zoom);
  }
  function show(index) {
    idx=(index+links.length)%links.length;
    const a=links[idx];
    image.alt=a.querySelector('img').alt;
    image.src=a.href;
    sourceLink.href=behance || a.href;
    counter.textContent=(idx+1)+' / '+links.length;
    area.classList.remove('zoomed');
    if (zoom) zoom.textContent='放大';
    area.scrollTop=area.scrollLeft=0;
  }
  prev.hidden=next.hidden=links.length<2;
  prev.onclick=()=>show(idx-1);
  next.onclick=()=>show(idx+1);
  close.onclick=()=>dialog.close();
  dialog.onkeydown=e=>{
    if(e.key==='ArrowLeft')show(idx-1);
    if(e.key==='ArrowRight')show(idx+1);
  };
  dialog.onclick=e=>{if(e.target===dialog||e.target===area)dialog.close()};
  dialog.onclose=()=>{
    document.documentElement.classList.remove('viewing');
    origin?.focus({preventScroll:true});
    image.removeAttribute('src');
  };
  function toggleZoom(x,y) {
    const enlarged=area.classList.toggle('zoomed');
    if(zoom) zoom.textContent=enlarged ? '縮小' : '放大';
    if(enlarged){
      area.scrollLeft=x*image.clientWidth-area.clientWidth/2;
      area.scrollTop=y*image.clientHeight-area.clientHeight/2;
    }
  }
  image.onclick=e=>{
    const rect=image.getBoundingClientRect();
    toggleZoom((e.clientX-rect.x)/rect.width,(e.clientY-rect.y)/rect.height);
  };
  document.body.append(dialog);
  for (const [index,link] of links.entries()){
    link.setAttribute('aria-haspopup','dialog');
    link.setAttribute('aria-label','放大圖片 · '+(link.querySelector('img').alt||'第 '+(index+1)+' 張'));
    link.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
      e.preventDefault();
      origin=link;
      show(index);
      document.documentElement.classList.add('viewing');
      dialog.showModal();
    });
  }
})();
