/* بيانات وسطاء الشركة المشتركة بين: القائمة، بطاقة الوسيط، التجديد، والدفع.
   amlakActive: الوسطاء · amlakApp.del: المحذوفون · amlakSusp: الموقوفون · amlakExp: تواريخ الانتهاء بعد التجديد · amlakRenew: وسيط طلب التجديد القائم */
(function(){
const get=(k,d)=>{try{const v=JSON.parse(localStorage.getItem('amlak'+k));return v==null?d:v;}catch(e){return d;}};
const set=(k,v)=>{try{localStorage.setItem('amlak'+k,JSON.stringify(v));}catch(e){}};
const CO='شركة المجد للوساطة';
const nextYear=e=>(+e.slice(0,4)+1)+e.slice(4);
const BK={
 nextYear,
 list(){
  const del=get('App',{}).del||[],susp=get('Susp',{}),exp=get('Exp',{});
  /* رقم البطاقة حسب الترتيب الأصلي حتى لا يتغير بعد حذف وسيط آخر */
  return get('Active',[]).map((x,i)=>({id:x.id,n:x.n,i:x.n.trim().charAt(0),no:'BR-2026-05'+String(i+1).padStart(2,'0'),
   c:CO,co:x.co&&x.co!==CO?x.co:'',e:exp[x.id]||'2027-12-15',susp:susp[x.id]||null})).filter(x=>del.indexOf(x.id)<0);
 },
 /* الوسيط المحدد في الرابط ?no= */
 current(){const no=new URLSearchParams(location.search).get('no');return this.list().find(x=>x.no===no)||null;},
 /* s = {r:'fri'|'iss', note} للإيقاف، أو null لإعادة التشغيل */
 suspend(id,s){const m=get('Susp',{});if(s)m[id]=s;else delete m[id];set('Susp',m);},
 /* id الوسيط صاحب طلب التجديد القائم، '' إن كان الطلب بلا وسيط محدد، null إن لم يوجد طلب */
 pending(){const a=get('App',{});return a.sk&&!a.pk?get('Renew',''):null;},
 startRenew(id){set('Renew',id||'');},
 finishRenew(){const id=this.pending(),b=id&&this.list().find(x=>x.id===id);if(b){const m=get('Exp',{});m[id]=nextYear(b.e);set('Exp',m);}},
 renewName(){const b=this.list().find(x=>x.id===get('Renew',''));if(!b)return 'سالم الحارثي';const p=b.n.split(' ');return p[0]+' '+p[p.length-1];},
 remove(id){
  const own=this.pending()===id,a=get('App',{});
  a.del=(a.del||[]).concat([id]);if(own)a.sk=0;set('App',a);
  this.suspend(id,null);
 }
};
window.BK=BK;
})();
