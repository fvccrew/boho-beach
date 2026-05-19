/* ============================================
   BOHO BEACH — RESTAURANT.JS
   Vanilla JS — aucune librairie externe
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

    const header = document.getElementById('header');

    /* ============================================
       PAGE HERO — animation d'entrée
       ============================================ */
    const pageHeroBg = document.querySelector('.page-hero__bg');
    const pageHeroEyebrow = document.querySelector('.page-hero__eyebrow');
    const pageHeroLines = document.querySelectorAll('.hero__line-inner');
    const pageHeroSub = document.querySelector('.page-hero__sub');

    // Init positions de départ
    if (pageHeroBg) {
        pageHeroBg.style.transform = 'scale(1.15)';
    }
    if (pageHeroEyebrow) {
        pageHeroEyebrow.style.opacity = '0';
        pageHeroEyebrow.style.transform = 'translateY(20px)';
    }
    pageHeroLines.forEach(l => l.style.transform = 'translateY(110%)');
    if (pageHeroSub) {
        pageHeroSub.style.opacity = '0';
        pageHeroSub.style.transform = 'translateY(20px)';
    }

    // Animation
    setTimeout(() => {
        if (pageHeroBg) {
            pageHeroBg.style.transition = 'transform 2.2s cubic-bezier(0.2, 0, 0.2, 1)';
            pageHeroBg.style.transform = 'scale(1)';
        }
    }, 50);

    setTimeout(() => {
        if (pageHeroEyebrow) {
            pageHeroEyebrow.style.transition = 'opacity 1s ease, transform 1s ease';
            pageHeroEyebrow.style.opacity = '1';
            pageHeroEyebrow.style.transform = 'translateY(0)';
        }
    }, 300);

    pageHeroLines.forEach((line, i) => {
        setTimeout(() => {
            line.style.transition = 'transform 1.2s cubic-bezier(0.2, 0, 0.2, 1)';
            line.style.transform = 'translateY(0)';
        }, 600 + i * 200);
    });

    setTimeout(() => {
        if (pageHeroSub) {
            pageHeroSub.style.transition = 'opacity 1s ease, transform 1s ease';
            pageHeroSub.style.opacity = '1';
            pageHeroSub.style.transform = 'translateY(0)';
        }
    }, 1200);

    /* ============================================
       SPLIT TEXT (mot par mot, gère em)
       ============================================ */
    document.querySelectorAll('[data-split]').forEach(el => {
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

    /* ============================================
       REVEAL AU SCROLL
       ============================================ */
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');

                // Animer les mots
                const splitContainer = entry.target.matches('[data-split]')
                    ? entry.target
                    : entry.target.querySelector('[data-split]');
                if (splitContainer) {
                    const words = splitContainer.querySelectorAll('.split-word-inner');
                    words.forEach((w, i) => {
                        setTimeout(() => w.classList.add('is-visible'), i * 50);
                    });
                }

                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -80px 0px' });

    document.querySelectorAll('[data-fade]').forEach(el => observer.observe(el));
    document.querySelectorAll('[data-split]').forEach(el => observer.observe(el));

    /* ============================================
       MENU ITEMS — apparition en cascade
       ============================================ */
    const menuItemsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const items = entry.target.querySelectorAll('.menu__item');
                items.forEach((item, i) => {
                    setTimeout(() => {
                        item.classList.add('is-visible');
                    }, i * 100);
                });
                menuItemsObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.menu__category').forEach(cat => {
        menuItemsObserver.observe(cat);
    });

    /* ============================================
       REVEAL IMAGES (rideau crème)
       ============================================ */
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-revealed');
                imageObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -30px 0px' });

    document.querySelectorAll('.grid__media').forEach(el => imageObserver.observe(el));

    /* ============================================
       PARALLAX PAGE-HERO BG
       ============================================ */
    const heroSection = document.querySelector('.page-hero');
    if (pageHeroBg && heroSection) {
        let ticking = false;

        function updateHeroParallax() {
            const rect = heroSection.getBoundingClientRect();
            if (rect.bottom < 0 || rect.top > window.innerHeight) {
                ticking = false;
                return;
            }
            const scrolled = -rect.top;
            const progress = scrolled / rect.height;
            const translate = progress * 60;
            pageHeroBg.style.transform = `translateY(${translate}px) scale(1)`;
            ticking = false;
        }

        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(updateHeroParallax);
                ticking = true;
            }
        }, { passive: true });
    }

    /* ============================================
       BOUTONS MAGNÉTIQUES
       ============================================ */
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

    /* ============================================
       HEADER AU SCROLL
       ============================================ */
    window.addEventListener('scroll', () => {
        if (window.scrollY > 60) header.classList.add('scrolled');
        else header.classList.remove('scrolled');
    }, { passive: true });

    /* ============================================
       BURGER MENU
       ============================================ */
    const burger = document.getElementById('burger');
    const mobileMenu = document.getElementById('mobileMenu');
    if (burger && mobileMenu) {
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

    /* ============================================
       FOOTER YEAR
       ============================================ */
    const y = document.getElementById('year');
    if (y) y.textContent = new Date().getFullYear();
});