import {test} from 'node:test';
import assert from 'node:assert/strict';
import {couponTitle,couponChange,couponSummary,benefitBanner} from '../theme-entry/assets/agaruke-coupons.js';
test('selected code is replaced or fully removed without changing cart items or member attributes',async()=>{
 const patch=await couponChange('AM'+'a'.repeat(64),'EC 200円OFFクーポン');
 assert.equal(patch.discount,'AM'+'a'.repeat(64));assert.equal(patch.attributes._agaruke_coupon_hash.length,64);
 assert.deepEqual(Object.keys(patch).sort(),['attributes','discount']);
 assert.equal(patch.items,undefined);assert.equal(patch.attributes._agaruke_purchase,undefined);
 assert.deepEqual(await couponChange(''),{discount:'',attributes:{_agaruke_coupon_label:'',_agaruke_coupon_hash:''}});
});
test('status uses Shopify applicability, distinguishes unmet requirements and never displays serial codes',()=>{
 const code='AM'+'a'.repeat(64);
 assert.deepEqual(couponSummary({discount_codes:[]}),{selected:false,text:'クーポン未選択'});
 assert.match(couponSummary({discount_codes:[{code,applicable:false}]},'EC 200円OFFクーポン').text,/200円OFF.*利用できません/);
 const cart={discount_codes:[{code,applicable:true}],cart_level_discount_applications:[{type:'discount_code',total_allocated_amount:20000}]};
 const text=couponSummary(cart).text;assert.equal(text,'EC 200円OFFクーポン 適用中');assert.ok(!text.includes(code));
 assert.equal(couponTitle('AGARUKE500'),'AGARUKEオープン記念！500円OFF');
 assert.equal(couponTitle('AMTEST'+'A'.repeat(32)),'テスト 500円OFFクーポン');
});

test('an old ineligible code never masks the actually applicable code',()=>{
 const cart={discount_codes:[{code:'AM'+'a'.repeat(64),applicable:false},{code:'AGARUKE500',applicable:true}],cart_level_discount_applications:[{type:'discount_code',total_allocated_amount:50000}]};
 assert.equal(couponSummary(cart).text,'AGARUKEオープン記念！500円OFF 適用中');
});

test('coupon takes priority without LINE, registration is optional and linked shoppers see no empty banner',()=>{
 const coupon={selected:true,applicable:true,text:'AGARUKEオープン記念！500円OFF 適用中'};
 for(const member of [undefined,{linked:false},{linked:true,ready:true,link_test_only:true}]){
  const view=benefitBanner(member,coupon);assert.equal(view.visible,true);assert.equal(view.mode,'applied');assert.equal(view.text,coupon.text);assert.ok(!view.text.includes('pt'));
 }
 assert.equal(benefitBanner(undefined,{selected:false}).visible,false);
 const unlinked=benefitBanner({linked:false},{selected:false});assert.equal(unlinked.mode,'unlinked');assert.equal(unlinked.text,'LINEポイントカードの登録・連携はこちら');
 assert.equal(benefitBanner({linked:true},{selected:false}).visible,false);
 assert.equal(benefitBanner({linked:false},{...coupon,applicable:false,text:'条件未達'}).mode,'unmet');
});

test('launch name ignores old stored display labels',()=>{assert.equal(couponSummary({discount_codes:[{code:'AGARUKE500',applicable:true}]},'公開記念 500円OFFクーポン').text,'AGARUKEオープン記念！500円OFF 適用中');});

test('selecting a point ticket retains the opening coupon and replaces another point ticket',async()=>{
 const {combinedCodes}=await import('../theme-entry/assets/agaruke-coupons.js');
 const a='AM'+'a'.repeat(64),b='AM'+'b'.repeat(64);
 assert.equal(combinedCodes(b,{discount_codes:[{code:'AGARUKE500'},{code:a}]}),'AGARUKE500,'+b);
 assert.equal(combinedCodes('AGARUKE500',{discount_codes:[{code:a}]}),a+',AGARUKE500');
 assert.equal(combinedCodes('',{discount_codes:[{code:a}]}),'');
});
