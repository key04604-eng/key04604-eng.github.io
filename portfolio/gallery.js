// Images, chapter anchors, and the native disclosure also work without scripts.
(() => {
  const menu = document.querySelector('.chapters');
  const bar = document.querySelector('.project-bar');
  const pages = [...document.querySelectorAll('.gallery .photo')];
  const chapters = [...menu.querySelectorAll('a')];
  const count = menu.querySelector('.position');
  const summary = menu.querySelector('summary');
  const starts = chapters.map(link => pages.indexOf(document.getElementById(link.hash.slice(1))));
  let current = -1;
  let active;
  let pending = false;
  function update() {
    pending = false;
    const line = bar.offsetHeight + (window.innerHeight - bar.offsetHeight) * 0.35;
    const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const index = bottom ? pages.length - 1 : Math.max(0, pages.findLastIndex(p => p.getBoundingClientRect().top <= line));
    if (current === index) return;
    current = index;
    count.textContent = (index + 1) + ' / ' + pages.length;
    const chapter = chapters[starts.findLastIndex(start => start <= index)];
    if (chapter !== active) {
      active?.removeAttribute('aria-current');
      chapter?.setAttribute('aria-current','location');
      active = chapter;
    }
  }
  function schedule() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(update);
    }
  }
  document.addEventListener('click', e => {
    if (!menu.contains(e.target) || e.target.closest('a')) menu.open = false;
  });
  document.addEventListener('focusin', e => {
    if (!menu.contains(e.target)) menu.open = false;
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.open) {
      menu.open = false;
      summary.focus();
    }
  });
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', schedule);
  update();
})();
