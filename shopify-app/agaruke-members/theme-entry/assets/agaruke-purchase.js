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
// 既存タグは複数イベントをまとめて送る。画面遷移では次のページで1回だけ渡す。
// 保存するのは同意済みの同一タブ内のイベント名と商品・一覧のパス、有効時刻だけ。
const tapKey = 'ag:next-tap';
const tapName = /^ag_(?:hero_tap|photo_tap|title_tap|catalog_tap|(?:table|bundle)_[135])$/;
function analyticsAllowed() {
  if (window.Shopify?.designMode) return false;
  const allowed = window.Shopify?.customerPrivacy?.analyticsProcessingAllowed?.();
  if (typeof allowed === 'boolean') return allowed;
  const consent = window.dataLayer?.findLast?.(row => row?.[0] === 'consent' && row[2]?.analytics_storage);
  return consent?.[2].analytics_storage === 'granted';
}
function receiveTap(attempts = 20) {
  try {
    const raw = window.sessionStorage?.getItem(tapKey);
    if (!raw) return;
    const { name, path, expires } = JSON.parse(raw);
    if (path === window.location.pathname && tapName.test(name) && expires > Date.now()) {
      if (!analyticsAllowed() && attempts > 0) {
        setTimeout(() => receiveTap(attempts - 1), 250);
        return;
      }
      window.sessionStorage.removeItem(tapKey);
      if (analyticsAllowed()) measure(name);
    } else {
      window.sessionStorage.removeItem(tapKey);
    }
  } catch { /* ストレージ制限時も商品表示は継続する。 */ }
}
if (document.prerendering) document.addEventListener('prerenderingchange', () => receiveTap(), {once:true});
else receiveTap();
document.addEventListener('click', event => {
  const link = event.target.closest?.('a[data-ag-event]');
  if (!link || event.defaultPrevented || !tapName.test(link.dataset.agEvent)) return;
  const name = link.dataset.agEvent;
  if (analyticsAllowed() && link.origin === window.location.origin && !link.target &&
      !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey &&
      /\/(products|collections)\//.test(link.pathname)) {
    try {
      window.sessionStorage.setItem(tapKey, JSON.stringify({
        name, path: link.pathname, expires: Date.now() + 30000
      }));
      return;
    } catch { /* 利用不可の場合は現在のページから送る。 */ }
  }
  measure(name);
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

const menu = document.getElementById('meal-menu');
if (menu && info) {
  const description = info.querySelector('.product__description');
  const purchase = info.querySelector('.product-form__buttons')?.closest('product-form');
  const title = info.querySelector('h1');
  if (title) title.textContent = title.textContent.replace('（3セット・9食）','（全9食）').replace('（5セット・15食）','（全15食）').replace(/お試し3種セット$/, 'お試し3種セット（全3食）');
  if (purchase) purchase.after(menu.content.cloneNode(true));
  else description?.after(menu.content.cloneNode(true));
}
if (document.documentElement?.lang?.startsWith('ja')) {
  const mealTitle = text => text.replace(/（3セット・9食）/g, '（全9食）').replace(/（5セット・15食）/g, '（全15食）');
  document.title = mealTitle(document.title);
  const formatMeals = root => root.querySelectorAll('.card__heading a, .cart-item__name, .cart-notification-product__name').forEach(el => {
    for (const node of el.childNodes) {
      if (node.nodeType === 3 && node.textContent.includes('セット・')) node.textContent = mealTitle(node.textContent);
    }
  });
  formatMeals(document);
  document.querySelectorAll('product-recommendations, cart-drawer, cart-items, cart-notification').forEach(root => {
    new MutationObserver(() => formatMeals(root)).observe(root, { childList:true, subtree:true });
  });
}
