(async()=>{
const $=s=>document.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const img=s=>s?encodeURI(String(s).replace(/^\/+/,"")):"";   // works under /repo-name/ on GitHub Pages
const load=async f=>{const r=await fetch(f);if(!r.ok)throw new Error(f);return r.json()};
let P,A,J,G,S;
try{[P,A,J,G,S]=await Promise.all(["projects","artwork","gamejams","general","site"].map(n=>load(`content/${n}.json`)))}
catch(e){$(".container").insertAdjacentHTML("afterbegin",`<div class="load-error">Could not load the content files (${esc(e.message)}). If you opened index.html by double-clicking it, use a local server instead (VS Code Live Server, or run <code>python -m http.server</code> in this folder).</div>`);return}
const prep=(list,key,cat)=>(list.items||[]).map((x,i)=>({...x,id:key+"-"+i,category:x.category||cat,_g:key}));
const groups={projects:prep(P,"p"),artwork:prep(A,"a"),jams:prep(J,"j","Game Jam")},all=Object.values(groups).flat();
let current="home",previous="home";
// ---- site texts
const get=(o,p)=>p.split(".").reduce((a,k)=>a?.[k],o);
$$("[data-t]").forEach(el=>{const v=get(S,el.dataset.t);if(v)el.textContent=v});
const ab=S.about||{};
if(ab.text)$("#about-text").innerHTML=ab.text.split(/\n\s*\n/).map(p=>`<p>${esc(p)}</p>`).join("");
if(ab.tags?.length)$("#about-tags").innerHTML=ab.tags.map(t=>`<span>${esc(t)}</span>`).join("");
if(ab.portrait){const p=$("#about-portrait");p.style.backgroundImage=`url("${img(ab.portrait)}")`;p.querySelector("span").textContent=""}
// ---- cards
const card=x=>`<button class="work-card" data-item="${esc(x.id)}"><div class="work-image" style="${x.cover?`background-image:url('${esc(img(x.cover))}')`:""}"><span>${esc(x.subtitle||x.category)}</span></div><div class="work-info"><strong>${esc(x.title)}</strong><small>${esc(x.subtitle||"")}</small></div></button>`;
function render(){
 let feat=all.filter(x=>x.featured).slice(0,6);
 if(!feat.length)feat=[...groups.projects.slice(0,2),...groups.artwork.slice(0,1)];
 $("#featured-grid").innerHTML=feat.map(card).join("");
 $("#projects-grid").innerHTML=groups.projects.map(card).join("");
 $("#artwork-grid").innerHTML=groups.artwork.map(card).join("");
 $("#jams-grid").innerHTML=groups.jams.map(card).join("");
}
function filter(id,items,grid){
 const cats=["All",...new Set(items.map(x=>x.category).filter(Boolean))];
 $(id).innerHTML=cats.map((c,i)=>`<button class="filter ${i?"":"active"}" data-filter="${esc(c)}">${esc(c==="All"?"All work":c)}</button>`).join("");
 $(id).onclick=e=>{const b=e.target.closest("[data-filter]");if(!b)return;
  $$(".filter",$(id)).forEach(x=>x.classList.toggle("active",x===b));
  $$(".work-card",$(grid)).forEach(el=>{const it=items.find(x=>x.id===el.dataset.item);el.style.display=b.dataset.filter==="All"||it?.category===b.dataset.filter?"":"none"})};
}
function page(n){current=n;$("#detail-page").classList.remove("active");$$(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+n));$$(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===n));window.scrollTo({top:0,behavior:"smooth"})}
function detail(x){
 previous=current;$$(".page").forEach(p=>p.classList.remove("active"));$$(".nav-link").forEach(b=>b.classList.remove("active"));
 $("#detail-category").textContent=x.category||"Project / Details";$("#detail-title").textContent=x.title;
 $("#detail-description").textContent=x.description||"";$("#detail-process").textContent=x.process||"";
 $("#detail-meta").innerHTML=[["Year",x.year],["Engine / Tools",x.engine],["Role",x.role]].filter(a=>a[1]).map(a=>`<dt>${esc(a[0])}</dt><dd>${esc(a[1])}</dd>`).join("");
 $("#detail-cover").style.backgroundImage=x.cover?`url("${img(x.cover)}")`:"";
 $("#detail-cover").querySelector("span").textContent=x.cover?"":"NO COVER IMAGE YET";
 $("#detail-gallery").innerHTML=(x.gallery||[]).map((src,i)=>`<button class="gallery-item" style="background-image:url('${esc(img(src))}')" data-image="${esc(img(src))}"><span>IMAGE ${i+1}</span></button>`).join("")||"";
 $("#detail-page").classList.add("active");window.scrollTo({top:0,behavior:"smooth"});
}
document.addEventListener("click",e=>{
 const n=e.target.closest("[data-page]");if(n){page(n.dataset.page);return}
 const c=e.target.closest("[data-item]");if(c){const x=all.find(i=>i.id===c.dataset.item);if(x)detail(x);return}
 const im=e.target.closest("[data-image]");if(im){$("#lightbox-image").src=im.dataset.image;$("#lightbox").classList.add("open")}
});
$("#detail-back").onclick=()=>page(previous);
$("#lightbox-close").onclick=()=>$("#lightbox").classList.remove("open");
$("#lightbox").onclick=e=>{if(e.target.id==="lightbox")$("#lightbox").classList.remove("open")};
// ---- email + socials
if(G.email){$$('a[href^="mailto:"]').forEach(a=>a.href="mailto:"+G.email);$(".contact-link").textContent=G.email.toUpperCase()+" ↗"}
const s=G.socials||{};
["linkedin","artstation","github","sketchfab"].forEach((k,i)=>{if(!s[k])return;[$$(".social-links a")[i],$$(".contact-social a")[i]].forEach(a=>{if(a){a.href=s[k];a.target="_blank";a.rel="noopener"}})});
$("#year").textContent=new Date().getFullYear();
render();filter("#artwork-filters",groups.artwork,"#artwork-grid");filter("#project-filters",groups.projects,"#projects-grid");
})();
