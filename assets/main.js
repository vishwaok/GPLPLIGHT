// ===== Green Powers shared behavior =====

// Always start each page load at the top (stop the browser restoring the
// previous page's scroll position when navigating between pages).
if('scrollRestoration' in history){ history.scrollRestoration = 'manual'; }
window.scrollTo(0,0);
window.addEventListener('pageshow', function(e){
  // e.persisted = restored from back/forward cache; leave scroll as-is there
  if(!e.persisted){ window.scrollTo(0,0); }
});

document.addEventListener('DOMContentLoaded', function(){
  window.scrollTo(0,0);

  // nav scroll state
  const nav = document.getElementById('nav');
  if(nav){
    window.addEventListener('scroll',()=>{ nav.classList.toggle('scrolled', window.scrollY>20); });
  }

  // mobile drawer
  const burger = document.getElementById('burger');
  const drawer = document.getElementById('mobileDrawer');
  if(burger && drawer){
    burger.addEventListener('click',()=> drawer.classList.toggle('open'));
    drawer.querySelectorAll('a').forEach(a=> a.addEventListener('click', ()=> drawer.classList.remove('open')));
    const closeBtn = drawer.querySelector('.m-close');
    if(closeBtn) closeBtn.addEventListener('click', ()=> drawer.classList.remove('open'));
  }

  // cursor glow (skip on touch devices)
  const glow = document.getElementById('cursorGlow');
  if(glow && matchMedia('(hover:hover)').matches){
    window.addEventListener('mousemove',e=>{ glow.style.left = e.clientX+'px'; glow.style.top = e.clientY+'px'; });
  }

  // counters
  const counters = document.querySelectorAll('[data-count]');
  if(counters.length){
    const counterObs = new IntersectionObserver((entries)=>{
      entries.forEach(en=>{
        if(en.isIntersecting){
          const el = en.target; const target = +el.dataset.count; const suffix = el.dataset.suffix || ''; let cur=0;
          const step = Math.max(1, Math.round(target/60));
          const t = setInterval(()=>{ cur+=step; if(cur>=target){cur=target; clearInterval(t);} el.textContent=cur+suffix; },24);
          counterObs.unobserve(el);
        }
      });
    },{threshold:.5});
    counters.forEach(c=>counterObs.observe(c));
  }

  // reveal on scroll
  const revealEls = document.querySelectorAll('.reveal, .reveal-stagger');
  if(revealEls.length){
    const revealObs = new IntersectionObserver((entries)=>{
      entries.forEach(en=>{
        if(en.isIntersecting){
          en.target.classList.add('show');
          if(en.target.classList.contains('reveal-stagger')){
            en.target.querySelectorAll('.rs-child').forEach((c,i)=>{ c.style.transitionDelay=(i*0.08)+'s'; });
          }
          revealObs.unobserve(en.target);
        }
      });
    },{threshold:.12});
    revealEls.forEach(e=>revealObs.observe(e));
  }

  // tilt cards (disabled on touch)
  if(matchMedia('(hover:hover)').matches){
    document.querySelectorAll('[data-tilt]').forEach(card=>{
      card.addEventListener('mousemove',e=>{
        const r = card.getBoundingClientRect();
        const x = e.clientX-r.left, y = e.clientY-r.top;
        const rx = ((y/r.height)-0.5) * -12;
        const ry = ((x/r.width)-0.5) * 12;
        card.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
        card.style.setProperty('--mx', x+'px'); card.style.setProperty('--my', y+'px');
      });
      card.addEventListener('mouseleave',()=>{ card.style.transform='perspective(700px) rotateX(0) rotateY(0)'; });
    });
  }

  // faq accordion
  document.querySelectorAll('.faq-item').forEach(item=>{
    const a = item.querySelector('.faq-a');
    if(item.classList.contains('open')) a.style.maxHeight = a.scrollHeight+'px';
    item.querySelector('.faq-q').addEventListener('click',()=>{
      const isOpen = item.classList.contains('open');
      item.closest('.faq-list').querySelectorAll('.faq-item.open').forEach(o=>{ o.classList.remove('open'); o.querySelector('.faq-a').style.maxHeight=null; });
      if(!isOpen){ item.classList.add('open'); a.style.maxHeight = a.scrollHeight+'px'; }
    });
  });

  // stage 3D parallax
  const stage = document.getElementById('stage3d');
  const orb = document.getElementById('orbCore');
  if(stage && orb && matchMedia('(hover:hover)').matches){
    stage.addEventListener('mousemove', e=>{
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left)/r.width - .5;
      const y = (e.clientY - r.top)/r.height - .5;
      orb.style.transform = `rotateY(${x*40}deg) rotateX(${-y*40}deg)`;
      orb.style.animationPlayState='paused';
    });
    stage.addEventListener('mouseleave',()=>{ orb.style.animationPlayState='running'; orb.style.transform=''; });
  }

  // form success messages (FormSubmit redirects back with ?sent=1 / ?subscribed=1)
  const qs = new URLSearchParams(window.location.search);
  function flash(target, text, inside){
    if(!target) return;
    const m=document.createElement('p'); m.className='form-msg'; m.setAttribute('role','status'); m.textContent=text;
    if(inside) target.appendChild(m); else target.insertAdjacentElement('afterend', m);
    const go=()=> setTimeout(()=> m.scrollIntoView({behavior:'smooth',block:'center'}), 350);
    if(document.readyState==='complete') go(); else window.addEventListener('load', go);
  }
  if(qs.get('sent')==='1') flash(document.getElementById('contactForm'), 'Thank you! Your enquiry has been sent. Our team will reach out within one business day.', true);
  if(qs.get('subscribed')==='1') flash(document.querySelector('.newsletter-form'), 'Thanks for subscribing! You will hear from us soon.');
  // prevent double submits
  document.querySelectorAll('form[action*="formsubmit.co"]').forEach(f=>{
    f.addEventListener('submit',()=>{ const b=f.querySelector('button[type=submit]'); if(b){ b.disabled=true; b.style.opacity=.7; } });
  });

  // canvas particle field
  const canvas = document.getElementById('field');
  if(canvas){
    const ctx = canvas.getContext('2d');
    let w,h,points=[];
    function resize(){ w=canvas.width=window.innerWidth; h=canvas.height=Math.min(900, window.innerHeight); }
    function initPoints(){
      points = [];
      const count = Math.min(60, Math.floor(w/30));
      for(let i=0;i<count;i++){
        points.push({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.22,vy:(Math.random()-.5)*.22});
      }
    }
    resize(); initPoints();
    window.addEventListener('resize',()=>{ resize(); initPoints(); });
    function draw(){
      ctx.clearRect(0,0,w,h);
      for(const p of points){
        p.x+=p.vx; p.y+=p.vy;
        if(p.x<0||p.x>w) p.vx*=-1;
        if(p.y<0||p.y>h) p.vy*=-1;
      }
      for(let i=0;i<points.length;i++){
        for(let j=i+1;j<points.length;j++){
          const a=points[i], b=points[j];
          const d = Math.hypot(a.x-b.x, a.y-b.y);
          if(d<130){
            ctx.strokeStyle = `rgba(92,138,0,${0.09*(1-d/130)})`;
            ctx.lineWidth=1;
            ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
          }
        }
      }
      ctx.fillStyle = 'rgba(92,138,0,0.5)';
      for(const p of points){ ctx.beginPath(); ctx.arc(p.x,p.y,1.6,0,Math.PI*2); ctx.fill(); }
      requestAnimationFrame(draw);
    }
    draw();
  }
});
