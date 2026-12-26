/* نموذج الدفع بالبطاقة لصفحات الدفع في الوساطة العقارية: <pay-card></pay-card>
   - اختيار Apple Pay أو بطاقة Visa
   - إدخال بيانات البطاقة قبل الدفع، مع خيار حفظ البطاقة أو عدم حفظها
   - عند الحفظ نحفظ فقط: الاسم وآخر 4 أرقام وتاريخ الانتهاء (لا نحفظ رقم البطاقة كاملاً ولا رمز CVV)
   - زر "ادفع الآن" في الصفحة لا يعمل حتى تكون البيانات صحيحة */
(function(){
const KEY='amlakSavedCard';
const getSaved=()=>{try{const c=JSON.parse(localStorage.getItem(KEY));return c&&c.last4?c:null;}catch(e){return null;}};
const css=`
pay-card{display:block;margin:0 20px 130px}
pay-card .pm{display:flex;gap:10px;margin-bottom:12px}
pay-card .pm button{flex:1;height:64px;border-radius:16px;border:1px solid #E7DFD0;background:#fff;font:800 15px Tajawal,sans-serif;color:#132A46;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}
pay-card .pm button small{font-size:11px;font-weight:500;color:#6B7280}
pay-card .pm button.on{border:2px solid #B9934C;background:#FBF4E6}
pay-card .pm .visa{font-style:italic;font-weight:800;color:#1A1F71;letter-spacing:.5px}
pay-card .box{background:#fff;border:1px solid #E7DFD0;border-radius:18px;padding:14px}
pay-card .fld{margin-bottom:10px}
pay-card .fld label{display:block;font-size:12px;color:#6B7280;margin-bottom:4px}
pay-card .fld input{width:100%;box-sizing:border-box;height:46px;border:1px solid #E7DFD0;border-radius:12px;padding:0 12px;font:400 16px Tajawal,sans-serif;color:#132A46;background:#FDFBF7;outline:0;direction:ltr;text-align:left}
pay-card .fld input:focus{border-color:#132A46;background:#fff}
pay-card .fld input.bad{border-color:#C0262D;background:#FDECEC}
pay-card .fld input.nm{direction:rtl;text-align:right}
pay-card .two{display:flex;gap:10px}.pay-card .two .fld{flex:1}
pay-card .two .fld{flex:1}
pay-card .er{color:#C0262D;font-size:12px;font-weight:700;margin-top:3px;min-height:0}
pay-card .opt{display:flex;align-items:flex-start;gap:10px;padding:10px 12px;border:1px solid #E7DFD0;border-radius:14px;margin-top:8px;cursor:pointer;font-size:14px;font-weight:700;color:#132A46;background:#fff}
pay-card .opt.on{border-color:#132A46;background:#F5F1E8}
pay-card .opt input{margin:3px 0 0;accent-color:#132A46;width:18px;height:18px;flex:none}
pay-card .opt small{display:block;font-size:12px;font-weight:500;color:#6B7280;margin-top:2px}
pay-card .sv{display:flex;align-items:center;gap:10px}
pay-card .sv .cd{width:46px;height:30px;border-radius:6px;background:linear-gradient(135deg,#1A1F71,#2E3A9E);color:#fff;font:italic 800 11px Tajawal,sans-serif;display:grid;place-items:center;flex:none}
pay-card .lnk{background:none;border:0;padding:0;font:800 13px Tajawal,sans-serif;color:#C0262D;text-decoration:underline;cursor:pointer;margin-top:8px}
pay-card .note{font-size:12px;color:#6B7280;margin-top:10px;line-height:1.6}
pay-card .ap{text-align:center;padding:8px 4px;font-size:14px;color:#132A46;line-height:1.7}
pay-card .ap b{display:block;font-size:22px}
pay-card .sec{font-size:13px;font-weight:800;color:#132A46;margin:0 0 8px}
`;
class PayCard extends HTMLElement{
 connectedCallback(){
  if(this._init)return;this._init=true;
  if(!document.getElementById('pay-card-css')){const s=document.createElement('style');s.id='pay-card-css';s.textContent=css;document.head.appendChild(s);}
  const saved=getSaved();
  this.st={method:'card',useSaved:!!saved,save:'no',name:'',num:'',exp:'',cvv:'',scvv:'',errs:{},tried:false};
  this.render();
 }
 set(o,re){Object.assign(this.st,o);if(re)this.render();}
 render(){
  const st=this.st,saved=getSaved(),e=st.tried?st.errs:{};
  if(!saved)st.useSaved=false;
  const errEl=k=>e[k]?`<div class="er">${e[k]}</div>`:'';
  const bad=k=>e[k]?' bad':'';
  let body='';
  if(st.method==='apple'){
   body=`<div class="box"><div class="ap"><b>Apple Pay</b>سيُطلب منك تأكيد الدفع عبر Apple Pay بعد الضغط على "ادفع الآن".</div></div>`;
  }else{
   const savedBlock=saved?`<div class="sec">اختر البطاقة</div>
    <label class="opt ${st.useSaved?'on':''}"><input type="radio" name="pcsrc" value="saved" ${st.useSaved?'checked':''}><span class="sv"><span class="cd">VISA</span><span>البطاقة المحفوظة •••• ${saved.last4}<small>${saved.name} · تنتهي ${saved.exp}</small></span></span></label>
    <label class="opt ${!st.useSaved?'on':''}"><input type="radio" name="pcsrc" value="new" ${!st.useSaved?'checked':''}><span>استخدام بطاقة أخرى</span></label>
    <div style="height:10px"></div>`:'';
   const savedForm=`<div class="fld"><label for="pc-scvv">رمز الأمان CVV للبطاقة •••• ${saved?saved.last4:''}</label><input id="pc-scvv" class="${bad('scvv')}" inputmode="numeric" maxlength="4" placeholder="123" value="${st.scvv}" autocomplete="off">${errEl('scvv')}</div>
    <button type="button" class="lnk" data-act="del">حذف البطاقة المحفوظة</button>`;
   const newForm=`<div class="fld"><label for="pc-name">الاسم على البطاقة</label><input id="pc-name" class="nm${bad('name')}" placeholder="كما هو مكتوب على البطاقة" value="${st.name.replace(/"/g,'&quot;')}" autocomplete="cc-name">${errEl('name')}</div>
    <div class="fld"><label for="pc-num">رقم البطاقة</label><input id="pc-num" class="${bad('num')}" inputmode="numeric" maxlength="19" placeholder="0000 0000 0000 0000" value="${st.num}" autocomplete="cc-number">${errEl('num')}</div>
    <div class="two"><div class="fld"><label for="pc-exp">تاريخ الانتهاء</label><input id="pc-exp" class="${bad('exp')}" inputmode="numeric" maxlength="5" placeholder="MM/YY" value="${st.exp}" autocomplete="cc-exp">${errEl('exp')}</div>
    <div class="fld"><label for="pc-cvv">CVV</label><input id="pc-cvv" class="${bad('cvv')}" inputmode="numeric" maxlength="4" placeholder="123" value="${st.cvv}" autocomplete="cc-csc">${errEl('cvv')}</div></div>
    <div class="sec" style="margin-top:4px">حفظ بيانات البطاقة</div>
    <label class="opt ${st.save==='yes'?'on':''}"><input type="radio" name="pcsave" value="yes" ${st.save==='yes'?'checked':''}><span>حفظ البطاقة لعمليات الدفع القادمة<small>نحفظ آخر 4 أرقام وتاريخ الانتهاء فقط، ولا نحفظ رمز CVV.</small></span></label>
    <label class="opt ${st.save==='no'?'on':''}"><input type="radio" name="pcsave" value="no" ${st.save==='no'?'checked':''}><span>عدم حفظ البطاقة<small>ستحتاج لإدخال بياناتها في كل مرة.</small></span></label>`;
   body=`<div class="box">${savedBlock}${st.useSaved?savedForm:newForm}<div class="note">نسخة تجريبية: أدخل بيانات اختبار وليس بيانات بطاقتك الحقيقية. لا تُرسل البيانات إلى أي خادم.</div></div>`;
  }
  const ae=document.activeElement,fid=ae&&this.contains(ae)?ae.id:null,pos=fid&&ae.selectionStart;
  this.innerHTML=`<div class="sec">طريقة الدفع</div><div class="pm"><button type="button" data-m="card" class="${st.method==='card'?'on':''}"><span class="visa">VISA</span><small>بطاقة Visa</small></button><button type="button" data-m="apple" class="${st.method==='apple'?'on':''}"><span>Apple Pay</span><small>Apple Pay</small></button></div>${body}`;
  if(fid){const n=this.querySelector('#'+fid);if(n){n.focus();try{n.setSelectionRange(pos,pos);}catch(_){}}}
  this.bind();
 }
 bind(){
  this.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>this.set({method:b.dataset.m,tried:false},true));
  this.querySelectorAll('input[name=pcsrc]').forEach(r=>r.onchange=()=>this.set({useSaved:r.value==='saved',tried:false},true));
  this.querySelectorAll('input[name=pcsave]').forEach(r=>r.onchange=()=>this.set({save:r.value},true));
  const del=this.querySelector('[data-act=del]');if(del)del.onclick=()=>{try{localStorage.removeItem(KEY);}catch(_){}this.set({useSaved:false,tried:false},true);};
  const on=(id,fn)=>{const i=this.querySelector('#'+id);if(i)i.oninput=()=>{fn(i);if(this.st.tried){this.validate();this.render();}};};
  const dg=v=>v.replace(/\D/g,'');
  on('pc-name',i=>this.st.name=i.value);
  on('pc-num',i=>{const v=dg(i.value).slice(0,16).replace(/(\d{4})(?=\d)/g,'$1 ');i.value=v;this.st.num=v;});
  on('pc-exp',i=>{let v=dg(i.value).slice(0,4);if(v.length>2)v=v.slice(0,2)+'/'+v.slice(2);i.value=v;this.st.exp=v;});
  on('pc-cvv',i=>{const v=dg(i.value).slice(0,4);i.value=v;this.st.cvv=v;});
  on('pc-scvv',i=>{const v=dg(i.value).slice(0,4);i.value=v;this.st.scvv=v;});
 }
 validate(){
  const st=this.st,e={};
  if(st.method==='card'){
   if(st.useSaved&&getSaved()){if(!/^\d{3,4}$/.test(st.scvv))e.scvv='أدخل رمز CVV (3 أو 4 أرقام).';}
   else{
    if(st.name.trim().length<3)e.name='أدخل الاسم كما هو على البطاقة.';
    const n=st.num.replace(/\s/g,'');
    if(!/^\d{16}$/.test(n))e.num='رقم البطاقة يجب أن يكون 16 رقماً.';
    else if(n[0]!=='4')e.num='هذه ليست بطاقة Visa (يبدأ رقم Visa بالرقم 4).';
    const m=st.exp.match(/^(\d{2})\/(\d{2})$/);
    if(!m||+m[1]<1||+m[1]>12)e.exp='أدخل التاريخ بصيغة MM/YY.';
    else{const now=new Date(),y=2000+ +m[2],mo=+m[1];if(y<now.getFullYear()||(y===now.getFullYear()&&mo<now.getMonth()+1))e.exp='البطاقة منتهية الصلاحية.';}
    if(!/^\d{3,4}$/.test(st.cvv))e.cvv='أدخل رمز CVV (3 أو 4 أرقام).';
   }
  }
  st.errs=e;return Object.keys(e).length===0;
 }
 commit(){
  const st=this.st;
  if(st.method==='card'&&!st.useSaved&&st.save==='yes'){
   const n=st.num.replace(/\s/g,'');
   try{localStorage.setItem(KEY,JSON.stringify({name:st.name.trim(),last4:n.slice(-4),exp:st.exp}));}catch(_){}
  }
 }
}
customElements.define('pay-card',PayCard);
/* اعتراض زر "ادفع الآن": لا يتم الانتقال إلا إذا كانت بيانات الدفع صحيحة */
document.addEventListener('click',ev=>{
 const a=ev.target.closest&&ev.target.closest('.fx a.btn:not(.btn2)');
 const pc=document.querySelector('pay-card');
 if(!a||!pc||!pc.st)return;
 pc.st.tried=true;
 if(!pc.validate()){ev.preventDefault();ev.stopImmediatePropagation();pc.render();const f=pc.querySelector('.bad');(f||pc).scrollIntoView({behavior:'smooth',block:'center'});if(f)f.focus();return;}
 pc.commit();
},true);
})();
(function(){const s=document.createElement('style');s.textContent='pay-card .fld input::placeholder{font-weight:400;color:#A9A398}';document.head.appendChild(s);})();
