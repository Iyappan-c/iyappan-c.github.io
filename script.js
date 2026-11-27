/**
 * Iyappan C — Portfolio
 */
(function () {
    'use strict';

    const $ = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
    const root = document.documentElement;

    /* ---------- Theme toggle ---------- */
    const themeBtn = $('#themeToggle');
    const setThemeIcon = () => {
        const dark = root.getAttribute('data-theme') === 'dark';
        themeBtn.innerHTML = dark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
        themeBtn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    };
    if (themeBtn) {
        setThemeIcon();
        themeBtn.addEventListener('click', () => {
            const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            root.setAttribute('data-theme', next);
            localStorage.setItem('theme', next);
            setThemeIcon();
        });
    }

    /* ---------- Mobile menu ---------- */
    const menuBtn = $('#menuBtn');
    const navLinks = $('#navLinks');
    const closeMenu = () => {
        navLinks.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.innerHTML = '<i class="fas fa-bars"></i>';
    };
    if (menuBtn && navLinks) {
        menuBtn.addEventListener('click', () => {
            const open = navLinks.classList.toggle('open');
            menuBtn.setAttribute('aria-expanded', String(open));
            menuBtn.innerHTML = open ? '<i class="fas fa-xmark"></i>' : '<i class="fas fa-bars"></i>';
        });
        $$('a', navLinks).forEach(a => a.addEventListener('click', closeMenu));
        document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
    }

    /* ---------- Nav border, back-to-top ---------- */
    const nav = $('#nav');
    const toTop = $('#toTop');
    const onScroll = () => {
        const y = window.scrollY;
        nav && nav.classList.toggle('scrolled', y > 8);
        toTop && toTop.classList.toggle('show', y > 600);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    toTop && toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    /* ---------- Active nav link ---------- */
    const links = $$('.nav-links a');
    const sections = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
    if ('IntersectionObserver' in window) {
        const spy = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
                }
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        sections.forEach(s => spy.observe(s));
    }

    /* ---------- Reveal on scroll ---------- */
    const reveals = $$('.reveal');
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in');
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        reveals.forEach(el => io.observe(el));
    } else {
        reveals.forEach(el => el.classList.add('in'));
    }

    /* ---------- Contact form (sends via FormSubmit) ---------- */
    const form = $('#contactForm');
    const status = $('#formStatus');
    const setStatus = (msg, type) => {
        status.textContent = msg;
        status.className = 'form-status' + (type ? ' ' + type : '');
    };
    if (form) {
        form.addEventListener('submit', async e => {
            e.preventDefault();

            const required = $$('[required]', form);
            let firstBad = null;
            required.forEach(f => {
                const bad = !f.value.trim() || (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim()));
                f.classList.toggle('invalid', bad);
                if (bad && !firstBad) firstBad = f;
            });
            if (firstBad) {
                setStatus('Please fill in the highlighted fields with valid details.', 'err');
                firstBad.focus();
                return;
            }

            const btn = $('button[type="submit"]', form);
            const label = $('span', btn);
            btn.disabled = true;
            label.textContent = 'Sending…';
            setStatus('', '');

            try {
                const endpoint = form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/');
                const res = await fetch(endpoint, {
                    method: 'POST',
                    headers: { 'Accept': 'application/json' },
                    body: new FormData(form)
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok || data.success === false || data.success === 'false') {
                    throw new Error(data.message || 'Request failed');
                }
                form.reset();
                setStatus('Thanks! Your message has been sent. I’ll get back to you soon.', 'ok');
            } catch (err) {
                setStatus('Sorry, the message could not be sent. Please email me directly at iyappan0.c@gmail.com.', 'err');
            } finally {
                btn.disabled = false;
                label.textContent = 'Send message';
            }
        });

        $$('input, textarea', form).forEach(f => f.addEventListener('input', () => f.classList.remove('invalid')));
    }

    /* ---------- Footer year ---------- */
    const year = $('#year');
    if (year) year.textContent = new Date().getFullYear();
})();
