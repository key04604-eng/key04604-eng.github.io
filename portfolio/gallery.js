// Images, chapter anchors, and the native disclosure also work without scripts.
(() => {
  const menu = document.querySelector('.chapters');
  const bar = document.querySelector('.project-bar');
  const pages = [...document.querySelectorAll('.gallery .photo')];
  const chapters = [...menu.querySelectorAll('a')];
  const count = menu.querySelector('.position');
  const summary = menu.querySelector('summary');
  const starts = chapters.map(link => pages.indexOf(document.getElementById(link.hash.slice(1))));
  let jump = -1;
  let current = -1;
  let active;
  let pending = false;
  function update() {
    pending = false;
    const top = bar.offsetHeight;
    const line = top + Math.min(64, (window.innerHeight - top) * .15);
    const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    // Short final sections may share a scroll position. Honor the chosen anchor there.
    let index;
    if (bottom) {
      index = jump >= 0 && pages[jump].getBoundingClientRect().top >= top - 2 ? jump : pages.length - 1;
    } else {
      jump = -1;
      index = Math.max(0, pages.findLastIndex(p => p.getBoundingClientRect().top <= line));
    }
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
    const link = e.target.closest('a');
    if (link && menu.contains(link)) {
      jump = starts[chapters.indexOf(link)];
      schedule();
    }
    if (!menu.contains(e.target) || link) menu.open = false;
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
  function syncAnchor() {
    jump = pages.indexOf(document.getElementById(location.hash.slice(1)));
    schedule();
  }
  window.addEventListener('hashchange', syncAnchor);
  window.addEventListener('pageshow', syncAnchor);
  syncAnchor();
})();
