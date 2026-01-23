/**
 * Dubai Hills Estate Landing Page
 * Optimized for performance and Core Web Vitals
 * 
 * Features:
 * - Intersection Observer for scroll animations (no layout thrashing)
 * - Lazy loading support
 * - Reduced motion support
 * - Mobile menu toggle
 */

(function() {
    'use strict';

    /**
     * Check if user prefers reduced motion
     */
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /**
     * Scroll Reveal Animation
     * Uses Intersection Observer for efficient scroll-based animations
     * Respects user's motion preferences
     */
    function initScrollReveal() {
        const revealElements = document.querySelectorAll('.reveal');
        
        // If reduced motion is preferred or no elements, show all immediately
        if (prefersReducedMotion || !('IntersectionObserver' in window)) {
            revealElements.forEach(function(el) {
                el.classList.add('is-visible');
            });
            return;
        }

        const observerOptions = {
            root: null,
            rootMargin: '0px 0px -50px 0px',
            threshold: 0.12
        };

        const revealObserver = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
                if (entry.isIntersecting) {
                    // Add visible class with a small delay for staggered effect
                    entry.target.classList.add('is-visible');
                    // Stop observing once revealed
                    revealObserver.unobserve(entry.target);
                }
            });
        }, observerOptions);

        revealElements.forEach(function(el) {
            revealObserver.observe(el);
        });
    }

    /**
     * Lazy Load Images
     * Native lazy loading with Intersection Observer fallback
     */
    function initLazyLoad() {
        // Check for native lazy loading support
        if ('loading' in HTMLImageElement.prototype) {
            // Native lazy loading is supported
            return;
        }

        // Fallback for browsers without native lazy loading
        const lazyImages = document.querySelectorAll('img[loading="lazy"]');
        
        if (!lazyImages.length || !('IntersectionObserver' in window)) {
            return;
        }

        const imageObserver = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    if (img.dataset.src) {
                        img.src = img.dataset.src;
                    }
                    img.removeAttribute('loading');
                    imageObserver.unobserve(img);
                }
            });
        }, {
            rootMargin: '50px 0px'
        });

        lazyImages.forEach(function(img) {
            imageObserver.observe(img);
        });
    }

    /**
     * Smooth Scroll for Anchor Links
     * Respects user's motion preferences
     */
    function initSmoothScroll() {
        if (prefersReducedMotion) {
            return;
        }

        document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
            anchor.addEventListener('click', function(e) {
                const targetId = this.getAttribute('href');
                
                // Skip if it's just "#" or the skip link
                if (targetId === '#' || targetId === '#main-content') {
                    return;
                }

                const targetElement = document.querySelector(targetId);
                
                if (targetElement) {
                    e.preventDefault();
                    
                    const headerHeight = document.querySelector('.site-header').offsetHeight;
                    const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - headerHeight - 20;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });

                    // Update URL without jumping
                    history.pushState(null, null, targetId);
                }
            });
        });
    }

    /**
     * Mobile Menu Toggle
     * For accessibility on mobile devices
     */
    function initMobileMenu() {
        const menuBtn = document.querySelector('.mobile-menu-btn');
        const headerActions = document.querySelector('.header-actions');
        
        if (!menuBtn || !headerActions) {
            return;
        }

        menuBtn.addEventListener('click', function() {
            const isExpanded = menuBtn.getAttribute('aria-expanded') === 'true';
            menuBtn.setAttribute('aria-expanded', !isExpanded);
            headerActions.classList.toggle('is-open');
        });
    }

    /**
     * Track Form Interactions for Analytics
     * Adds event listeners for form engagement tracking
     */
    function initFormTracking() {
        const formIframe = document.querySelector('.clozr-iframe');
        
        if (!formIframe) {
            return;
        }

        // Track when iframe loads (form view)
        formIframe.addEventListener('load', function() {
            if (typeof gtag !== 'undefined') {
                gtag('event', 'form_view', {
                    'event_category': 'Lead Generation',
                    'event_label': 'Dubai Hills Estate Form'
                });
            }
        });
    }

    /**
     * Performance: Report Core Web Vitals
     * Logs performance metrics for monitoring
     */
    function reportWebVitals() {
        if (!('PerformanceObserver' in window)) {
            return;
        }

        // Largest Contentful Paint (LCP)
        try {
            const lcpObserver = new PerformanceObserver(function(entryList) {
                const entries = entryList.getEntries();
                const lastEntry = entries[entries.length - 1];
                console.log('LCP:', lastEntry.startTime);
            });
            lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
        } catch (e) {
            // LCP not supported
        }

        // First Input Delay (FID)
        try {
            const fidObserver = new PerformanceObserver(function(entryList) {
                const entries = entryList.getEntries();
                entries.forEach(function(entry) {
                    console.log('FID:', entry.processingStart - entry.startTime);
                });
            });
            fidObserver.observe({ type: 'first-input', buffered: true });
        } catch (e) {
            // FID not supported
        }

        // Cumulative Layout Shift (CLS)
        try {
            let clsValue = 0;
            const clsObserver = new PerformanceObserver(function(entryList) {
                entryList.getEntries().forEach(function(entry) {
                    if (!entry.hadRecentInput) {
                        clsValue += entry.value;
                    }
                });
                console.log('CLS:', clsValue);
            });
            clsObserver.observe({ type: 'layout-shift', buffered: true });
        } catch (e) {
            // CLS not supported
        }
    }

    /**
     * Initialize all features when DOM is ready
     */
    function init() {
        initScrollReveal();
        initLazyLoad();
        initSmoothScroll();
        initMobileMenu();
        initFormTracking();
        
        // Only report vitals in development
        if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
            reportWebVitals();
        }
    }

    // Run initialization
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
