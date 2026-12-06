/**
 * Guidelines / A11y live helpers — width stretch, 200% type, rapid-click counter.
 */
function page(): HTMLElement | null {
  return document.getElementById('page-buttons');
}

function wireWidthStretch(): void {
  const sw = document.getElementById('btn-guide-width-stretch') as
    | (HTMLElement & { selected?: boolean })
    | null;
  const target = document.getElementById('btn-guide-width-target');
  const stage = document.querySelector('.btn-guide-width-stage-inner') as HTMLElement | null;
  if (!sw || !target || sw.dataset.wired === '1') return;
  sw.dataset.wired = '1';

  const apply = (on: boolean): void => {
    if (stage) stage.classList.toggle('btn-guide-width-stage-inner--stretch', on);
    /* Prefer real API (`block`) so the painted surface stretches, not only the host */
    target.toggleAttribute('block', on);
    target.style.width = '';
    target.style.maxWidth = '';
  };

  sw.addEventListener('k3-change', ((e: Event) => {
    const selected = (e as CustomEvent<{ selected?: boolean }>).detail?.selected;
    apply(!!(selected ?? (sw as { selected?: boolean }).selected));
  }) as EventListener);
  apply(!!(sw as { selected?: boolean }).selected || sw.hasAttribute('selected'));
}

function wireTextScale(): void {
  const sw = document.getElementById('btn-a11y-text-scale') as
    | (HTMLElement & { selected?: boolean })
    | null;
  const stage = document.getElementById('btn-a11y-text-scale-stage');
  if (!sw || !stage || sw.dataset.wired === '1') return;
  sw.dataset.wired = '1';

  const apply = (on: boolean): void => {
    stage.classList.toggle('btn-a11y-text-scale--on', on);
  };

  sw.addEventListener('k3-change', ((e: Event) => {
    const selected = (e as CustomEvent<{ selected?: boolean }>).detail?.selected;
    apply(!!(selected ?? (sw as { selected?: boolean }).selected));
  }) as EventListener);
  apply(!!(sw as { selected?: boolean }).selected || sw.hasAttribute('selected'));
}

function wireRapidClicks(): void {
  const btn = document.getElementById('btn-a11y-rapid-target');
  const countEl = document.getElementById('btn-a11y-rapid-count');
  if (!btn || !countEl || btn.dataset.wired === '1') return;
  btn.dataset.wired = '1';
  let n = 0;
  btn.addEventListener('k3-click', () => {
    n += 1;
    countEl.textContent = String(n);
  });
}

/** Wire guidelines + a11y interactive demos (idempotent). */
export function wireButtonsGuidelinesLive(): void {
  if (!page()) return;
  wireWidthStretch();
  wireTextScale();
  wireRapidClicks();
}
