const english = document.documentElement.lang.startsWith('en');
const hero = document.querySelector('.ag-hero-cta[href="#ag-products"]');
const trial = document.querySelector('.ag-set-option-first');
if (hero && trial && hero.querySelector('span')) {
  hero.querySelector('span').textContent = english ? 'See the 3-meal set' : 'お試し3食セットを見る';
  const target = trial.closest('.ag-set-copy') || trial;
  target.id ||= 'ag-trial-set';
  hero.hash = target.id;
}

const selector = '[id^="MainProduct-"] button.product-form__submit[name="add"]';
const original = document.querySelector(selector);
if (original) {
  const dock = document.createElement('div');
  dock.className = 'ag-purchase-dock';
  const button = document.createElement('button');
  button.className = 'button button--full-width button--primary';
  button.type = 'button';
  dock.append(button);
  document.body.append(dock);
  const update = () => {
    const source = document.querySelector(selector);
    dock.hidden = !source || !source.getClientRects().length ||
      source.getBoundingClientRect().top < window.innerHeight;
    if (!source) return;
    button.disabled = source.disabled || source.getAttribute('aria-disabled') === 'true';
    const label = source.querySelector('span')?.textContent.trim() ||
      (english ? 'Add to cart' : 'カートに追加する');
    if (button.textContent !== label) button.textContent = label;
  };
  button.addEventListener('click', () => {
    update();
    if (!button.disabled && !dock.hidden) document.querySelector(selector).click();
  });
  new MutationObserver(update).observe(original.closest('product-info') || original, {
    attributes: true, attributeFilter: ['disabled','aria-disabled'], childList: true, subtree: true
  });
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('pageshow', update);
  update();
}
