/* ========================================
   OS PLÁCIDOS — TALHO E CHARCUTARIA
   Main JavaScript
   ======================================== */

document.addEventListener('DOMContentLoaded', function () {

    // ---------- MOBILE MENU ----------
    var toggle = document.getElementById('nav-toggle');
    var menu = document.getElementById('nav-menu');

    if (toggle && menu) {
        toggle.addEventListener('click', function () {
            toggle.classList.toggle('active');
            menu.classList.toggle('active');
        });

        // Close menu on link click
        menu.querySelectorAll('.nav-link').forEach(function (link) {
            link.addEventListener('click', function () {
                toggle.classList.remove('active');
                menu.classList.remove('active');
            });
        });
    }

    // ---------- NAVBAR SCROLL EFFECT ----------
    var navbar = document.getElementById('navbar');

    function handleScroll() {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // ---------- ACTIVE NAV LINK ON SCROLL ----------
    var sections = document.querySelectorAll('section[id]');
    var navLinks = document.querySelectorAll('.nav-link');

    function updateActiveLink() {
        var scrollPos = window.scrollY + 100;

        sections.forEach(function (section) {
            var top = section.offsetTop;
            var height = section.offsetHeight;
            var id = section.getAttribute('id');

            if (scrollPos >= top && scrollPos < top + height) {
                navLinks.forEach(function (link) {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === '#' + id) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }

    window.addEventListener('scroll', updateActiveLink, { passive: true });
    updateActiveLink();

    // ---------- PRODUCTS CAROUSEL ----------
    var track = document.getElementById('carousel-track');
    var dotsContainer = document.getElementById('carousel-dots');

    if (track && dotsContainer) {
        var slides = track.querySelectorAll('.carousel-slide');
        var totalSlides = slides.length;
        var currentSlide = 0;
        var autoInterval = null;
        var autoDelay = 5000;

        // Build dots
        for (var i = 0; i < totalSlides; i++) {
            var dot = document.createElement('button');
            dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
            dot.setAttribute('aria-label', 'Categoria ' + (i + 1));
            dot.setAttribute('data-index', i);
            dotsContainer.appendChild(dot);
        }

        function goToSlide(index) {
            if (index < 0) index = totalSlides - 1;
            if (index >= totalSlides) index = 0;
            currentSlide = index;
            track.style.transform = 'translateX(-' + (currentSlide * 100) + '%)';
            var dots = dotsContainer.querySelectorAll('.carousel-dot');
            dots.forEach(function (d, idx) {
                d.classList.toggle('active', idx === currentSlide);
            });
        }

        function startAuto() {
            stopAuto();
            autoInterval = setInterval(function () {
                goToSlide(currentSlide + 1);
            }, autoDelay);
        }

        function stopAuto() {
            if (autoInterval) {
                clearInterval(autoInterval);
                autoInterval = null;
            }
        }

        function userInteract() {
            stopAuto();
            startAuto();
        }

        // Arrows
        var prevBtn = document.querySelector('.carousel-prev');
        var nextBtn = document.querySelector('.carousel-next');

        if (prevBtn) prevBtn.addEventListener('click', function () {
            goToSlide(currentSlide - 1);
            userInteract();
        });

        if (nextBtn) nextBtn.addEventListener('click', function () {
            goToSlide(currentSlide + 1);
            userInteract();
        });

        // Dots
        dotsContainer.addEventListener('click', function (e) {
            var dot = e.target.closest('.carousel-dot');
            if (!dot) return;
            goToSlide(parseInt(dot.getAttribute('data-index')));
            userInteract();
        });

        // Swipe (mobile)
        var startX = 0;
        var isDragging = false;

        track.addEventListener('touchstart', function (e) {
            startX = e.touches[0].clientX;
            isDragging = true;
            stopAuto();
        }, { passive: true });

        track.addEventListener('touchend', function (e) {
            if (!isDragging) return;
            isDragging = false;
            var diff = startX - e.changedTouches[0].clientX;
            if (Math.abs(diff) > 50) {
                goToSlide(diff > 0 ? currentSlide + 1 : currentSlide - 1);
            }
            startAuto();
        }, { passive: true });

        // Start auto-rotate
        startAuto();

        // Pause on hover (desktop)
        var carousel = document.getElementById('products-carousel');
        carousel.addEventListener('mouseenter', stopAuto);
        carousel.addEventListener('mouseleave', startAuto);
    }

    // ---------- SCROLL ANIMATIONS ----------
    var fadeElements = document.querySelectorAll(
        '.about-grid, .carousel, .info-card, .contact-card, .section-title, .section-subtitle'
    );

    fadeElements.forEach(function (el) {
        el.classList.add('fade-in');
    });

    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -40px 0px'
    });

    fadeElements.forEach(function (el) {
        observer.observe(el);
    });

});
