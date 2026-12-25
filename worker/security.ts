export const bytes=(n:number)=>crypto.getRandomValues(new Uint8Array(n));
export const random=()=>Array.from(bytes(32),x=>x.toString(16).padStart(2,'0')).join('');
export async function hash(v:string){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v))),x=>x.toString(16).padStart(2,'0')).join('')}
export function equal(a:string,b:string){if(a.length!==b.length)return false;let c=0;for(let i=0;i<a.length;i++)c|=a.charCodeAt(i)^b.charCodeAt(i);return c===0}
export async function passwordHash(p:string,salt=random().slice(0,32)){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveBits']);const h=await crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode(salt),iterations:100000,hash:'SHA-256'},k,256);return salt+':'+Array.from(new Uint8Array(h),x=>x.toString(16).padStart(2,'0')).join('')}
export function verifyTransaction(tx:any,order:any){return tx?.status==='successful'&&String(tx.tx_ref)===order.ref&&tx.currency==='NGN'&&Number.isFinite(Number(tx.amount))&&Math.round(Number(tx.amount)*100)===order.amount&&String(tx.id).match(/^\d+$/)!==null}
export const effectivePrice=(s:any,now=Date.now())=>s.promoEnabled&&(!s.promoStart||Date.parse(s.promoStart)<=now)&&(!s.promoEnd||Date.parse(s.promoEnd)>now)?s.promo:s.regular;
export const discountPrice=(amount:number,c:any)=>Math.max(100, c.kind==='percent'?Math.round(amount*(100-c.value)/100):amount-c.value);
