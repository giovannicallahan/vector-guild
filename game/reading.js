/* Answer positioning shared by the WebView (resized by the keyboard) and
   browsers where the keyboard reduces only the visible viewport. */
(function (root) {
  'use strict';
  const doc = root.document;

  // Prefer the whole group and prompt. For a long question keep the active
  // label, input and adjacent controls in view, leaving the rest scrollable.
  function correction(top, bottom, field, label, group, prompt, action, reveal) {
    const room = bottom - top;
    if (room <= 0) return 0;
    let a = field.top, b = field.bottom;
    if (label && b - label.top <= room) a = label.top;
    if (group && group.bottom - group.top <= room) {
      a = group.top;
      b = group.bottom;
    }
    // After a wrong answer, fit the newly offered help with the field first.
    if (reveal && reveal.bottom > b && reveal.bottom - a <= room) b = reveal.bottom;
    if (prompt && prompt.top <= a && b - prompt.top <= room) a = prompt.top;
    if (action && action.bottom > b && action.bottom - a <= room) b = action.bottom;
    if (b > bottom) return Math.ceil(b - bottom);
    if (a < top) return Math.floor(a - top);
    return 0;
  }

  // Move only to a newly requested question. Ordinary grading leaves the
  // viewport alone. A step can be inside the home scroller or a long lesson.
  function start(element) {
    if (!element) return;
    element.setAttribute('tabindex','-1');
    element.focus({preventScroll:true});
    element.scrollIntoView({block:'start',behavior:'instant'});
  }
  const vp = root.visualViewport;
  // Hash navigation and replacing a mission leave the browser's visual
  // viewport intact. Constrain it just for the first paint of a new screen,
  // then restore the page's own viewport (including keyboard and inset rules).
  let restoreViewport;
  function resetZoom() {
    if (restoreViewport || !(vp?.scale > 1.01)) return;
    const meta = doc?.querySelector('meta[name="viewport"]');
    if (!meta) return;
    const original = meta.content;
    const fitted = original + ',maximum-scale=1';
    // Chromium applies both the limit and its removal on layout. Closing
    // a dialog may only repaint, so measure an empty, out-of-flow element
    // without changing the map width or the player's scroll position.
    const probe = doc.createElement('span');
    probe.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:1px';
    function apply(content) {
      meta.content = content;
      doc.body.appendChild(probe);
      void probe.offsetWidth;
      probe.remove();
    }
    apply(fitted);
    const restore = () => {
      if (restoreViewport !== restore) return;
      if (meta.content === fitted) apply(original);
      restoreViewport = null;
    };
    restoreViewport = restore;
    root.requestAnimationFrame(() => root.requestAnimationFrame(restore));
  }
  root.VGReading = {correction, start, resetZoom, fitAnswer:schedule};
  if (!doc) return;
  root.addEventListener('pagehide', () => restoreViewport?.());
  // Back can restore the previous entry's scale after popstate returns.
  const afterHistory = () => root.requestAnimationFrame(resetZoom);
  root.addEventListener('popstate', afterHistory);
  root.addEventListener('pageshow', e => {
    if (e.persisted || root.performance?.getEntriesByType?.('navigation')[0]?.type === 'back_forward') afterHistory();
  });
  // Dialogs are also screens (flight log, settings, missions). Do not
  // mistake expanding a details element or focusing an answer for navigation.
  if (root.MutationObserver) {
    new root.MutationObserver(changes => {
      if (changes.some(change => change.target.tagName === 'DIALOG')) resetZoom();
    }).observe(doc, {subtree:true, attributes:true, attributeFilter:['open']});
  }
  const bounds = el => el?.getBoundingClientRect();
  const editable = el => el?.matches?.('.answer-grid input, .vgd-input, .vector-edit input, .tool-form input') && !el.readOnly && !el.disabled;
  const siblings = el => Array.from((el.closest('#skip-list') || el.closest('.answer-grid'))?.querySelectorAll('input') || []).filter(editable);
  let frame = 0, timer = 0;

  function fit() {
    frame = 0;
    const input = doc.activeElement;
    if (!editable(input) || !input.isConnected) return;
    const dialog = input.closest('dialog');
    const scroller = dialog || input.closest('.vgh-scroll') || doc.scrollingElement;
    const panel = input.closest('.guided-panel,.mission-panel,.vgd-body,.tool-form');
    const group = input.closest('.answer-grid,.vgd-field');
    const label = input.labels?.[0];
    const height = vp?.height || root.innerHeight;
    // Only collapse decorative station art if it would crowd out the numbers.
    if (dialog) dialog.classList.toggle('mc-short-entry',height < 465 && root.innerWidth < 700);
    const rect = bounds(input);
    const edge = scroller === doc.scrollingElement ? null : bounds(scroller);
    const header = dialog?.querySelector('.modal-head');
    const offset = vp?.offsetTop || 0;
    const ceiling = Math.max(offset, edge?.top || 0,
      header && root.getComputedStyle(header).position==='sticky' ? bounds(header).bottom : 0);
    const floor = Math.min(offset + height, edge?.bottom ?? Infinity);
    const pad = floor - ceiling > 150 ? 12 : 3;
    const sibling = group?.previousElementSibling;
    const prompt = sibling?.matches('p') ? sibling : panel?.querySelector(':scope > .mc-shipment,:scope > .mc-sim,:scope > p');
    const action = panel?.querySelector('.modal-actions button,.vgd-actions button');
    const reveal = panel?.querySelector('.reveal:not([hidden])');
    const dy = correction(ceiling + pad, floor - pad, rect, bounds(label), bounds(group), bounds(prompt), bounds(action), bounds(reveal));
    if (dy) scroller.scrollBy({top:dy,behavior:'instant'});
    // Resizing can move an input even when no scrolling was needed.
    root.VGSignKey?.place?.();
  }
  function schedule() {
    if (!editable(doc.activeElement)) return;
    if (!frame) frame = root.requestAnimationFrame(fit);
    // Some keyboards finish their own focus scroll after the last resize.
    clearTimeout(timer);
    timer = setTimeout(fit, 240);
  }
  function resize() {
    // The native wrapper already insets its WebView. Only compensate for
    // a browser keyboard overlay when it actually covers part of the page.
    if ((vp?.height || root.innerHeight) >= 465) doc.querySelector('dialog.mc-short-entry')?.classList.remove('mc-short-entry');
    const overlay = vp && vp.scale === 1 && root.innerHeight - vp.height > 75;
    const style = doc.documentElement.style;
    if (overlay) {
      style.setProperty('--mc-visible-height',vp.height+'px');
      style.setProperty('--mc-visible-top',vp.offsetTop+'px');
    } else {
      style.removeProperty('--mc-visible-height');
      style.removeProperty('--mc-visible-top');
    }
    schedule();
  }
  doc.addEventListener('focusin', e => {
    const el = e.target;
    if (!editable(el)) return;
    const fields = siblings(el);
    el.setAttribute('enterkeyhint', fields.indexOf(el) < fields.length-1 ? 'next' : 'done');
    schedule();
  });
  doc.addEventListener('focusout', e => {
    const dialog = e.target.closest?.('dialog.mc-short-entry');
    if (dialog) setTimeout(() => {
      if (!editable(doc.activeElement)) dialog.classList.remove('mc-short-entry');
    }, 260);
  });
  doc.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || e.defaultPrevented || e.isComposing || !editable(e.target) || !e.target.closest('.answer-grid')) return;
    e.preventDefault();
    const fields = siblings(e.target), next = fields[fields.indexOf(e.target)+1];
    if (next) next.focus({preventScroll:true});
    else e.target.blur();
  });
  // Never pull an answer back into view while the player scrolls to read.
  const cancel = () => {
    clearTimeout(timer);
    if (frame) root.cancelAnimationFrame(frame);
    frame = 0;
  };
  doc.addEventListener('touchmove',cancel,{passive:true});
  doc.addEventListener('wheel',cancel,{passive:true});
  root.addEventListener('resize',resize);
  vp?.addEventListener('resize',resize);
  vp?.addEventListener('scroll',()=>{
    if (doc.documentElement.style.getPropertyValue('--mc-visible-height'))
      doc.documentElement.style.setProperty('--mc-visible-top',vp.offsetTop+'px');
  });
})(typeof window !== 'undefined' ? window : globalThis);
