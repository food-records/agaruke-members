// Google & YouTube の既存タグだけを使用。購入・商品閲覧の標準イベントは送らない。
function measure(name, attempts = 20) {
  if (window.Shopify?.designMode || window.Shopify?.customerPrivacy?.analyticsProcessingAllowed?.() === false) return;
  // 商品タイトルがタグより先に表示された場合だけ短時間待つ。遷移は止めない。
  if (typeof window.gtag === 'function' && window.dataLayer?.some(row => row?.[0] === 'config')) {
    window.gtag('event', name, { transport_type: 'beacon' });
  } else if (attempts > 0) {
    setTimeout(() => measure(name, attempts - 1), 250);
  }
}
document.addEventListener('click', event => {
  const link = event.target.closest?.('a[data-ag-event]');
  if (link && !event.defaultPrevented) measure(link.dataset.agEvent);
});
function recordVisible(element, name) {
  if (!element || !window.IntersectionObserver) return;
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= 0.5)) return;
    observer.disconnect();
    measure(name);
  }, { threshold: 0.5 });
  observer.observe(element);
}
recordVisible(document.querySelector('.ag-set-option-first'), 'ag_table_visible');
const choices = document.getElementById('ag-set-choices');
const info = document.querySelector('[id^="ProductInfo-"]');
if (choices && info) {
  const price = info.querySelector('.product__tax') || info.querySelector('[id^="price-"]');
  if (price) price.after(choices.content.cloneNode(true));
  recordVisible(info.querySelector('.product__title'), 'ag_set_visible');
}
function updateOffers(status) {
  const hide = status === 'used' || status === 'expired' || Date.now() >= Date.parse('2027-01-31T15:00:00Z');
  document.querySelectorAll('[data-ag-offer]').forEach(el => { el.hidden = hide; });
}
window.addEventListener('agaruke:launch-coupon-state', e => updateOffers(e.detail.state));
window.addEventListener('pageshow', () => updateOffers(window.agarukeCoupons?.launchStatus?.()));
updateOffers(window.agarukeCoupons?.launchStatus?.());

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
