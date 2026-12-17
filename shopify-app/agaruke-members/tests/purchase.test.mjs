import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read = path => readFileSync(new URL('../theme-entry/' + path, import.meta.url), 'utf8');
function setup(allowed = true) {
  const handlers = {}, hits = [], timers = [], offer = {};
  const on = (name, fn) => { handlers[name] = fn; };
  const window = {
    addEventListener: on, Shopify: {customerPrivacy: {analyticsProcessingAllowed: () => allowed}},
    gtag: (...args) => hits.push(args), dataLayer: [['config', 'existing']]
  };
  const document = {
    addEventListener: on, querySelector: () => null, getElementById: () => null,
    querySelectorAll: () => [offer]
  };
  vm.runInNewContext(read('assets/agaruke-purchase.js'), {
    window, document, setTimeout: fn => timers.push(fn),
    Date: {now: () => Date.parse('2026-12-17'), parse: Date.parse}
  });
  const tap = (name, defaultPrevented = false) => handlers.click({
    target: {closest: () => ({dataset: {agEvent: name}})}, defaultPrevented
  });
  return {window, handlers, hits, tap, timers, offer};
}
test('既存タグで操作だけを計測し、キャンセルされたリンクは除外', () => {
  const {tap, hits} = setup();
  tap('ag_hero_tap'); tap('ag_table_1', true); tap('ag_bundle_3');
  assert.deepEqual(hits.map(h => h.slice(0,2)), [['event','ag_hero_tap'],['event','ag_bundle_3']]);
});
test('分析への同意がないときは送信しない', () => {
  const {tap,hits} = setup(false);
  tap('ag_photo_tap');
  assert.equal(hits.length, 0);
});
test('タグの初期化に遅れがあっても同じイベントを重複送信しない', () => {
  const {tap, window, hits, timers} = setup();
  window.dataLayer = [];
  tap('ag_title_tap');
  assert.equal(hits.length,0);
  window.dataLayer.push(['config','existing']);
  timers.shift()();
  assert.equal(hits.length,1);
  assert.equal(timers.length,0);
});
test('使用済み・期限切れでは初回価格を非表示にする', () => {
  const {handlers, offer} = setup();
  assert.equal(offer.hidden,false);
  for (const state of ['used','expired','guest']) {
    handlers['agaruke:launch-coupon-state']({detail:{state}});
    assert.equal(offer.hidden,state !== 'guest');
  }
});
