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

    // ---------- PRODUCT CATALOG (dynamic from produtos.json) ----------
    var filtersContainer = document.getElementById('product-filters');
    var productGrid = document.getElementById('product-grid');

    if (filtersContainer && productGrid) {
        // Sanitize text for safe attribute/content insertion
        function esc(str) {
            var div = document.createElement('div');
            div.appendChild(document.createTextNode(str));
            return div.innerHTML;
        }

        // Load products from API (with JSON fallback)
        function loadCatalog() {
            function tryJson() {
                var xhr2 = new XMLHttpRequest();
                xhr2.open('GET', 'produtos.json');
                xhr2.onload = function () {
                    if (xhr2.status === 200) {
                        try { renderCatalog(JSON.parse(xhr2.responseText)); } catch (e) { productGrid.textContent = ''; }
                    }
                };
                xhr2.send();
            }
            var xhr = new XMLHttpRequest();
            xhr.open('GET', 'api.php?action=produtos');
            xhr.onload = function () {
                if (xhr.status === 200) {
                    try { renderCatalog(JSON.parse(xhr.responseText)); return; } catch (e) { /* fallback */ }
                }
                tryJson();
            };
            xhr.onerror = tryJson;
            xhr.send();
        }

        function renderCatalog(data) {
            var cats = (data.categorias || []).filter(function (c) { return c.visivel !== false; });
            var catOrder = {};
            cats.forEach(function (c) { catOrder[c.id] = c.ordem || 0; });

            var products = (data.produtos || []).filter(function (p) { return p.ativo !== false; });
            products.sort(function (a, b) {
                var d = (catOrder[a.cat] || 0) - (catOrder[b.cat] || 0);
                return d !== 0 ? d : (a.ordem || 0) - (b.ordem || 0);
            });

            // Build filter buttons using DOM methods (XSS-safe)
            filtersContainer.textContent = '';
            var allBtn = document.createElement('button');
            allBtn.className = 'product-filter active';
            allBtn.setAttribute('data-cat', 'all');
            allBtn.textContent = 'Todos';
            filtersContainer.appendChild(allBtn);

            cats.sort(function (a, b) { return (a.ordem || 0) - (b.ordem || 0); });
            cats.forEach(function (c) {
                var btn = document.createElement('button');
                btn.className = 'product-filter';
                btn.setAttribute('data-cat', c.id);
                btn.textContent = c.nome;
                filtersContainer.appendChild(btn);
            });

            // Build product grid using DOM methods (XSS-safe)
            productGrid.textContent = '';
            products.forEach(function (p) {
                var card = document.createElement('div');
                card.className = 'product-card';
                card.setAttribute('data-cat', p.cat);

                var img = document.createElement('img');
                img.src = 'assets/images/' + p.img;
                img.alt = p.nome;
                img.loading = 'lazy';
                img.width = 600;
                img.height = 450;
                card.appendChild(img);

                var span = document.createElement('span');
                span.textContent = p.nome;
                card.appendChild(span);

                productGrid.appendChild(card);
            });
        }

        // Filter click handler (delegated)
        filtersContainer.addEventListener('click', function (e) {
            var btn = e.target.closest('.product-filter');
            if (!btn) return;
            var cat = btn.getAttribute('data-cat');

            filtersContainer.querySelectorAll('.product-filter').forEach(function (b) {
                b.classList.remove('active');
            });
            btn.classList.add('active');

            document.querySelectorAll('.product-card').forEach(function (card) {
                if (cat === 'all' || card.getAttribute('data-cat') === cat) {
                    card.classList.remove('hidden');
                } else {
                    card.classList.add('hidden');
                }
            });
        });

        loadCatalog();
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

    // ---------- PAGE VIEW TRACKING (server-side, no cookies) ----------
    (function () {
        var path = window.location.pathname;
        var page = null;
        if (path === '/' || path.indexOf('index') !== -1) page = 'index';
        else if (path.indexOf('encomendas') !== -1) page = 'encomendas';
        if (!page) return;
        try {
            var xhr = new XMLHttpRequest();
            xhr.open('POST', 'api.php?action=track');
            xhr.setRequestHeader('Content-Type', 'application/json');
            xhr.send(JSON.stringify({ page: page }));
        } catch (e) { /* silent */ }
    })();

});
