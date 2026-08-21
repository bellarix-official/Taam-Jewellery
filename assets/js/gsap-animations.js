/**
 * TAAM JEWELLERY & GIFTS - GSAP LUXURY ANIMATIONS & SCROLLTRIGGERS
 * Smooth 60fps micro-interactions, magnetic buttons, and foolproof scroll reveals
 */

(function() {
  'use strict';

  // Wait until DOM is loaded
  document.addEventListener('DOMContentLoaded', () => {
    initGSAPAnimations();
    initDurabilityComparison();
    initMagneticButtons();
    initCard3DTilt();
  });

  // Ensure all elements are visible when window finishes loading
  window.addEventListener('load', () => {
    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.refresh();
    }
    // Fallback: Ensure no cards or categories remain hidden
    document.querySelectorAll('.category-card-luxury, .product-card-luxury, .feature-box, .testimonial-card-luxury').forEach(el => {
      el.style.opacity = '1';
      el.style.visibility = 'visible';
    });
  });

  function initGSAPAnimations() {
    if (typeof gsap === 'undefined') return;

    if (typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
    }

    // Hero Elements Entrance Timeline
    const heroTl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.9 } });

    heroTl.fromTo('.hero-pill-badge', { y: 25, opacity: 0 }, { y: 0, opacity: 1, delay: 0.1 })
          .fromTo('.hero-title-main', { y: 35, opacity: 0 }, { y: 0, opacity: 1 }, '-=0.6')
          .fromTo('.hero-desc', { y: 25, opacity: 0 }, { y: 0, opacity: 1 }, '-=0.6')
          .fromTo('.hero-cta-group', { y: 20, opacity: 0 }, { y: 0, opacity: 1 }, '-=0.5')
          .fromTo('.hero-highlights-row', { y: 20, opacity: 0 }, { y: 0, opacity: 1 }, '-=0.5')
          .fromTo('.hero-3d-badge-floating', { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, ease: 'back.out(1.7)' }, '-=0.4');

    // ScrollTrigger Animations for Sections with safe fromTo
    if (typeof ScrollTrigger !== 'undefined') {
      // Category Cards Stagger Reveal
      gsap.fromTo('.category-card-luxury', 
        { y: 40, opacity: 0 },
        {
          scrollTrigger: {
            trigger: '.taam-categories-section',
            start: 'top 85%',
            once: true
          },
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.12,
          ease: 'power2.out'
        }
      );

      // Products Stagger Reveal
      gsap.fromTo('.product-card-luxury',
        { y: 35, opacity: 0 },
        {
          scrollTrigger: {
            trigger: '.taam-products-section',
            start: 'top 85%',
            once: true
          },
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power2.out'
        }
      );

      // Feature Trust Strip Reveal
      gsap.fromTo('.feature-box',
        { y: 25, opacity: 0 },
        {
          scrollTrigger: {
            trigger: '.taam-feature-strip',
            start: 'top 90%',
            once: true
          },
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.08,
          ease: 'power2.out'
        }
      );

      // Testimonials Stagger
      gsap.fromTo('.testimonial-card-luxury',
        { y: 30, opacity: 0 },
        {
          scrollTrigger: {
            trigger: '.taam-testimonials-section',
            start: 'top 85%',
            once: true
          },
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.1,
          ease: 'power2.out'
        }
      );
    }
  }

  // 3D Card Hover Tilt Effect
  function initCard3DTilt() {
    const tiltCards = document.querySelectorAll('.product-card-luxury, .category-card-luxury');
    tiltCards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -4;
        const rotateY = ((x - centerX) / centerX) * 4;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
      });
    });
  }

  // Magnetic Luxury Buttons
  function initMagneticButtons() {
    const magneticBtns = document.querySelectorAll('.btn-taam-primary, .btn-taam-outline, .nav-action-btn');
    magneticBtns.forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.16}px, ${y * 0.16}px)`;
      });

      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate(0px, 0px)';
      });
    });
  }

  // Anti-Tarnish Durability Test Interactive Comparison Slider
  function initDurabilityComparison() {
    const container = document.querySelector('.durability-comparison-container');
    const afterImg = document.querySelector('.comparison-image-after');
    const handle = document.querySelector('.comparison-slider-handle');

    if (!container || !afterImg || !handle) return;

    let isSliding = false;

    function updateSlider(xPosition) {
      const rect = container.getBoundingClientRect();
      let pos = (xPosition - rect.left) / rect.width;
      if (pos < 0.05) pos = 0.05;
      if (pos > 0.95) pos = 0.95;

      const percentage = pos * 100;
      afterImg.style.width = `${percentage}%`;
      handle.style.left = `${percentage}%`;
    }

    container.addEventListener('mousedown', (e) => {
      isSliding = true;
      updateSlider(e.clientX);
    });

    window.addEventListener('mouseup', () => {
      isSliding = false;
    });

    container.addEventListener('mousemove', (e) => {
      if (!isSliding) return;
      updateSlider(e.clientX);
    });

    // Touch Support
    container.addEventListener('touchstart', (e) => {
      if (e.touches.length > 0) {
        isSliding = true;
        updateSlider(e.touches[0].clientX);
      }
    }, { passive: true });

    window.addEventListener('touchend', () => {
      isSliding = false;
    });

    container.addEventListener('touchmove', (e) => {
      if (!isSliding || e.touches.length === 0) return;
      updateSlider(e.touches[0].clientX);
    }, { passive: true });
  }

})();
