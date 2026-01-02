document.addEventListener('DOMContentLoaded', ()=>{
  // Menu toggle
  const menuBtn = document.querySelector('.menu-btn');
  const nav = document.querySelector('.modern-nav');
  if(menuBtn && nav) menuBtn.addEventListener('click', ()=> nav.style.display = nav.style.display === 'flex' ? 'none' : 'flex');

  // Card sliders
  document.querySelectorAll('.card').forEach(card=>{
    const slides = card.querySelector('.slides');
    if(!slides) return;
    const count = slides.children.length;
    let idx = 0; let iv = null;
    function go(i){ idx = (i + count) % count; slides.style.transform = `translateX(-${idx*100}%)`; }
    function start(){ if(iv) return; iv = setInterval(()=> go(idx+1), 3200); }
    function stop(){ if(iv){ clearInterval(iv); iv=null; } }
    go(0); start();
    card.addEventListener('mouseenter', ()=>{ go(idx+1); stop(); start(); });
    card.addEventListener('mouseleave', ()=> start());
    const prev = card.querySelector('.prev'); if(prev) prev.addEventListener('click', (e)=>{ e.stopPropagation(); go(idx-1); });
    // touch swipe
    let sx=0; card.addEventListener('touchstart', e=> sx = e.changedTouches[0].screenX,{passive:true});
    card.addEventListener('touchend', e=>{ const ex = e.changedTouches[0].screenX; const d = sx-ex; if(Math.abs(d)>40) { if(d>0) go(idx+1); else go(idx-1); } });
  });

  // Testimonial rotation
  const tests = document.querySelectorAll('.test');
  if(tests.length>0){
    let t = 0; function rot(){ tests.forEach((el,i)=> el.style.opacity = (i===t?1:0.25)); t = (t+1)%tests.length; }
    rot(); setInterval(rot,4000);
  }

  // Entrance animation
  setTimeout(()=> document.querySelectorAll('.card, .sec-title, .hero-inner').forEach(el=> el.style.opacity=1),200);
});
