import type { ReactElement } from 'react'

/**
 * v2.11.0 (Nish's feedback of 2 Dec 2026): the phone menu opens one section at a
 * time. Tapping Get to Know Us, Services or New Patients & Offers closes any
 * other open section and scrolls the one just opened to the top of the menu,
 * so its items are in view. The page's own script still opens and closes the
 * section; this runs just after it. The layout part (no small scroll boxes
 * inside the menu, room above the Call and Book Online bar) is in
 * public/styles/mobile-fixes.css.
 */
const SCRIPT = `(function(){
  var menu = document.getElementById('mobileMenu');
  if (!menu) return;
  var buttons = Array.prototype.slice.call(menu.querySelectorAll('.mm-services'));
  var panelOf = function (b) { return document.getElementById(b.getAttribute('data-panel') || ''); };
  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      setTimeout(function () {
        var panel = panelOf(btn);
        if (!panel || !panel.classList.contains('open')) return;
        buttons.forEach(function (other) {
          if (other === btn) return;
          var p = panelOf(other);
          if (p && p.classList.contains('open')) { p.classList.remove('open'); other.setAttribute('aria-expanded', 'false'); }
        });
        var head = document.getElementById('header');
        var clear = (head ? head.getBoundingClientRect().bottom : 84) + 10;
        var top = btn.getBoundingClientRect().top - menu.getBoundingClientRect().top + menu.scrollTop - clear;
        var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        try { menu.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' }); } catch (e) { menu.scrollTop = Math.max(0, top); }
      }, 0);
    });
  });
})();`

export default function MenuAssist(): ReactElement {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
}
