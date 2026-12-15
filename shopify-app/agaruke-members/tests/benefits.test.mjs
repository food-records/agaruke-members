import {test} from 'node:test';
import assert from 'node:assert/strict';
import {benefitPoints,couponChoices,showLaunchOffer} from '../theme-entry/assets/agaruke-benefits.js';
test('purchase promise requires a ready linked cart and live points mode',()=>{
 assert.match(benefitPoints({linked:false}),/購入前のLINE/);
 assert.match(benefitPoints({linked:true,ready:true,expected_points:100,link_test_only:false}),/支払い完了後に 100pt/);
 assert.match(benefitPoints({linked:true,ready:true,expected_points:0,link_test_only:true}),/停止中/);
 assert.match(benefitPoints({linked:true,ready:false,link_test_only:false}),/カートで/);
});
test('public coupon needs no LINE; private expired coupons stay hidden and launch offer ends in JST',()=>{
 const now=Date.parse('2026-11-01T00:00:00Z');
 const c={code:'private',cost:200,minimum:3800,expires_at:'2026-12-01T00:00:00Z'};
 assert.equal(couponChoices({linked:false,coupons:[c]},now).length,1);
 assert.equal(couponChoices({linked:true,coupons:[c,c,{...c,code:'expired',expires_at:'2026-10-01T00:00:00Z'}]},now).length,2);
 assert.equal(couponChoices({},Date.parse('2027-01-31T15:00:00Z')).length,0);
});
test('500円券の提示は対象金額・通貨・期限・利用状況を守り、他の券を上書きしない',()=>{
 const choices=couponChoices(null, Date.parse('2026-12-14T00:00:00Z'));
 const cart={currency:'JPY',itemSubtotal:3980,selected:false};
 for(const status of ['guest','not_used','checking','unknown'])
   assert.equal(showLaunchOffer(choices,cart,status),true);
 for(const status of ['used','expired'])
   assert.equal(showLaunchOffer(choices,cart,status),false);
 for(const change of [{itemSubtotal:3799},{currency:'USD'},{selected:true}])
   assert.equal(showLaunchOffer(choices,{...cart,...change},'guest'),false);
 assert.equal(showLaunchOffer(choices,{...cart,itemSubtotal:3800},'guest'),true);
 assert.equal(showLaunchOffer([],cart,'guest'),false);
});

test('balance remains visible with zero points and no coupons, and is hidden when unlinked',async()=>{
 const {memberBalance}=await import('../theme-entry/assets/agaruke-benefits.js');
 assert.equal(memberBalance({linked:true,point:0,coupons:[]}),'ポイント残高：0 pt');
 assert.equal(memberBalance({linked:true,point:1200,coupons:[]}),'ポイント残高：1,200 pt');
 assert.equal(memberBalance({linked:true,point:-100}),'ポイント残高：-100 pt');
 assert.equal(memberBalance({linked:false,point:1200}),null);
 assert.equal(memberBalance({linked:true}),'ポイント残高を確認中…');
});
