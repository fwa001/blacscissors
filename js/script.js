// Main site JS: theme toggle, testimonials fade, lightbox gallery, mobile menu
(function(){
    const addReveal = () => {
        const nodes = document.querySelectorAll('.section-header, .collection-card, .process-step, .about-content, .testimonial-card');
        nodes.forEach(n => n.classList.add('reveal'));
        const io = new IntersectionObserver((entries) => {
            entries.forEach(e => {
                if(e.isIntersecting){
                    e.target.classList.add('show');
                    io.unobserve(e.target);
                }
            });
        }, { threshold: 0.15 });
        nodes.forEach(n => io.observe(n));
    };
    if(document.readyState === 'loading'){
        document.addEventListener('DOMContentLoaded', addReveal);
    }else{
        addReveal();
    }
    // Theme toggle
    const toggle = document.getElementById('themeToggle');
    const body = document.body;
    function applyTheme(isDark){
        if(isDark){ body.classList.add('dark-mode'); toggle.setAttribute('aria-pressed','true'); }
        else { body.classList.remove('dark-mode'); toggle.setAttribute('aria-pressed','false'); }
    }
    try{
        const saved = localStorage.getItem('blac-theme');
        applyTheme(saved === 'dark');
    }catch(e){/* ignore storage errors */}
    if(toggle){
        toggle.addEventListener('click', () => {
            const isDark = body.classList.toggle('dark-mode');
            try{ localStorage.setItem('blac-theme', isDark ? 'dark' : 'light'); }catch(e){}
            toggle.setAttribute('aria-pressed', isDark ? 'true' : 'false');
        });
    }

    // Testimonials fade
    const wrap = document.querySelector('.testimonial-slider');
    if(wrap){
        const cards = Array.from(wrap.children);
        let tIndex = 0;
        function show(i){ cards.forEach((c, idx) => c.classList.toggle('active', idx === i)); }
        function next(){ tIndex = (tIndex + 1) % cards.length; show(tIndex); }
        show(tIndex);
        let tId = setInterval(next, 4500);
        const prevBtn = document.querySelector('.testimonial-controls .prev-btn');
        const nextBtn = document.querySelector('.testimonial-controls .next-btn');
        if(prevBtn) prevBtn.addEventListener('click', () => { tIndex = (tIndex - 1 + cards.length) % cards.length; show(tIndex); clearInterval(tId); tId = setInterval(next,4500); });
        if(nextBtn) nextBtn.addEventListener('click', () => { next(); clearInterval(tId); tId = setInterval(next,4500); });
        // Keyboard navigation for testimonials
        document.addEventListener('keydown', (e) => {
            if (document.activeElement && (document.activeElement.closest('.testimonial-slider') || document.activeElement.classList.contains('testimonial-card'))) {
                if (e.key === 'ArrowRight') { e.preventDefault(); next(); clearInterval(tId); tId = setInterval(next,4500); }
                if (e.key === 'ArrowLeft') { e.preventDefault(); tIndex = (tIndex - 1 + cards.length) % cards.length; show(tIndex); clearInterval(tId); tId = setInterval(next,4500); }
            }
        });
        wrap.addEventListener('mouseenter', () => clearInterval(tId));
        wrap.addEventListener('mouseleave', () => { clearInterval(tId); tId = setInterval(next,4500); });
        wrap.addEventListener('focusin', () => clearInterval(tId));
        wrap.addEventListener('focusout', () => { clearInterval(tId); tId = setInterval(next,4500); });
    }

    // Lightbox for collection images
    function createLightbox(){
        const lb = document.createElement('div');
        lb.id = 'lightbox';
        lb.style.position = 'fixed';
        lb.style.inset = 0;
        lb.style.display = 'none';
        lb.style.alignItems = 'center';
        lb.style.justifyContent = 'center';
        lb.style.background = 'rgba(0,0,0,0.8)';
        lb.style.zIndex = 9999;
        lb.innerHTML = '<div style="max-width:90%;max-height:90%;"><img id="lightbox-img" style="width:100%;height:auto;border-radius:8px;display:block;" src="" alt=""/></div>';
        document.body.appendChild(lb);
        lb.addEventListener('click', () => lb.style.display = 'none');
        return lb;
    }
    const lightbox = createLightbox();
    document.querySelectorAll('.collection-image img').forEach(img => {
        img.style.cursor = 'zoom-in';
        img.addEventListener('click', () => {
            const lbImg = document.getElementById('lightbox-img');
            lbImg.src = img.src;
            lbImg.alt = img.alt || '';
            lightbox.style.display = 'flex';
        });
    });

    // Mobile menu toggling
    const mobileMenu = document.querySelector('.mobile-menu');
    const navLinks = document.querySelector('.nav-links');
    if(mobileMenu && navLinks){
        mobileMenu.addEventListener('click', () => {
            const isOpen = navLinks.classList.toggle('open');
            mobileMenu.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            if(isOpen){ // basic focus management: focus first link
                const first = navLinks.querySelector('a'); if(first) first.focus();
            }
        });
    }

    const cardSliders = Array.from(document.querySelectorAll('.card-slider'));
    cardSliders.forEach(slider => {
        const wrap = slider.querySelector('.card-slides');
        const imgs = Array.from(wrap.children);
        const prev = slider.querySelector('.card-prev');
        const next = slider.querySelector('.card-next');
        const isEnhanced = slider.classList.contains('enhanced');
        let dots = [];
        let progressBar = null;
        if(isEnhanced){
            const pag = document.createElement('div');
            pag.className = 'card-pagination';
            imgs.forEach((_, i) => {
                const d = document.createElement('button');
                d.className = 'dot';
                d.setAttribute('aria-label', `Slide ${i+1}`);
                d.addEventListener('click', () => { idx = i; show(idx); stop(); });
                pag.appendChild(d);
                dots.push(d);
            });
            const prog = document.createElement('div');
            prog.className = 'card-progress';
            const bar = document.createElement('div');
            bar.className = 'card-progress-bar';
            prog.appendChild(bar);
            slider.appendChild(prog);
            slider.appendChild(pag);
            progressBar = bar;
        }
        let idx = 0;
        function show(i){
            wrap.style.transform = `translateX(-${i * 100}%)`;
            if(isEnhanced){ dots.forEach((d, di) => d.classList.toggle('active', di === i)); }
        }
        function n(){ idx = (idx + 1) % imgs.length; show(idx); if(isEnhanced){ resetProgress(); animateProgress(); } }
        let id = null;
        const intervalMs = isEnhanced ? 2800 : 1200;
        function resetProgress(){
            if(progressBar){
                progressBar.style.transition = 'none';
                progressBar.style.width = '0%';
                void progressBar.offsetWidth;
                progressBar.style.transition = `width ${intervalMs}ms linear`;
            }
        }
        function animateProgress(){ if(progressBar){ progressBar.style.width = '100%'; } }
        function start(){ if(id) return; if(isEnhanced){ resetProgress(); animateProgress(); } id = setInterval(n, intervalMs); }
        function stop(){ if(id){ clearInterval(id); id = null; } if(isEnhanced && progressBar){ progressBar.style.transition = 'none'; progressBar.style.width = '0%'; } }
        if(prev) prev.addEventListener('click', () => { idx = (idx - 1 + imgs.length) % imgs.length; show(idx); stop(); });
        if(next) next.addEventListener('click', () => { n(); stop(); });
        show(idx);
        if(isEnhanced){ start(); }
        slider.addEventListener('mouseenter', () => start());
        slider.addEventListener('mouseleave', () => stop());
        slider.addEventListener('focusin', () => start());
        slider.addEventListener('focusout', () => stop());
        slider.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight') {
                e.preventDefault();
                idx = (idx + 1) % imgs.length;
                show(idx);
                stop();
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                idx = (idx - 1 + imgs.length) % imgs.length;
                show(idx);
                stop();
            }
        });
        let startX = 0;
        let isTouching = false;
        slider.addEventListener('touchstart', (e) => {
            isTouching = true;
            startX = e.touches[0].clientX;
            stop();
        }, {passive: true});
        slider.addEventListener('touchmove', (e) => {
            if (!isTouching) return;
            const dx = e.touches[0].clientX - startX;
            if (Math.abs(dx) > 40) {
                if (dx < 0) {
                    idx = (idx + 1) % imgs.length;
                } else {
                    idx = (idx - 1 + imgs.length) % imgs.length;
                }
                show(idx);
                isTouching = false;
            }
        }, {passive: true});
        slider.addEventListener('touchend', () => { isTouching = false; });
    });
    const insta = document.querySelector('.instagram-reel iframe');
    if(insta){
        const io2 = new IntersectionObserver((es) => {
            es.forEach(e => {
                if(e.isIntersecting && !insta.src){
                    insta.src = insta.getAttribute('data-src');
                    io2.unobserve(insta);
                    syncHeights();
                }
            });
        }, { threshold: 0.3 });
        io2.observe(insta);
    }
    const reelFrame = document.querySelector('.reel-frame');
    const tSlider = document.querySelector('.testimonial-column .testimonial-slider');
    function syncHeights(){
        if(reelFrame && tSlider){
            const h = reelFrame.clientHeight;
            if(h > 0){ tSlider.style.minHeight = h + 'px'; }
        }
    }
    window.addEventListener('resize', syncHeights);
    if(reelFrame){
        try {
            const ro = new ResizeObserver(syncHeights);
            ro.observe(reelFrame);
        } catch(e) {}
        syncHeights();
    }
})();
