/* ============================================
   BOHO BEACH — MAIN.JS (accueil)
   Vanilla JS — aucune librairie externe
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

    const intro = document.getElementById('intro');
    const introVideo = document.getElementById('introVideo');
    const header = document.getElementById('header');
    const introPlayed = sessionStorage.getItem('bohoIntroPlayed');

    /* ============================================
       INTRO
       ============================================ */
    if (introPlayed) {
        intro.style.display = 'none';
        header.style.opacity = '1';
        playHero();
        initAll();
    } else {
        runIntro();
    }

    function runIntro() {
        if (introVideo) introVideo.play().catch(() => {});

        const logo = document.querySelector('.intro__logo');
        const line = document.querySelector('.intro__line');
        const letters = document.querySelectorAll('.intro__letter');
        const tagline = document.querySelector('.intro__tagline');
        const inner = document.querySelector('.intro__inner');
        const shutterTop = document.querySelector('.intro__shutter--top');
        const shutterBot = document.querySelector('.intro__shutter--bottom');

        // 1. Logo apparaît
        setTimeout(() => {
            logo.style.transition = 'opacity 1.4s cubic-bezier(0.2, 0, 0.2, 1), transform 1.4s cubic-bezier(0.2, 0, 0.2, 1)';
            logo.style.opacity = '1';
            logo.style.transform = 'scale(1)';
        }, 100);

        // 2. Ligne se trace
        setTimeout(() => {
            line.style.transition = 'width 1s cubic-bezier(0.4, 0, 0.2, 1)';
            line.style.width = '320px';
        }, 1100);

        // 3. Lettres apparaissent
        setTimeout(() => {
            letters.forEach((letter, i) => {
                setTimeout(() => {
                    letter.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
                    letter.style.opacity = '1';
                    letter.style.transform = 'translateY(0)';
                }, i * 60);
            });
        }, 1700);

        // 4. Tagline
        setTimeout(() => {
            tagline.style.transition = 'opacity 0.8s ease';
            tagline.style.opacity = '1';
        }, 2700);

        // 5. Fade out du contenu + volets se ferment
        setTimeout(() => {
            inner.style.transition = 'opacity 0.5s ease';
            inner.style.opacity = '0';

            setTimeout(() => {
                shutterTop.style.transition = 'transform 1s cubic-bezier(0.65, 0, 0.35, 1)';
                shutterBot.style.transition = 'transform 1s cubic-bezier(0.65, 0, 0.35, 1)';
                shutterTop.style.transform = 'translateY(0)';
                shutterBot.style.transform = 'translateY(0)';
            }, 300);

            setTimeout(() => {
                intro.style.display = 'none';
                sessionStorage.setItem('bohoIntroPlayed', 'true');
                header.style.transition = 'opacity 0.6s ease';
                header.style.opacity = '1';
                playHero();
                initAll();
            }, 1550);
        }, 5000);
    }

    /* ============================================
       HERO — animation d'entrée
       ============================================ */
    function playHero() {
        const heroBg = document.querySelector('.hero__bg');
        const heroEyebrow = document.querySelector('.hero__eyebrow');
        const heroLines = document.querySelectorAll('.hero__line-inner');
        const heroSub = document.querySelector('.hero__sub');
        const heroCta = document.querySelector('.hero__cta');
        const heroScroll = document.querySelector('.hero__scroll');

        // BG zoom out
        if (heroBg) {
            heroBg.style.transition = 'transform 2.5s cubic-bezier(0.2, 0, 0.2, 1)';
            heroBg.style.transform = 'scale(1)';
        }

        setTimeout(() => {
            if (heroEyebrow) {
                heroEyebrow.style.transition = 'opacity 1s ease, transform 1s ease';
                heroEyebrow.style.opacity = '1';
                heroEyebrow.style.transform = 'translateY(0)';
            }
        }, 400);

        heroLines.forEach((line, i) => {
            setTimeout(() => {
                line.style.transition = 'transform 1.2s cubic-bezier(0.2, 0, 0.2, 1)';
                line.style.transform = 'translateY(0)';
            }, 700 + i * 200);
        });

        setTimeout(() => {
            if (heroSub) {
                heroSub.style.transition = 'opacity 1s ease';
                heroSub.style.opacity = '1';
            }
        }, 1500);

        setTimeout(() => {
            if (heroCta) {
                heroCta.style.transition = 'opacity 0.9s ease';
                heroCta.style.opacity = '1';
            }
        }, 1800);

        setTimeout(() => {
            if (heroScroll) {
                heroScroll.style.transition = 'opacity 0.8s ease';
                heroScroll.style.opacity = '1';
            }
        }, 2100);
    }

    /* ============================================
       INIT ALL — Animations scroll & interactions
       ============================================ */
    function initAll() {
        splitText();
        revealOnScroll();
        revealImages();
        parallaxHeroBg();
        magneticButtons();
        headerOnScroll();
        burgerMenu();
        footerYear();
    }

    /* ===== SPLIT TEXT (mot par mot, gère em) ===== */
    function splitText() {
        document.querySelectorAll('[data-split]').forEach(el => {
            const html = el.innerHTML;
            // On split en préservant les <em>...</em>
            // Pattern: soit un <em>mot</em>, soit un mot simple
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

    /* ===== REVEAL AU SCROLL ===== */
    function revealOnScroll() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');

                    // Animer les mots si data-split
                    if (entry.target.matches('[data-split]') || entry.target.querySelector('[data-split]')) {
                        const splitContainer = entry.target.matches('[data-split]') ? entry.target : entry.target.querySelector('[data-split]');
                        if (splitContainer) {
                            const words = splitContainer.querySelectorAll('.split-word-inner');
                            words.forEach((w, i) => {
                                setTimeout(() => {
                                    w.classList.add('is-visible');
                                }, i * 50);
                            });
                        }
                    }

                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -80px 0px' });

        document.querySelectorAll('[data-fade]').forEach(el => observer.observe(el));
        document.querySelectorAll('[data-split]').forEach(el => observer.observe(el));
    }

    /* ===== REVEAL IMAGES (rideau crème) ===== */
    function revealImages() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-revealed');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -30px 0px' });

        document.querySelectorAll('.grid__media').forEach(el => observer.observe(el));
    }

    /* ===== PARALLAX HERO BG ===== */
    function parallaxHeroBg() {
        const heroBg = document.querySelector('.hero__bg');
        const hero = document.querySelector('.hero');
        if (!heroBg || !hero) return;

        let ticking = false;

        function update() {
            const rect = hero.getBoundingClientRect();
            const scrolled = -rect.top;
            const progress = scrolled / rect.height;
            const translate = progress * 80;
            heroBg.style.transform = `translateY(${translate}px) scale(1)`;
            ticking = false;
        }

        window.addEventListener('scroll', () => {
            if (!ticking && hero.getBoundingClientRect().bottom > 0) {
                requestAnimationFrame(update);
                ticking = true;
            }
        }, { passive: true });
    }

    /* ===== BOUTONS MAGNÉTIQUES ===== */
    function magneticButtons() {
        const buttons = document.querySelectorAll('.btn');
        buttons.forEach(btn => {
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

    /* ===== HEADER AU SCROLL ===== */
    function headerOnScroll() {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 60) header.classList.add('scrolled');
            else header.classList.remove('scrolled');
        }, { passive: true });
    }

    /* ===== BURGER MENU ===== */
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

    /* ===== FOOTER YEAR ===== */
    function footerYear() {
        const y = document.getElementById('year');
        if (y) y.textContent = new Date().getFullYear();
    }
});