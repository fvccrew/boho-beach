/* ============================================
   BOHO BEACH — COMMON.JS
   Comportements partagés par toutes les pages.
   Vanilla JS — aucune librairie externe.

   La page d'accueil (index.html) définit
   `window.__bohoDeferCommonInit = true` avant de charger ce
   fichier : le préloadeur y contrôle le moment du lancement, qui
   se fait alors via un appel explicite à Boho.initCommon().
   Les autres pages s'initialisent seules au DOMContentLoaded.
   ============================================ */

(function () {
    'use strict';

    function splitText() {
        document.querySelectorAll('[data-split]:not([data-split-done])').forEach(el => {
            el.setAttribute('data-split-done', '');
            const html = el.innerHTML;
            const parts = html.match(/<em>[^<]+<\/em>|[^\s]+/g) || [];
            el.innerHTML = parts.map(part => {
                if (part.startsWith('<em>')) {
                    const inner = part.replace(/<\/?em>/g, '');
                    return `<span class="split-word"><span class="split-word-inner"><em>${inner}</em></span></span>`;
                }
                return `<span class="split-word"><span class="split-word-inner">${part}</span></span>`;
            }).join(' ');
        });
    }

    function revealOnScroll() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');

                const splitContainer = entry.target.matches('[data-split]')
                    ? entry.target
                    : entry.target.querySelector('[data-split]');
                if (splitContainer) {
                    splitContainer.querySelectorAll('.split-word-inner').forEach((w, i) => {
                        setTimeout(() => w.classList.add('is-visible'), i * 50);
                    });
                }
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -80px 0px' });

        document.querySelectorAll('[data-fade]').forEach(el => observer.observe(el));
        document.querySelectorAll('[data-split]').forEach(el => observer.observe(el));
    }

    function revealImages() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-revealed');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -30px 0px' });

        document.querySelectorAll('.grid__media, .compose').forEach(el => observer.observe(el));
    }

    /* Cascade générique : tout conteneur portant data-cascade="<sélecteur>"
       fait apparaître ses enfants correspondants en quinconce dès qu'il
       entre dans le viewport. Remplace le JS dupliqué par page. */
    function initCascade() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const sel = entry.target.getAttribute('data-cascade');
                const items = sel ? entry.target.querySelectorAll(sel) : [];
                items.forEach((item, i) => {
                    setTimeout(() => item.classList.add('is-visible'), i * 90);
                });
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.1 });

        document.querySelectorAll('[data-cascade]').forEach(el => observer.observe(el));
    }

    function magneticButtons() {
        document.querySelectorAll('.btn').forEach(btn => {
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
            });
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = 'translate(0, 0)';
            });
        });
    }

    function headerOnScroll() {
        const header = document.getElementById('header');
        if (!header) return;
        const update = () => {
            if (window.scrollY > 60) header.classList.add('scrolled');
            else header.classList.remove('scrolled');
        };
        window.addEventListener('scroll', update, { passive: true });
        update();
    }

    function burgerMenu() {
        const burger = document.getElementById('burger');
        const mobileMenu = document.getElementById('mobileMenu');
        if (!burger || !mobileMenu) return;

        burger.addEventListener('click', () => {
            burger.classList.toggle('active');
            mobileMenu.classList.toggle('active');
            document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
        });
        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                burger.classList.remove('active');
                mobileMenu.classList.remove('active');
                document.body.style.overflow = '';
            });
        });
    }

    function footerYear() {
        const y = document.getElementById('year');
        if (y) y.textContent = new Date().getFullYear();
    }

    /* Hero secondaire (page-hero) : entrée + parallax léger au scroll.
       Ne s'applique pas au hero vidéo de l'accueil, géré à part dans main.js. */
    function pageHeroEntrance() {
        const bg = document.querySelector('.page-hero__bg');
        const eyebrow = document.querySelector('.page-hero__eyebrow');
        const lines = document.querySelectorAll('.page-hero .hero__line-inner');
        const sub = document.querySelector('.page-hero__sub');
        if (!bg && !eyebrow && lines.length === 0 && !sub) return;

        if (bg) bg.style.transform = 'scale(1.15)';
        if (eyebrow) { eyebrow.style.opacity = '0'; eyebrow.style.transform = 'translateY(20px)'; }
        lines.forEach(l => l.style.transform = 'translateY(110%)');
        if (sub) { sub.style.opacity = '0'; sub.style.transform = 'translateY(20px)'; }

        requestAnimationFrame(() => {
            setTimeout(() => {
                if (bg) {
                    bg.style.transition = 'transform 2.2s cubic-bezier(0.2, 0, 0.2, 1)';
                    bg.style.transform = 'scale(1)';
                }
            }, 50);
            setTimeout(() => {
                if (eyebrow) {
                    eyebrow.style.transition = 'opacity 1s ease, transform 1s ease';
                    eyebrow.style.opacity = '1';
                    eyebrow.style.transform = 'translateY(0)';
                }
            }, 300);
            lines.forEach((line, i) => {
                setTimeout(() => {
                    line.style.transition = 'transform 1.2s cubic-bezier(0.2, 0, 0.2, 1)';
                    line.style.transform = 'translateY(0)';
                }, 600 + i * 200);
            });
            setTimeout(() => {
                if (sub) {
                    sub.style.transition = 'opacity 1s ease, transform 1s ease';
                    sub.style.opacity = '1';
                    sub.style.transform = 'translateY(0)';
                }
            }, 1200);
        });

        const heroSection = document.querySelector('.page-hero');
        if (bg && heroSection) {
            let ticking = false;
            function update() {
                const rect = heroSection.getBoundingClientRect();
                if (rect.bottom < 0 || rect.top > window.innerHeight) { ticking = false; return; }
                const progress = -rect.top / rect.height;
                bg.style.transform = `translateY(${progress * 60}px) scale(1)`;
                ticking = false;
            }
            window.addEventListener('scroll', () => {
                if (!ticking) { requestAnimationFrame(update); ticking = true; }
            }, { passive: true });
        }
    }

    /* Parallax doux : décale le CADRE (pas l'image, qui gère déjà sa
       propre transition de reveal/hover) pour éviter tout conflit de
       transition CSS entre les deux effets. */
    function sectionParallax() {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        if (window.innerWidth <= 700) return;

        const targets = Array.from(document.querySelectorAll('.grid__media, .compose__main'));
        if (!targets.length) return;
        let ticking = false;

        function update() {
            const vh = window.innerHeight;
            targets.forEach(el => {
                const rect = el.getBoundingClientRect();
                if (rect.bottom < 0 || rect.top > vh) return;
                const center = rect.top + rect.height / 2 - vh / 2;
                const shift = Math.max(-22, Math.min(22, center * -0.05));
                el.style.transform = `translateY(${shift.toFixed(1)}px)`;
            });
            ticking = false;
        }
        window.addEventListener('scroll', () => {
            if (!ticking) { requestAnimationFrame(update); ticking = true; }
        }, { passive: true });
        update();
    }

    const Boho = {
        splitText, revealOnScroll, revealImages, initCascade,
        magneticButtons, headerOnScroll, burgerMenu, footerYear,
        pageHeroEntrance, sectionParallax,
        initCommon() {
            splitText();
            revealOnScroll();
            revealImages();
            initCascade();
            magneticButtons();
            headerOnScroll();
            burgerMenu();
            footerYear();
            pageHeroEntrance();
            sectionParallax();
        }
    };

    window.Boho = Boho;

    if (!window.__bohoDeferCommonInit) {
        document.addEventListener('DOMContentLoaded', () => Boho.initCommon());
    }
})();
