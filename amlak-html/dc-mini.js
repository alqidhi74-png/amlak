/* مشغّل صغير لقوالب الصفحات: يدعم {{ قيمة }} و sc-if و sc-for وأحداث onClick / onInput */
class DCLogic{constructor(p){this.props=p||{};this.state={};}
setState(o){Object.assign(this.state,typeof o==='function'?o(this.state):o);DC.render();}}
window.DCLogic=DCLogic;
const DC={
mount(C){this.inst=new C({});this.tpl=document.getElementById('tpl').content;this.root=document.getElementById('app');this.render();},
render(){
 const ae=document.activeElement,id=ae&&ae.id,pos=ae&&ae.selectionStart;
 /* حفظ مكان التمرير حتى لا ترجع الصفحة لأعلى بعد كل ضغطة */
 const scr=[...this.root.querySelectorAll('.sc,.fl')].map(e=>[e.scrollTop,e.scrollLeft]);
 const sel=[...this.root.querySelectorAll('select')].map(s=>s.selectedIndex);
 const chk=[...this.root.querySelectorAll('input[type=checkbox]')].map(c=>c.checked);
 const vals=this.inst.renderVals();const frag=document.createDocumentFragment();
 for(const n of this.tpl.childNodes)this.node(n,vals,frag);
 this.root.replaceChildren(frag);
 const ns=this.root.querySelectorAll('select');if(ns.length===sel.length)ns.forEach((s,i)=>{s.selectedIndex=sel[i]});
 const nc=this.root.querySelectorAll('input[type=checkbox]');if(nc.length===chk.length)nc.forEach((c,i)=>{c.checked=chk[i]});
 const ns2=this.root.querySelectorAll('.sc,.fl');if(ns2.length===scr.length)ns2.forEach((e,i)=>{e.scrollTop=scr[i][0];e.scrollLeft=scr[i][1];});
 if(id){const e=document.getElementById(id);if(e){e.focus({preventScroll:true});try{e.setSelectionRange(pos,pos)}catch(_){}}}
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
   if(typeof fn==='function')el.addEventListener(nm.slice(2).toLowerCase(),e=>{if(nm.toLowerCase()==='onclick'){const h=el.getAttribute('href');if(!h||h==='#')e.preventDefault();}fn(e);});continue;}
  el.setAttribute(nm,this.interp(a.value,sc));
 }
 for(const c of n.childNodes)this.node(c,sc,el);
 out.appendChild(el);
}};
window.DC=DC;
