(function(){
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  // header + barra de progreso + parallax del hero
  const header=$('#siteHeader'), bar=$('#progress'), heroBg=$('.hero-bg');
  let tick=false;
  function onScroll(){
    const y=scrollY, h=document.documentElement.scrollHeight-innerHeight;
    header.classList.toggle('solid',y>60);
    bar.style.transform='scaleX('+(h>0?y/h:0)+')';
    if(heroBg&&!reduce&&y<innerHeight) heroBg.style.transform='translateY('+(y*.18)+'px) scale(1.08)';
    tick=false;
  }
  addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(onScroll);}},{passive:true}); onScroll();
  // menú móvil
  const mn=$('#mobileNav'), mo=$('#mobileOverlay');
  const setMob=o=>{mn.classList.toggle('open',o);mo.classList.toggle('open',o);};
  $('#burgerBtn').onclick=()=>setMob(true); $('#mobileNavClose').onclick=mo.onclick=()=>setMob(false);
  $$('a',mn).forEach(a=>a.addEventListener('click',()=>setMob(false)));
  // reveal
  const rev=$$('.reveal');
  if('IntersectionObserver' in window){
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.05,rootMargin:'0px 0px -5% 0px'});
    rev.forEach(el=>io.observe(el));
  } else rev.forEach(el=>el.classList.add('in'));
  addEventListener('load',()=>setTimeout(()=>rev.forEach(el=>el.classList.add('in')),2500));
  // idioma (se recuerda entre páginas)
  const lb=$$('.lang-toggle button');
  function setLang(l){
    $$('[data-es]').forEach(el=>{const v=el.getAttribute('data-'+l);if(v!==null)el.innerHTML=v;});
    lb.forEach(b=>b.classList.toggle('active',b.dataset.lang===l));
    document.documentElement.lang=l;
    try{localStorage.setItem('mbpd-lang',l);}catch(e){}
  }
  lb.forEach(b=>b.onclick=()=>setLang(b.dataset.lang));
  let saved='en'; try{saved=localStorage.getItem('mbpd-lang')||'en';}catch(e){}
  setLang(saved);
  // ===== Antes / Después: un solo ícono para todos =====
  const ICON='<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="5" y="14" width="16" height="8" rx="2" fill="#fff" stroke="var(--red)" stroke-width="1"/><rect x="21" y="16.5" width="6" height="3" fill="#fff" stroke="var(--red)" stroke-width=".8"/><path d="M8.5 22 L13 35 L19.5 35 L17 22 Z" fill="#fff" stroke="var(--red)" stroke-width="1"/><path d="M13 22 L14.2 28.5 L17.6 28.5 L17 22 Z" fill="var(--red)"/><circle cx="30" cy="15" r="1.2" fill="#fff"/><circle cx="34" cy="17.5" r="1.6" fill="#fff"/><circle cx="31" cy="20.5" r="1.2" fill="#fff"/><circle cx="35" cy="22.5" r="1" fill="#fff"/><circle cx="32.5" cy="25.5" r=".8" fill="#fff"/></svg>';
  $$('.ba-slider').forEach(s=>{
    s.insertAdjacentHTML('beforeend',
      '<img class="ba-img ba-before" src="'+s.dataset.before+'" loading="lazy" alt="'+s.dataset.alt+' before">'+
      '<div class="ba-labels"><span class="ba-label" data-es="ANTES" data-en="BEFORE"></span><span class="ba-label" data-es="DESPUÉS" data-en="AFTER"></span></div>'+
      '<div class="ba-handle"><div class="ba-handle-icon">'+ICON+'</div></div>');
    const lbls=$$('.ba-label',s); lbls.forEach(l=>l.textContent=l.dataset[document.documentElement.lang==='es'?'es':'en']);
    let pct=50, drag=false, raf=0;
    const set=p=>{pct=Math.max(0,Math.min(100,p));s.style.setProperty('--pos',pct+'%');s.setAttribute('aria-valuenow',Math.round(pct));};
    const fromX=x=>{const r=s.getBoundingClientRect();return (x-r.left)/r.width*100;};
    s.addEventListener('pointerdown',e=>{drag=true;cancelAnimationFrame(raf);s.setPointerCapture(e.pointerId);set(fromX(e.clientX));});
    s.addEventListener('pointermove',e=>{if(drag)set(fromX(e.clientX));});
    ['pointerup','pointercancel'].forEach(ev=>s.addEventListener(ev,()=>drag=false));
    s.addEventListener('keydown',e=>{const d={ArrowLeft:-5,ArrowRight:5,Home:-100,End:100}[e.key];if(d){e.preventDefault();set(e.key.length>5&&e.key[0]!=='A'?(d<0?0:100):pct+d);}});
    // pista: barrido automático la primera vez que se ve
    if(!reduce&&'IntersectionObserver' in window){
      const o=new IntersectionObserver(es=>{if(!es[0].isIntersecting)return;o.disconnect();
        const t0=performance.now(), D=1800;
        const step=n=>{if(drag)return;const k=Math.min((n-t0)/D,1);set(50+Math.sin(k*Math.PI*2)*18);if(k<1)raf=requestAnimationFrame(step);};
        setTimeout(()=>raf=requestAnimationFrame(step),350);},{threshold:.7});
      o.observe(s);
    }
  });
  // filtros de la galería
  $$('.filters button').forEach(b=>b.onclick=()=>{
    $$('.filters button').forEach(x=>x.classList.toggle('on',x===b));
    $$('.ba-card[data-cat]').forEach(c=>{const show=b.dataset.f==='all'||c.dataset.cat===b.dataset.f;c.classList.toggle('hide',!show);if(show){c.classList.remove('pop');void c.offsetWidth;c.classList.add('pop');}});
  });
  // FAQ: cierra las demás
  $$('.faq-item').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)$$('.faq-item').forEach(o=>{if(o!==d)o.open=false;});}));
  // servicio preseleccionado en la página de categoría
  const q=$('#contacto[data-service]'); if(q)$('#q-service').selectedIndex=+q.dataset.service;
  // formulario
  const f=$('#quoteForm'), st=$('#formStatus'), sb=$('#quoteSubmitBtn');
  const M={sending:{es:'Enviando…',en:'Sending…'},success:{es:'¡Listo! Recibimos tu solicitud y te contactaremos pronto.',en:'Done! We received your request and will contact you soon.'},error:{es:'No se pudo enviar. Intenta de nuevo o llámanos al (813) 729-2525.',en:'Something went wrong. Please try again or call us at (813) 729-2525.'}};
  const lang=()=>document.documentElement.lang||'en';
  f.addEventListener('submit',async e=>{
    e.preventDefault(); sb.disabled=true; st.textContent=M.sending[lang()]; st.className='form-status';
    try{
      const r=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(f)))});
      const d=await r.json();
      st.textContent=M[d.success?'success':'error'][lang()]; st.className='form-status '+(d.success?'success':'error'); if(d.success)f.reset();
    }catch(err){st.textContent=M.error[lang()];st.className='form-status error';}
    finally{sb.disabled=false;}
  });
})();
