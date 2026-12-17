/* مشغّل صغير لقوالب الصفحات: يدعم {{ قيمة }} و sc-if و sc-for وأحداث onClick / onInput */
class DCLogic{constructor(p){this.props=p||{};this.state={};}
setState(o){Object.assign(this.state,typeof o==='function'?o(this.state):o);DC.render();}}
window.DCLogic=DCLogic;
const dcShellStyle=document.createElement('style');
dcShellStyle.textContent=`
html,body{width:100%;height:100%;min-height:100%;overflow:hidden}
body{box-sizing:border-box;display:flex;align-items:center;justify-content:center;padding:16px 0}
.p{width:390px!important;height:min(844px,calc(100dvh - 32px))!important;max-width:390px;max-height:844px}
.sc{scrollbar-width:none;-ms-overflow-style:none}
.sc::-webkit-scrollbar{width:0;height:0;display:none}
.p:has(> .fx){display:flex;flex-direction:column}
.p:has(> .fx) > .sc{position:relative;inset:auto;flex:1 1 auto;min-height:0;padding-bottom:24px}
.p:has(> .fx) > .fx{position:relative;inset:auto;flex:0 0 auto;box-sizing:border-box;padding:12px 20px max(16px,env(safe-area-inset-bottom));background:#F5F1E8;z-index:6}
@media (max-height:820px){
  .main-page .hero{height:270px}
  .main-page .t{margin:10px 20px 8px}
  .main-page .l{gap:8px}
  .main-page .l .c{padding:6px 10px}
  .main-page .l .ic{width:46px;height:46px}
  .main-page .ban{margin-top:8px;padding:10px 14px}
  .main-page .p > .fx{padding-top:10px;padding-bottom:12px}
}
@media (max-width:430px){
  body{padding:0!important}
  .p{width:min(390px,100vw)!important;height:min(844px,100dvh)!important;max-width:390px;max-height:844px}
}`;
document.head.appendChild(dcShellStyle);
const DC={
mount(C){this.inst=new C({});this.tpl=document.getElementById('tpl').content;this.root=document.getElementById('app');this.render();},
render(){
 const ae=document.activeElement,id=ae&&ae.id,pos=ae&&ae.selectionStart;
 const sel=[...this.root.querySelectorAll('select')].map(s=>s.selectedIndex);
 const chk=[...this.root.querySelectorAll('input[type=checkbox]')].map(c=>c.checked);
 const vals=this.inst.renderVals();const frag=document.createDocumentFragment();
 for(const n of this.tpl.childNodes)this.node(n,vals,frag);
 this.root.replaceChildren(frag);
 const ns=this.root.querySelectorAll('select');if(ns.length===sel.length)ns.forEach((s,i)=>{s.selectedIndex=sel[i]});
 const nc=this.root.querySelectorAll('input[type=checkbox]');if(nc.length===chk.length)nc.forEach((c,i)=>{c.checked=chk[i]});
 if(id){const e=document.getElementById(id);if(e){e.focus();try{e.setSelectionRange(pos,pos)}catch(_){}}}
},
get(p,sc){const a=p.split('.');let v=sc[a[0]];for(let i=1;i<a.length&&v!=null;i++)v=v[a[i]];return v;},
interp(s,sc){return s.replace(/\{\{\s*([\w.]+)\s*\}\}/g,(m,p)=>{const v=this.get(p,sc);return v==null?'':v;});},
node(n,sc,out){
 if(n.nodeType===3){out.appendChild(document.createTextNode(this.interp(n.nodeValue,sc)));return;}
 if(n.nodeType!==1)return;
 const tag=n.localName;
 if(tag==='sc-if'){const m=(n.getAttribute('value')||'').match(/\{\{\s*([\w.]+)\s*\}\}/);if(m&&this.get(m[1],sc))for(const c of n.childNodes)this.node(c,sc,out);return;}
 if(tag==='sc-for'){const m=(n.getAttribute('list')||'').match(/\{\{\s*([\w.]+)\s*\}\}/);const l=m?this.get(m[1],sc):[];const as=n.getAttribute('as')||'item';
  (l||[]).forEach(it=>{const s2=Object.assign({},sc);s2[as]=it;for(const c of n.childNodes)this.node(c,s2,out);});return;}
 const el=n.namespaceURI&&n.namespaceURI!=='http://www.w3.org/1999/xhtml'?document.createElementNS(n.namespaceURI,tag):document.createElement(tag);
 for(const a of n.attributes){
  const nm=a.name;
  if(/^on(click|input)$/i.test(nm)){const m=a.value.match(/\{\{\s*([\w.]+)\s*\}\}/);const fn=m&&this.get(m[1],sc);
   if(typeof fn==='function')el.addEventListener(nm.slice(2).toLowerCase(),e=>{const r=fn(e);if(nm.toLowerCase()==='onclick'&&el.localName==='a'&&(!el.getAttribute('href')||el.getAttribute('href')==='#'||r===false))e.preventDefault();});continue;}
  el.setAttribute(nm,this.interp(a.value,sc));
 }
 for(const c of n.childNodes)this.node(c,sc,el);
 out.appendChild(el);
}};
window.DC=DC;
