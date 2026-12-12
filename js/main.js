(async()=>{
const $=s=>document.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// asset path -> URL (leading "/" removed so it works under /repo-name/ on GitHub Pages)
const img=s=>{if(!s)return"";const p=String(s).replace(/^\/+/,"");return (window.PORTFOLIO_ASSETS&&window.PORTFOLIO_ASSETS[p])||encodeURI(p)};
const isVid=s=>/\.(mp4|webm|m4v|mov|ogv)$/i.test(String(s||"").split(/[?#]/)[0]);
// one image/gif/video element, shown at its natural proportions (never cropped)
const media=(s,zoom=true)=>isVid(s)
 ?`<video src="${esc(img(s))}" controls loop muted playsinline preload="metadata" data-autoplay></video>`
 :`<img src="${esc(img(s))}" alt="" loading="lazy"${zoom?` data-image="${esc(img(s))}"`:""}>`;
const load=async f=>{const r=await fetch(f);if(!r.ok)throw new Error(f);return r.json()};
let P,A,J,G,S;
try{[P,A,J,G,S]=await Promise.all(["projects","artwork","gamejams","general","site"].map(n=>load(`content/${n}.json`)))}
catch(e){$(".container").insertAdjacentHTML("afterbegin",`<div class="load-error">Could not load the content files (${esc(e.message)}). If you opened index.html by double-clicking it, use a local server instead (VS Code Live Server, or run <code>python -m http.server</code> in this folder).</div>`);return}
const prep=(list,key,cat)=>(list.items||[]).map((x,i)=>({...x,id:key+"-"+i,category:x.category||cat,_g:key}));
const groups={projects:prep(P,"p"),artwork:prep(A,"a"),jams:prep(J,"j","Game Jam")},all=Object.values(groups).flat();
let current="home",previous="home",slide=0;
// ---- text sizes (content/site.json -> text_sizes)
const ts=S.text_sizes||{},root=document.documentElement.style;
[["body","--fs-body"],["small","--fs-small"],["nav","--fs-nav"],["card_title","--fs-card"],["subheading","--fs-sub"],["section_title","--fs-section"]].forEach(([k,v])=>{const n=parseFloat(ts[k]);if(n>0)root.setProperty(v,n+"px")});
if(parseFloat(ts.title_scale)>0)root.setProperty("--ts",parseFloat(ts.title_scale)/100);
// ---- site texts
const get=(o,p)=>p.split(".").reduce((a,k)=>a?.[k],o);
$$("[data-t]").forEach(el=>{const v=get(S,el.dataset.t);if(v)el.textContent=v});
const ab=S.about||{};
if(ab.text)$("#about-text").innerHTML=ab.text.split(/\n\s*\n/).map(p=>`<p>${esc(p)}</p>`).join("");
if(ab.tags?.length)$("#about-tags").innerHTML=ab.tags.map(t=>`<span>${esc(t)}</span>`).join("");
if(ab.portrait){const p=$("#about-portrait");p.classList.add("has-media");p.innerHTML=media(ab.portrait)}
// ---- videos play only while visible
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.play().catch(()=>{});else e.target.pause()}),{threshold:.35});
const watch=()=>$$("video[data-autoplay]").forEach(v=>io.observe(v));
// ---- cards (cropped to fit the box, on purpose)
const thumb=x=>x.cover||(x.header_media||[])[0]||"";
const card=x=>{const t=thumb(x),v=t&&isVid(t);return `<button class="work-card" data-item="${esc(x.id)}"><div class="work-image" style="${t&&!v?`background-image:url('${esc(img(t))}')`:""}">${v?`<video class="thumb" src="${esc(img(t))}" muted loop autoplay playsinline></video>`:""}<span>${esc(x.subtitle||x.category)}</span></div><div class="work-info"><strong>${esc(x.title)}</strong><small>${esc(x.subtitle||"")}</small></div></button>`};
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
// ---- header slideshow
function showSlide(i){const sl=$$(".car-slide");if(!sl.length)return;slide=(i+sl.length)%sl.length;
 sl.forEach((s,k)=>s.classList.toggle("active",k===slide));$$(".car-dot").forEach((d,k)=>d.classList.toggle("active",k===slide));
 const c=$("#car-count");if(c)c.textContent=(slide+1)+" / "+sl.length}
function carousel(list){
 const el=$("#detail-carousel");slide=0;
 if(!list.length){el.style.display="none";el.innerHTML="";return}
 el.style.display="";const many=list.length>1;
 el.innerHTML=`<div class="car-stage">${list.map((s,i)=>`<div class="car-slide${i?"":" active"}">${media(s)}</div>`).join("")}${many?`<button class="car-btn prev" data-car="-1" aria-label="Previous">‹</button><button class="car-btn next" data-car="1" aria-label="Next">›</button>`:""}</div>${many?`<div class="car-bar"><div class="car-dots">${list.map((_,i)=>`<button class="car-dot${i?"":" active"}" data-dot="${i}" aria-label="Go to ${i+1}"></button>`).join("")}</div><span id="car-count">1 / ${list.length}</span></div>`:""}`;
}
// ---- detail page
const clean=t=>{t=String(t||"").trim();return t==="."?"":t};
function sectionsOf(x){
 if(Array.isArray(x.sections))return x.sections;
 return [{heading:"About this project",text:x.description},{heading:"Development process",text:x.process}];  // older content format
}
const sec=s=>{const h=clean(s.heading),t=clean(s.text),m=(s.media||[]).filter(Boolean);if(!h&&!t&&!m.length)return"";
 return `<div class="dsec">${h?`<h2>${esc(h)}</h2>`:""}${t?`<p class="dtext">${esc(t)}</p>`:""}${m.length?`<div class="sec-media">${m.map(i=>media(i)).join("")}</div>`:""}</div>`};
function detail(x){
 previous=current;$$(".page").forEach(p=>p.classList.remove("active"));$$(".nav-link").forEach(b=>b.classList.remove("active"));
 $("#detail-category").textContent=x.category||"Project / Details";$("#detail-title").textContent=x.title;
 carousel((x.header_media?.length?x.header_media:(x.cover?[x.cover]:[])).filter(Boolean));
 $("#detail-sections").innerHTML=sectionsOf(x).map(sec).join("");
 $("#detail-meta").innerHTML=[["Year",x.year],["Engine / Tools",x.engine],["Role",x.role]].filter(a=>a[1]).map(a=>`<dt>${esc(a[0])}</dt><dd>${esc(a[1])}</dd>`).join("");
 const g=(x.gallery||[]).filter(Boolean);
 $("#detail-gallery").innerHTML=g.map(src=>`<div class="gallery-item">${media(src)}</div>`).join("");
 $("#gallery-section").style.display=g.length?"":"none";
 $("#detail-page").classList.add("active");window.scrollTo({top:0,behavior:"smooth"});watch();
}
const lb=()=>$("#lightbox");
document.addEventListener("click",e=>{
 const n=e.target.closest("[data-page]");if(n){page(n.dataset.page);return}
 const c=e.target.closest("[data-item]");if(c){const x=all.find(i=>i.id===c.dataset.item);if(x)detail(x);return}
 const cb=e.target.closest("[data-car]");if(cb){showSlide(slide+parseInt(cb.dataset.car));return}
 const dt=e.target.closest("[data-dot]");if(dt){showSlide(parseInt(dt.dataset.dot));return}
 const im=e.target.closest("img[data-image]");if(im){$("#lightbox-image").src=im.dataset.image;lb().classList.add("open")}
});
document.addEventListener("keydown",e=>{
 if(e.key==="Escape")lb().classList.remove("open");
 if($("#detail-page").classList.contains("active")&&!lb().classList.contains("open")&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){if(e.key==="ArrowLeft")showSlide(slide-1);if(e.key==="ArrowRight")showSlide(slide+1)}
});
let tx=null;const cEl=$("#detail-carousel");
cEl.addEventListener("touchstart",e=>{tx=e.touches[0].clientX},{passive:true});
cEl.addEventListener("touchend",e=>{if(tx===null)return;const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>45)showSlide(slide+(d<0?1:-1));tx=null});
$("#detail-back").onclick=()=>page(previous);
$("#lightbox-close").onclick=()=>lb().classList.remove("open");
lb().onclick=e=>{if(e.target.id==="lightbox")lb().classList.remove("open")};
// ---- email + socials
if(G.email){$$('a[href^="mailto:"]').forEach(a=>a.href="mailto:"+G.email);$(".contact-link").textContent=G.email.toUpperCase()+" ↗"}
const s=G.socials||{};
["linkedin","artstation","github","sketchfab"].forEach((k,i)=>{if(!s[k])return;[$$(".social-links a")[i],$$(".contact-social a")[i]].forEach(a=>{if(a){a.href=s[k];a.target="_blank";a.rel="noopener"}})});
$("#year").textContent=new Date().getFullYear();
render();filter("#artwork-filters",groups.artwork,"#artwork-grid");filter("#project-filters",groups.projects,"#projects-grid");watch();
})();
