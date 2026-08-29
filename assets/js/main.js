/* ============================================
   BOHO BEACH — MAIN.JS (accueil)
   Vanilla JS — aucune librairie externe.
   Gère le préloadeur, le hero vidéo/particules et les
   interactions propres à la page d'accueil. Le reste des
   comportements partagés vient de common.js (Boho.initCommon).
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
        const heroMediaLayers = document.querySelectorAll('.hero__video, .hero__poster');
        const heroEyebrow = document.querySelector('.hero__eyebrow');
        const heroLines = document.querySelectorAll('.hero__line-inner');
        const heroSub = document.querySelector('.hero__sub');
        const heroCta = document.querySelector('.hero__cta');
        const heroScroll = document.querySelector('.hero__scroll');

        heroMediaLayers.forEach(layer => {
            layer.style.transition = 'transform 2.5s cubic-bezier(0.2, 0, 0.2, 1)';
            layer.style.transform = 'scale(1)';
        });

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
            }, 700 + i * 180);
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
        }, 1750);

        setTimeout(() => {
            if (heroScroll) {
                heroScroll.style.transition = 'opacity 0.8s ease';
                heroScroll.style.opacity = '1';
            }
        }, 2000);
    }

    /* ============================================
       INIT ALL — comportements partagés + spécifiques accueil
       ============================================ */
    function initAll() {
        window.Boho.initCommon();
        heroVideoSetup();
        heroParallax();
        heroParticles();
        initGallery();
    }

    /* ===== HERO VIDÉO — lecture, secours image, respect du mouvement réduit ===== */
    function heroVideoSetup() {
        const hero = document.querySelector('.hero');
        const video = document.querySelector('.hero__video');
        if (!hero || !video) return;

        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced) {
            hero.classList.add('hero--no-video');
            return;
        }

        let settled = false;
        const fallbackToPoster = () => {
            if (settled) return;
            settled = true;
            hero.classList.add('hero--no-video');
        };
        const confirmVideo = () => { settled = true; };

        video.addEventListener('error', fallbackToPoster);
        video.addEventListener('playing', confirmVideo);
        video.addEventListener('loadeddata', confirmVideo);

        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(fallbackToPoster);
        }

        // Filet de sécurité : si aucune image n'est décodée après un délai
        // raisonnable (réseau lent, flux bloqué, serveur sans support des
        // requêtes Range...), on bascule sur l'image de secours plutôt que
        // de laisser un hero vide.
        setTimeout(() => {
            if (!settled && video.readyState < 2) fallbackToPoster();
        }, 3500);

        // Coupe la vidéo hors écran pour économiser batterie/CPU
        const io = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) video.play().catch(() => {});
                else video.pause();
            });
        }, { threshold: 0.05 });
        io.observe(hero);
    }

    /* ===== PARALLAX HERO MEDIA ===== */
    function heroParallax() {
        const heroMedia = document.querySelector('.hero__media');
        const hero = document.querySelector('.hero');
        if (!heroMedia || !hero) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        let ticking = false;
        function update() {
            const rect = hero.getBoundingClientRect();
            const progress = Math.max(0, -rect.top) / rect.height;
            heroMedia.style.transform = `translateY(${progress * 80}px)`;
            ticking = false;
        }
        window.addEventListener('scroll', () => {
            if (!ticking && hero.getBoundingClientRect().bottom > 0) {
                requestAnimationFrame(update);
                ticking = true;
            }
        }, { passive: true });
    }

    /* ===== PARTICULES AMBIANTES DU HERO =====
       Poussière de lumière très discrète — profondeur légère,
       coupée hors-écran et sur mouvement réduit / très petit écran. */
    function heroParticles() {
        const canvas = document.getElementById('heroParticles');
        const hero = document.querySelector('.hero');
        if (!canvas || !hero) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            canvas.remove();
            return;
        }

        const ctx = canvas.getContext('2d');
        const isSmall = window.innerWidth <= 700;
        const COUNT = isSmall ? 16 : 42;
        let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        let W = 0, H = 0, particles = [], rafId = null, running = false;

        function resize() {
            W = hero.clientWidth; H = hero.clientHeight;
            canvas.width = W * dpr; canvas.height = H * dpr;
            canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function seed() {
            particles = Array.from({ length: COUNT }, () => ({
                x: Math.random() * W,
                y: Math.random() * H,
                r: 0.6 + Math.random() * 1.6,
                speed: 6 + Math.random() * 14,
                drift: (Math.random() - 0.5) * 8,
                alpha: 0.15 + Math.random() * 0.4,
                phase: Math.random() * Math.PI * 2
            }));
        }

        function tick(t) {
            ctx.clearRect(0, 0, W, H);
            particles.forEach(p => {
                const y = ((p.y - (t / 1000) * p.speed) % (H + 20) + (H + 20)) % (H + 20) - 10;
                const x = p.x + Math.sin(t / 1400 + p.phase) * p.drift;
                const flicker = 0.6 + 0.4 * Math.sin(t / 900 + p.phase * 3);
                ctx.beginPath();
                ctx.fillStyle = `rgba(255, 240, 210, ${(p.alpha * flicker).toFixed(3)})`;
                ctx.arc(x, y, p.r, 0, Math.PI * 2);
                ctx.fill();
            });
            if (running) rafId = requestAnimationFrame(tick);
        }

        resize();
        seed();
        window.addEventListener('resize', () => { resize(); seed(); });

        const io = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !running) {
                    running = true;
                    rafId = requestAnimationFrame(tick);
                } else if (!entry.isIntersecting && running) {
                    running = false;
                    cancelAnimationFrame(rafId);
                }
            });
        }, { threshold: 0.05 });
        io.observe(hero);
    }

    /* ===== GALERIE — défilement horizontal, glisser à la souris + boutons ===== */
    function initGallery() {
        const track = document.querySelector('.gallery-track');
        if (!track) return;

        const cardGap = 20;
        function cardWidth() {
            const item = track.querySelector('.gallery-item');
            return item ? item.getBoundingClientRect().width + cardGap : 320;
        }

        document.querySelectorAll('.gallery__nav-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const dir = btn.dataset.dir === 'prev' ? -1 : 1;
                track.scrollBy({ left: dir * cardWidth(), behavior: 'smooth' });
            });
        });

        // Glisser à la souris (desktop) — le tactile garde le scroll natif
        let isDown = false, startX = 0, startScroll = 0, moved = false;
        track.addEventListener('pointerdown', (e) => {
            if (e.pointerType === 'touch') return;
            isDown = true; moved = false;
            startX = e.clientX;
            startScroll = track.scrollLeft;
            track.classList.add('is-dragging');
        });
        window.addEventListener('pointermove', (e) => {
            if (!isDown) return;
            const dx = e.clientX - startX;
            if (Math.abs(dx) > 4) moved = true;
            track.scrollLeft = startScroll - dx;
        });
        window.addEventListener('pointerup', () => {
            isDown = false;
            track.classList.remove('is-dragging');
        });
        // Empêche le clic-fantôme sur une image après un glisser
        track.addEventListener('click', (e) => {
            if (moved) { e.preventDefault(); e.stopPropagation(); }
        }, true);
    }
});
