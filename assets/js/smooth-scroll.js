/* ============================================
   BOHO BEACH — SMOOTH SCROLL
   Lenis-like vanilla JS, sans dépendances
   ============================================ */

(function() {
    'use strict';

    // Désactiver sur mobile et tablette (le scroll natif est meilleur sur tactile)
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth <= 1024) {
        return;
    }

    // Désactiver si l'utilisateur préfère un mouvement réduit
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    const config = {
        lerp: 0.08,           // Facteur d'interpolation (0.05 = très smooth, 0.15 = plus réactif)
        wheelMultiplier: 1,   // Vitesse de la molette
        duration: 1.2         // Durée des smooth scrolls programmatiques
    };

    let targetScroll = window.scrollY;
    let currentScroll = window.scrollY;
    let rafId = null;
    let isScrolling = false;

    // Hauteur totale scrollable
    function getMaxScroll() {
        return document.documentElement.scrollHeight - window.innerHeight;
    }

    // Easing
    function lerp(start, end, factor) {
        return start + (end - start) * factor;
    }

    // Boucle d'animation
    function raf() {
        currentScroll = lerp(currentScroll, targetScroll, config.lerp);

        // Stop quand on est très proche de la cible
        if (Math.abs(targetScroll - currentScroll) < 0.5) {
            currentScroll = targetScroll;
            window.scrollTo(0, currentScroll);
            isScrolling = false;
            rafId = null;
            return;
        }

        window.scrollTo(0, currentScroll);
        rafId = requestAnimationFrame(raf);
    }

    // Démarrer la boucle si pas déjà active
    function start() {
        if (!isScrolling) {
            isScrolling = true;
            rafId = requestAnimationFrame(raf);
        }
    }

    // Intercepter la molette
    window.addEventListener('wheel', (e) => {
        // Si Ctrl est enfoncé (zoom navigateur), laisser passer
        if (e.ctrlKey) return;

        e.preventDefault();

        targetScroll += e.deltaY * config.wheelMultiplier;
        targetScroll = Math.max(0, Math.min(targetScroll, getMaxScroll()));

        start();
    }, { passive: false });

    // Touches clavier (flèches, espace, page up/down)
    window.addEventListener('keydown', (e) => {
        const tag = document.activeElement.tagName.toLowerCase();
        if (tag === 'input' || tag === 'textarea') return;

        const step = window.innerHeight * 0.8;
        let handled = true;

        switch(e.key) {
            case 'ArrowDown': targetScroll += 80; break;
            case 'ArrowUp': targetScroll -= 80; break;
            case 'PageDown': case ' ': targetScroll += step; break;
            case 'PageUp': targetScroll -= step; break;
            case 'Home': targetScroll = 0; break;
            case 'End': targetScroll = getMaxScroll(); break;
            default: handled = false;
        }

        if (handled) {
            e.preventDefault();
            targetScroll = Math.max(0, Math.min(targetScroll, getMaxScroll()));
            start();
        }
    });

    // Liens ancres (#section)
    document.addEventListener('click', (e) => {
        const link = e.target.closest('a[href^="#"]');
        if (!link) return;
        const href = link.getAttribute('href');
        if (href === '#' || href.length < 2) return;

        const target = document.querySelector(href);
        if (!target) return;

        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY;
        targetScroll = Math.max(0, Math.min(top, getMaxScroll()));
        start();
    });

    // Resync sur resize
    window.addEventListener('resize', () => {
        targetScroll = Math.max(0, Math.min(targetScroll, getMaxScroll()));
    });

    // Resync sur scroll manuel (scrollbar, F5, etc.)
    let userScrollTimer;
    window.addEventListener('scroll', () => {
        if (!isScrolling) {
            currentScroll = window.scrollY;
            targetScroll = window.scrollY;
        }
        // Si l'utilisateur scroll avec la scrollbar
        clearTimeout(userScrollTimer);
        userScrollTimer = setTimeout(() => {
            if (!isScrolling) {
                targetScroll = window.scrollY;
                currentScroll = window.scrollY;
            }
        }, 50);
    }, { passive: true });

})();