// Enable order-discount combinations only; preserve codes, values, eligibility, points and expiry.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {openSession} from '../app/session-storage.server.ts';
const run=(...args)=>execFileSync('/Users/saku/google-cloud-sdk/bin/gcloud',args,{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
const shop='stxmu0-ef.myshopify.com';
const svc=JSON.parse(run('run','services','describe','shopify-members','--project','fr-agaruke','--region','us-central1','--format=json'));
const ref=svc.spec.template.spec.containers[0].env.find(e=>e.name==='SHOPIFY_SESSION_ENCRYPTION_KEY').valueFrom.secretKeyRef;
process.env.SHOPIFY_SESSION_ENCRYPTION_KEY=run('secrets','versions','access',ref.key,'--secret',ref.name,'--project','fr-agaruke');
const key=createHash('sha256').update(shop+':offline_'+shop).digest('hex');
const path='https://firestore.googleapis.com/v1/projects/food-records-prod/databases/(default)/documents/organizations/35095fe0-1efc-40ff-bd13-9720c6d09e0f/shopify_app_sessions/'+key;
const r=await fetch(path,{headers:{Authorization:'Bearer '+run('auth','print-access-token')}});if(!r.ok)throw Error('SESSION_READ_FAILED');
const doc=await r.json();const session=openSession(doc.fields.sealed.stringValue,shop);
if(!session.accessToken||session.expires&&session.expires<Date.now())throw Error('SESSION_REFRESH_REQUIRED');
async function gql(query,variables){const response=await fetch(`https://${shop}/admin/api/2026-07/graphql.json`,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':session.accessToken},body:JSON.stringify({query,variables})});const body=await response.json();if(!response.ok||body.errors)throw Error('ADMIN_QUERY_FAILED');return body.data;}
const query=`query Coupons($after:String) { discountNodes(first:100,after:$after) { nodes { id discount { ... on DiscountCodeBasic { title status discountClasses appliesOncePerCustomer usageLimit startsAt endsAt codes(first:1){nodes{code}} minimumRequirement{...on DiscountMinimumSubtotal{greaterThanOrEqualToSubtotal{amount currencyCode}}} customerGets{value{...on DiscountAmount{amount{amount currencyCode} appliesOnEachItem}}} combinesWith{orderDiscounts productDiscounts shippingDiscounts} } } } pageInfo{hasNextPage endCursor} } }`;
const mutation=`mutation Combine($id:ID!,$input:DiscountCodeBasicInput!){discountCodeBasicUpdate(id:$id,basicCodeDiscount:$input){codeDiscountNode{id} userErrors{field message}}}`;
const nodes=[];let after=null;
do{const page=(await gql(query,{after})).discountNodes;nodes.push(...page.nodes);after=page.pageInfo.hasNextPage?page.pageInfo.endCursor:null;}while(after);
const targets=nodes.filter(n=>n.id==='gid://shopify/DiscountCodeNode/1497005162669'||/^EC (200|500|1,000)円OFFクーポン/.test(n.discount?.title||''));
if(!targets.some(n=>n.id==='gid://shopify/DiscountCodeNode/1497005162669'))throw Error('LAUNCH_NOT_FOUND');
for(const n of targets){
 if(n.discount.discountClasses.join(',')!=='ORDER')throw Error('UNEXPECTED_CLASS');
 if(process.argv.includes('--apply')){
 const result=(await gql(mutation,{id:n.id,input:{combinesWith:{orderDiscounts:true,productDiscounts:false,shippingDiscounts:false}}})).discountCodeBasicUpdate;
 if(result.userErrors.length||result.codeDiscountNode?.id!==n.id)throw Error('UPDATE_FAILED');
 }
}
if(process.argv.includes('--apply')){
 const verify=`query Verify($id:ID!){discountNode(id:$id){discount{...on DiscountCodeBasic{title status discountClasses appliesOncePerCustomer usageLimit startsAt endsAt codes(first:1){nodes{code}} minimumRequirement{...on DiscountMinimumSubtotal{greaterThanOrEqualToSubtotal{amount currencyCode}}} customerGets{value{...on DiscountAmount{amount{amount currencyCode} appliesOnEachItem}}} combinesWith{orderDiscounts productDiscounts shippingDiscounts}}}}}`;
 for(const n of targets){const a=(await gql(verify,{id:n.id})).discountNode.discount;
 if(!a.combinesWith.orderDiscounts||a.combinesWith.productDiscounts||a.combinesWith.shippingDiscounts)throw Error('COMBINATION_MISMATCH');
 const clean=x=>{const {combinesWith,...rest}=x;return rest;};if(JSON.stringify(clean(a))!==JSON.stringify(clean(n.discount)))throw Error('CONDITIONS_CHANGED');}
}
console.log(JSON.stringify({applied:process.argv.includes('--apply'),count:targets.length,orderDiscounts:true,productDiscounts:false,shippingDiscounts:false,otherConditionsPreserved:true}));
