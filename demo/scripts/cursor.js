// Injected into every page — adds a visible purple cursor + click ripple.
// Returns a string of JS evaluated with page.evaluate().
module.exports = `(function () {
  if (document.getElementById('__dc')) return;
  const s = document.createElement('style');
  s.textContent = \`
    #__dc {
      position: fixed; width: 20px; height: 20px; border-radius: 50%;
      background: rgba(124,58,237,.9); border: 2px solid #fff;
      box-shadow: 0 0 0 1.5px rgba(124,58,237,.4), 0 2px 8px rgba(0,0,0,.25);
      pointer-events: none; z-index: 2147483647;
      left: 0; top: 0; transform: translate(-50%,-50%);
      transition: width .08s, height .08s, background .08s;
    }
    #__dc.down { width: 14px; height: 14px; background: rgba(91,33,182,.95); }
    .dc-ripple {
      position: fixed; border-radius: 50%;
      border: 2px solid rgba(124,58,237,.55);
      pointer-events: none; z-index: 2147483646;
      transform: translate(-50%,-50%);
      animation: dc-rip .55s ease-out forwards;
    }
    @keyframes dc-rip {
      from { width: 10px; height: 10px; opacity: 1; }
      to   { width: 54px; height: 54px; opacity: 0; }
    }
  \`;
  document.head.appendChild(s);
  const el = document.createElement('div');
  el.id = '__dc';
  document.body.appendChild(el);
  let cx = 960, cy = 540;
  document.addEventListener('mousemove', e => {
    cx = e.clientX; cy = e.clientY;
    el.style.left = cx + 'px'; el.style.top = cy + 'px';
  }, { passive: true });
  document.addEventListener('mousedown', () => el.classList.add('down'));
  document.addEventListener('mouseup', () => {
    el.classList.remove('down');
    const r = document.createElement('div');
    r.className = 'dc-ripple';
    r.style.left = cx + 'px'; r.style.top = cy + 'px';
    document.body.appendChild(r);
    setTimeout(() => r.remove(), 650);
  });
})();`;
