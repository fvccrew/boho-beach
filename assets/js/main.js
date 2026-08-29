/* ============================================
   BOHO BEACH — MAIN.JS (accueil)
   Vanilla JS — aucune librairie externe
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

    const preloader = document.getElementById('preloader');
    const header = document.getElementById('header');
    const introPlayed = sessionStorage.getItem('bohoIntroPlayed');

    /* ============================================
       PRÉLOADEUR
       ============================================ */
    if (introPlayed) {
        preloader.style.display = 'none';
        header.style.opacity = '1';
        playHero();
        initAll();
    } else {
        runPreloader();
    }

    function runPreloader() {
        const canvas = document.getElementById('preloaderCanvas');
        const ctx = canvas.getContext('2d');
        const ring = document.getElementById('preloaderRingProgress');
        const ringWrap = document.querySelector('.preloader__ring');
        const percentEl = document.getElementById('preloaderPercent');
        const content = document.getElementById('preloaderContent');
        const letters = document.querySelectorAll('.preloader__letter');
        const tagline = document.querySelector('.preloader__tagline');
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const RING_CIRC = 339.3;
        const START = performance.now();
        const MIN_DISPLAY_MS = 2200;

        let dpr = Math.min(window.devicePixelRatio || 1, 2);
        let W = 0, H = 0;
        function resize() {
            W = window.innerWidth;
            H = window.innerHeight;
            canvas.width = W * dpr;
            canvas.height = H * dpr;
            canvas.style.width = W + 'px';
            canvas.style.height = H + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        resize();
        window.addEventListener('resize', resize);

        /* ----- Progression réelle basée sur le chargement des assets ----- */
        let actualProgress = 0;
        const tasks = [
            loadImage('assets/img/logo.webp'),
            loadImage('assets/img/hero-pergola.webp'),
            (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve(),
            new Promise((resolve) => {
                if (document.readyState === 'complete') resolve();
                else window.addEventListener('load', () => resolve());
            })
        ];
        let doneCount = 0;
        tasks.forEach((task) => {
            Promise.resolve(task).catch(() => {}).then(() => {
                doneCount++;
                actualProgress = doneCount / tasks.length;
            });
        });

        function loadImage(src) {
            return new Promise((resolve) => {
                const img = new Image();
                img.onload = resolve;
                img.onerror = resolve;
                img.src = src;
            });
        }

        /* ----- Petite fonction de hash déterministe (scintillement) ----- */
        function pseudoRandom(n) {
            const x = Math.sin(n) * 10000;
            return x - Math.floor(x);
        }
        function hexToRgb(hex) {
            const n = parseInt(hex.replace('#', ''), 16);
            return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        function lerpColor(a, b, t) {
            const c1 = hexToRgb(a), c2 = hexToRgb(b);
            const r = Math.round(c1[0] + (c2[0] - c1[0]) * t);
            const g = Math.round(c1[1] + (c2[1] - c1[1]) * t);
            const bl = Math.round(c1[2] + (c2[2] - c1[2]) * t);
            return `rgb(${r}, ${g}, ${bl})`;
        }

        function drawWaveLayer(baseY, freq, amp, phase, color, alpha) {
            ctx.beginPath();
            ctx.moveTo(0, H);
            ctx.lineTo(0, baseY);
            for (let x = 0; x <= W; x += Math.max(8, W / 60)) {
                ctx.lineTo(x, baseY + Math.sin(x * freq + phase) * amp);
            }
            ctx.lineTo(W, baseY);
            ctx.lineTo(W, H);
            ctx.closePath();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = color;
            ctx.fill();
            ctx.globalAlpha = 1;
        }

        function drawGlitter(sunX, horizonY, p, t) {
            if (p < 0.12) return;
            const rows = 16;
            const reach = H - horizonY;
            ctx.save();
            for (let i = 0; i < rows; i++) {
                const rowY = horizonY + 8 + i * (reach / rows);
                const spread = 8 + i * (reach / rows) * 0.55;
                const count = 3 + Math.floor(i * 0.5);
                for (let j = 0; j < count; j++) {
                    const seed = i * 97 + j * 13;
                    const rand = pseudoRandom(seed + Math.floor(t * 2.5));
                    const x = sunX + (rand - 0.5) * spread * 2;
                    const flick = 0.25 + 0.75 * Math.abs(Math.sin(t * 6 + seed));
                    ctx.globalAlpha = flick * Math.min(1, (p - 0.12) / 0.5) * 0.85;
                    ctx.fillStyle = '#fff3d6';
                    ctx.fillRect(x, rowY, 1.5 + (i % 3) * 0.5, 1.5);
                }
            }
            ctx.restore();
            ctx.globalAlpha = 1;
        }

        function draw(p, t) {
            ctx.clearRect(0, 0, W, H);
            const horizonY = H * 0.62;

            const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
            sky.addColorStop(0, lerpColor('#0e120b', '#2a3527', p));
            sky.addColorStop(0.55, lerpColor('#182319', '#5c5636', p));
            sky.addColorStop(1, lerpColor('#233022', '#e8b978', p));
            ctx.fillStyle = sky;
            ctx.fillRect(0, 0, W, horizonY);

            const R = Math.min(W, H) * 0.085;
            const sunX = W / 2;
            const sunY = horizonY + R * 1.6 - p * (R * 3.4);

            const glowR = R * 3.4;
            const glow = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, glowR);
            glow.addColorStop(0, `rgba(243, 217, 164, ${0.15 + 0.55 * p})`);
            glow.addColorStop(1, 'rgba(243, 217, 164, 0)');
            ctx.fillStyle = glow;
            ctx.beginPath(); ctx.arc(sunX, sunY, glowR, 0, Math.PI * 2); ctx.fill();

            ctx.fillStyle = lerpColor('#caa25f', '#fbe7bd', p);
            ctx.beginPath(); ctx.arc(sunX, sunY, R, 0, Math.PI * 2); ctx.fill();

            ctx.fillStyle = lerpColor('#0d120b', '#3d4a3a', p);
            ctx.fillRect(0, horizonY, W, H - horizonY);

            drawGlitter(sunX, horizonY, p, t);

            drawWaveLayer(horizonY, 0.022, 12, t * 0.6, lerpColor('#141d13', '#caa25f', p), 0.5);
            drawWaveLayer(horizonY + H * 0.07, 0.03, 9, t * 0.9 + 2, lerpColor('#101710', '#b9925a', p * 0.9), 0.45);
            drawWaveLayer(horizonY + H * 0.15, 0.02, 18, t * 0.4 + 4, lerpColor('#0a0f09', '#3d4a3a', p), 0.7);

            if (burst > 0) {
                ctx.fillStyle = `rgba(255, 246, 224, ${burst * 0.85})`;
                ctx.fillRect(0, 0, W, H);
            }
        }

        /* ----- Boucle d'animation ----- */
        let displayProgress = 0;
        let burst = 0;
        let rafId = null;
        let exiting = false;

        function tick(now) {
            const t = (now - START) / 1000;
            const target = reduced ? 1 : actualProgress;
            displayProgress += (target - displayProgress) * 0.06;
            if (target - displayProgress < 0.002) displayProgress = target;

            if (!reduced) draw(displayProgress, t);

            const pct = Math.round(displayProgress * 100);
            percentEl.textContent = pct;
            ring.style.strokeDashoffset = String(RING_CIRC * (1 - displayProgress));

            const elapsed = now - START;
            const ready = actualProgress >= 1 && elapsed >= MIN_DISPLAY_MS;

            if (ready && !exiting) {
                exiting = true;
                percentEl.textContent = 100;
                ring.style.strokeDashoffset = '0';
                startExit();
            }

            if (exiting) {
                burst = Math.min(1, burst + 0.045);
                if (!reduced) draw(displayProgress, t);
                if (burst < 1) { rafId = requestAnimationFrame(tick); }
                return;
            }

            rafId = requestAnimationFrame(tick);
        }
        rafId = requestAnimationFrame(tick);

        /* ----- Entrée du contenu ----- */
        setTimeout(() => ringWrap.classList.add('is-in'), 150);
        setTimeout(() => {
            letters.forEach((letter, i) => {
                setTimeout(() => {
                    letter.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
                    letter.style.opacity = '1';
                    letter.style.transform = 'translateY(0)';
                }, i * 55);
            });
        }, 500);
        setTimeout(() => {
            tagline.style.transition = 'opacity 0.8s ease';
            tagline.style.opacity = '1';
        }, 1100);

        /* ----- Sortie : la vague se retire et découvre le site ----- */
        function startExit() {
            content.classList.add('is-complete');

            setTimeout(() => {
                preloader.style.clipPath = generateWaveClipPath();
                preloader.style.webkitClipPath = preloader.style.clipPath;
                void preloader.offsetHeight;
                preloader.classList.add('preloader--recede');
            }, reduced ? 0 : 420);

            const exitDelay = reduced ? 650 : 420 + 1200;
            setTimeout(() => {
                cancelAnimationFrame(rafId);
                window.removeEventListener('resize', resize);
                preloader.style.display = 'none';
                sessionStorage.setItem('bohoIntroPlayed', 'true');
                header.style.transition = 'opacity 0.6s ease';
                header.style.opacity = '1';
                playHero();
                initAll();
            }, exitDelay);
        }

        function generateWaveClipPath() {
            const steps = 28;
            const points = [];
            for (let i = 0; i <= steps; i++) {
                const x = (i / steps) * 100;
                const y = 88 + Math.sin(i * 0.85) * 5 + Math.cos(i * 0.33) * 2;
                points.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
            }
            points.reverse();
            return `polygon(0% 0%, 100% 0%, ${points.join(', ')})`;
        }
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