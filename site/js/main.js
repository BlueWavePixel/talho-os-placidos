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

    // ---------- PRODUCT FILTERS ----------
    var filtersContainer = document.getElementById('product-filters');
    if (filtersContainer) {
        filtersContainer.addEventListener('click', function (e) {
            var btn = e.target.closest('.product-filter');
            if (!btn) return;
            var cat = btn.getAttribute('data-cat');

            // Update active filter
            filtersContainer.querySelectorAll('.product-filter').forEach(function (b) {
                b.classList.remove('active');
            });
            btn.classList.add('active');

            // Show/hide products
            document.querySelectorAll('.product-card').forEach(function (card) {
                if (cat === 'all' || card.getAttribute('data-cat') === cat) {
                    card.classList.remove('hidden');
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    }

    // ---------- SCROLL ANIMATIONS ----------
    var fadeElements = document.querySelectorAll(
        '.about-grid, .product-grid, .info-card, .contact-card, .section-title, .section-subtitle'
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
