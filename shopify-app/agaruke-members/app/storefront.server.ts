import {isTestCoupon} from './test-coupon.ts';
export interface StorefrontState {linked?:boolean;point?:number;permanent?:boolean;ready?:boolean;token?:string;coupons?:Array<{id?:string;cost?:number;minimum:number;status:string;code?:string;expires_at?:string}>}
export function storefrontPresentation(state:StorefrontState,cart:{item_count:number;total_price:number;currency:string},testOnly:boolean){
 const linked=state.linked===true;
 const ready=linked&&state.ready===true&&cart.item_count>0&&cart.total_price>0&&cart.currency==='JPY';
 return {linked,ready,point:linked&&Number.isSafeInteger(state.point)?state.point:null,permanent:state.permanent===true,expected_points:ready&&!testOnly?100:0,standard_points:0,checkout_annotation_enabled:false,
  link_test_only:testOnly,coupon_count:linked?(state.coupons||[]).filter(c=>c.status==='available').length:0,
  coupons:linked?(state.coupons||[]).filter(c=>c.status==='available'&&typeof c.code==='string').map(c=>({code:c.code,cost:c.cost,minimum:c.minimum,expires_at:c.expires_at})):[],
  automatic_coupon:'',test_coupon_count:linked?(state.coupons||[]).filter(isTestCoupon).length:0,coupon_url:'/apps/members',purchase_token:state.token||''};
}
