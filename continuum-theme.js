(() => {
 const KEY="continuum-theme", root=document.documentElement;
 let saved=null; try{saved=localStorage.getItem(KEY)}catch(_){}
 root.dataset.theme=saved||(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");
 const sun='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>';
 const moon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5 8.5 8.5 0 1 0 20.5 15.5Z"/></svg>';
 function mount(){
  if(document.querySelector(".continuum-theme-toggle"))return;
  const b=document.createElement("button"); b.className="continuum-theme-toggle";b.type="button";
  function render(){const dark=root.dataset.theme!=="light";b.innerHTML=(dark?sun:moon)+"<span>"+(dark?"Light mode":"Dark mode")+"</span>";b.setAttribute("aria-label","Switch to "+(dark?"light":"dark")+" mode");const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=dark?"#101B22":"#F5F4EF";}
  b.addEventListener("click",()=>{root.dataset.theme=root.dataset.theme==="dark"?"light":"dark";try{localStorage.setItem(KEY,root.dataset.theme)}catch(_){}render()});
  document.body.appendChild(b);render();
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
 addEventListener("storage",e=>{if(e.key===KEY&&["light","dark"].includes(e.newValue)){root.dataset.theme=e.newValue}});
})();