/* ========================================
   ENCOMENDAS — OS PLÁCIDOS
   Wizard 2-Step + Sidebar Cart + WhatsApp
   ======================================== */

(function () {
    'use strict';

    var WHATSAPP_NUMBER = '351939372440';
    var MAX_KG = 50;
    var MAX_UN = 99;

    var PRODUCTS = [];
    var CAT_LABELS = {};
    var SUBCAT_LABELS = {};
    var CATEGORY_EMOJI = {};

    var currentStep = 1;
    var cart = {};

    /* ---- Sanitize text for safe HTML insertion ---- */
    function esc(str) {
        var div = document.createElement('div');
        div.appendChild(document.createTextNode(str));
        return div.innerHTML;
    }

    /* ---- Parse product data ---- */
    function parseProductData(data) {
        (data.categorias || []).forEach(function (c) {
            CAT_LABELS[c.id] = c.emoji + ' ' + c.nome;
            CATEGORY_EMOJI[c.id] = c.emoji;
            (c.subcategorias || []).forEach(function (sc) {
                SUBCAT_LABELS[sc.id] = c.emoji + ' ' + sc.nome;
            });
        });
        var catOrder = {};
        (data.categorias || []).forEach(function (c) {
            catOrder[c.id] = c.ordem || 0;
        });
        PRODUCTS = (data.produtos || []).sort(function (a, b) {
            var catDiff = (catOrder[a.cat] || 0) - (catOrder[b.cat] || 0);
            if (catDiff !== 0) return catDiff;
            return (a.ordem || 0) - (b.ordem || 0);
        });
    }

    /* ---- Load products (API with JSON fallback) ---- */
    function loadProdutos(cb) {
        var isSeasonalPreview = window.location.search.indexOf('seasonal=1') !== -1;
        var apiUrl = 'api.php?action=produtos' + (isSeasonalPreview ? '&all=1' : '');

        function tryFallback() {
            var xhr2 = new XMLHttpRequest();
            xhr2.open('GET', 'produtos.json');
            xhr2.onload = function () {
                if (xhr2.status === 200) {
                    try { parseProductData(JSON.parse(xhr2.responseText)); }
                    catch (e) { console.error('Erro ao carregar produtos.json:', e); }
                }
                if (cb) cb();
            };
            xhr2.onerror = function () { if (cb) cb(); };
            xhr2.send();
        }

        var xhr = new XMLHttpRequest();
        xhr.open('GET', apiUrl);
        xhr.onload = function () {
            if (xhr.status === 200) {
                try {
                    parseProductData(JSON.parse(xhr.responseText));
                    if (cb) cb();
                } catch (e) {
                    console.error('Erro ao parsear API, a tentar produtos.json:', e);
                    tryFallback();
                }
            } else {
                tryFallback();
            }
        };
        xhr.onerror = function () { tryFallback(); };
        xhr.send();
    }

    /* ---- Cart helpers ---- */
    function cartHasItems(slug) {
        var c = cart[slug];
        return c && (c.un > 0 || c.kg > 0);
    }

    function cartItemCount() {
        var n = 0;
        for (var k in cart) { if (cartHasItems(k)) n++; }
        return n;
    }

    function calcTotals() {
        var totalMin = 0, totalMax = 0, hasEstimate = false;
        for (var slug in cart) {
            var c = cart[slug];
            if (!cartHasItems(slug)) continue;
            var p = PRODUCTS.find(function (pr) { return pr.slug === slug; });
            if (!p) continue;
            if (c.kg > 0 && p.preco_kg > 0) {
                totalMin += c.kg * p.preco_kg;
                totalMax += c.kg * p.preco_kg;
                hasEstimate = true;
            }
            if (c.un > 0 && (p.preco_un_min > 0 || p.preco_un_max > 0)) {
                totalMin += c.un * (p.preco_un_min || 0);
                totalMax += c.un * (p.preco_un_max || p.preco_un_min || 0);
                hasEstimate = true;
            }
        }
        return { min: totalMin, max: totalMax, hasEstimate: hasEstimate };
    }

    function formatTotal(totals) {
        if (!totals.hasEstimate) return '0.00 \u20ac';
        if (Math.abs(totals.min - totals.max) < 0.01) {
            return totals.min.toFixed(2) + ' \u20ac';
        }
        return totals.min.toFixed(2) + ' \u2013 ' + totals.max.toFixed(2) + ' \u20ac';
    }

    /* ---- Render product grid ---- */
    function renderGrid() {
        var grid = document.getElementById('order-grid');
        var html = '';
        var lastSubcat = '';

        PRODUCTS.forEach(function (p) {
            if (p.subcat && p.subcat !== lastSubcat) {
                html += '<div class="order-grid-divider" data-category="' + esc(p.cat) + '" data-subcat="' + esc(p.subcat) + '">' +
                    '<span>' + esc(SUBCAT_LABELS[p.subcat] || p.subcat) + '</span></div>';
                lastSubcat = p.subcat;
            } else if (!p.subcat && lastSubcat) {
                lastSubcat = '';
            }

            var ut = p.unidade || 'kg';
            var controls = '';

            if (ut === 'dual') {
                controls =
                    '<div class="qty-row">' +
                        '<button class="qty-btn qty-minus" data-slug="' + esc(p.slug) + '" data-unit="un" data-step="1" aria-label="Remover un">\u2212</button>' +
                        '<input class="qty-input" type="number" min="0" max="' + MAX_UN + '" step="1" value="0" data-slug="' + esc(p.slug) + '" data-unit="un">' +
                        '<span class="qty-unit">un</span>' +
                        '<button class="qty-btn qty-plus" data-slug="' + esc(p.slug) + '" data-unit="un" data-step="1" aria-label="Adicionar un">+</button>' +
                    '</div>' +
                    '<div class="qty-row">' +
                        '<button class="qty-btn qty-minus" data-slug="' + esc(p.slug) + '" data-unit="kg" data-step="0.5" aria-label="Remover kg">\u2212</button>' +
                        '<input class="qty-input" type="number" min="0" max="' + MAX_KG + '" step="0.5" value="0" data-slug="' + esc(p.slug) + '" data-unit="kg">' +
                        '<span class="qty-unit">kg</span>' +
                        '<button class="qty-btn qty-plus" data-slug="' + esc(p.slug) + '" data-unit="kg" data-step="0.5" aria-label="Adicionar kg">+</button>' +
                    '</div>';
            } else {
                var isUn = ut === 'un';
                var step = isUn ? 1 : 0.5;
                var label = isUn ? 'un' : 'kg';
                var uKey = isUn ? 'un' : 'kg';
                var maxVal = isUn ? MAX_UN : MAX_KG;
                controls =
                    '<div class="qty-row">' +
                        '<button class="qty-btn qty-minus" data-slug="' + esc(p.slug) + '" data-unit="' + uKey + '" data-step="' + step + '" aria-label="Remover">\u2212</button>' +
                        '<input class="qty-input" type="number" min="0" max="' + maxVal + '" step="' + step + '" value="0" data-slug="' + esc(p.slug) + '" data-unit="' + uKey + '">' +
                        '<span class="qty-unit">' + label + '</span>' +
                        '<button class="qty-btn qty-plus" data-slug="' + esc(p.slug) + '" data-unit="' + uKey + '" data-step="' + step + '" aria-label="Adicionar">+</button>' +
                    '</div>';
            }

            var priceHtml = '';
            var hasPriceKg = (ut === 'kg' || ut === 'dual') && p.preco_kg > 0;
            var hasPriceUn = (ut === 'un' || ut === 'dual') && (p.preco_un_min > 0 || p.preco_un_max > 0);

            if (hasPriceKg || hasPriceUn) {
                priceHtml = '<div class="order-product-price">';
                var parts = [];
                if (hasPriceKg) parts.push(p.preco_kg.toFixed(2) + ' \u20ac/kg');
                if (hasPriceUn) {
                    if (p.preco_un_min === p.preco_un_max || !p.preco_un_max) {
                        parts.push((p.preco_un_min || 0).toFixed(2) + ' \u20ac/un');
                    } else {
                        parts.push((p.preco_un_min || 0).toFixed(2) + '\u2013' + (p.preco_un_max || 0).toFixed(2) + ' \u20ac/un');
                    }
                }
                priceHtml += parts.join(' \u00b7 ') + '</div>';
            } else {
                priceHtml = '<div class="order-product-price price-consulta">Pre\u00e7o sob consulta</div>';
            }

            html += '<div class="order-product" data-category="' + esc(p.cat) + '" data-subcat="' + esc(p.subcat || '') + '" data-slug="' + esc(p.slug) + '" data-name="' + esc(p.nome.toLowerCase()) + '">' +
                '<img class="order-product-img" src="assets/images/' + esc(p.img) + '" alt="' + esc(p.nome) + '" loading="lazy">' +
                '<div class="order-product-body">' +
                    '<div class="order-product-name">' + esc(p.nome) + '</div>' +
                    priceHtml +
                    '<div class="order-product-controls">' + controls + '</div>' +
                '</div></div>';
        });

        grid.innerHTML = html;
    }

    /* ---- Update cart ---- */
    function updateCart(slug, unit, qty) {
        if (!cart[slug]) cart[slug] = { un: 0, kg: 0, obs: '' };
        cart[slug][unit] = qty;
        if (!cartHasItems(slug)) delete cart[slug];
        renderSidebar();
        renderDrawerItems();
        updateProductHighlights();
        updateBottomBar();
    }

    /* ---- Build cart item HTML (shared by sidebar + drawer) ---- */
    function buildCartItemsHtml() {
        var html = '';
        for (var slug in cart) {
            var c = cart[slug];
            if (!cartHasItems(slug)) continue;
            var product = PRODUCTS.find(function (p) { return p.slug === slug; });
            if (!product) continue;

            var qtyTags = '';
            if (c.un > 0) qtyTags += '<span class="sidebar-qty-tag">' + c.un + ' un</span>';
            if (c.kg > 0) qtyTags += '<span class="sidebar-qty-tag">' + c.kg + ' kg</span>';

            html += '<div class="sidebar-cart-item" data-slug="' + esc(slug) + '">' +
                '<div class="sidebar-item-top">' +
                    '<span class="sidebar-item-name">' + esc(product.nome) + '</span>' +
                    '<div class="sidebar-item-qty">' + qtyTags + '</div>' +
                    '<button class="sidebar-item-remove" data-slug="' + esc(slug) + '" aria-label="Remover">&times;</button>' +
                '</div>' +
                '<div class="sidebar-item-obs">' +
                    '<input type="text" class="sidebar-item-obs-input" data-slug="' + esc(slug) + '" placeholder="Obs. (ex: cortado fino, sem osso...)" value="' + esc(c.obs || '') + '">' +
                '</div>' +
            '</div>';
        }

        var totals = calcTotals();
        html += '<div class="sidebar-estimate">' +
            '<div class="sidebar-estimate-label">Valor Estimado</div>' +
            '<div class="sidebar-estimate-value">' + formatTotal(totals) + '</div>' +
            '<div class="sidebar-estimate-note">* Pre\u00e7o final confirmado na recolha/entrega</div>' +
        '</div>';

        return html;
    }

    /* ---- Render sidebar (desktop) ---- */
    function renderSidebar() {
        var container = document.getElementById('sidebar-items');
        var countEl = document.getElementById('sidebar-count');
        if (!container) return;

        var count = cartItemCount();
        countEl.textContent = count + (count === 1 ? ' item' : ' itens');

        if (count === 0) {
            container.innerHTML = '<p class="cart-empty">Nenhum produto selecionado.<br>Adicione produtos usando os bot\u00f5es + ao lado de cada item.</p>';
            return;
        }

        container.innerHTML = buildCartItemsHtml();
    }

    /* ---- Render drawer items (mobile) ---- */
    function renderDrawerItems() {
        var container = document.getElementById('cart-drawer-items');
        var countEl = document.getElementById('cart-drawer-count');
        var fabBadge = document.getElementById('cart-fab-badge');
        if (!container) return;

        var count = cartItemCount();
        if (countEl) countEl.textContent = count + (count === 1 ? ' item' : ' itens');
        if (fabBadge) fabBadge.textContent = count > 0 ? count : '';

        if (count === 0) {
            container.innerHTML = '<p class="cart-empty">Nenhum produto selecionado.</p>';
            return;
        }

        container.innerHTML = buildCartItemsHtml();
    }

    /* ---- Update product highlights ---- */
    function updateProductHighlights() {
        document.querySelectorAll('.order-product').forEach(function (el) {
            var slug = el.getAttribute('data-slug');
            el.classList.toggle('selected', cartHasItems(slug));

            el.querySelectorAll('.qty-row').forEach(function (row) {
                var minus = row.querySelector('.qty-minus');
                var input = row.querySelector('.qty-input');
                if (minus && input) {
                    var val = parseFloat(input.value) || 0;
                    minus.classList.toggle('active', val > 0);
                    input.classList.toggle('has-value', val > 0);
                }
            });
        });
    }

    /* ---- Update bottom bar ---- */
    function updateBottomBar() {
        var totalEl = document.getElementById('wizard-total');
        var nextBtn = document.getElementById('wizard-next-btn');
        var totals = calcTotals();
        totalEl.textContent = formatTotal(totals);
        if (currentStep === 1) {
            nextBtn.disabled = cartItemCount() === 0;
        }
    }

    /* ---- Wizard navigation ---- */
    function goToStep(step) {
        currentStep = step;

        document.querySelectorAll('.wizard-step').forEach(function (el) {
            el.classList.remove('wizard-step-active');
        });
        document.getElementById('wizard-step-' + step).classList.add('wizard-step-active');

        document.querySelectorAll('.wizard-nav-step').forEach(function (el) {
            var s = parseInt(el.getAttribute('data-step'));
            el.classList.remove('active', 'completed');
            if (s === step) el.classList.add('active');
            if (s < step) el.classList.add('completed');
        });

        var nextBtn = document.getElementById('wizard-next-btn');
        var backBtn = document.getElementById('wizard-back-btn');

        if (step === 1) {
            nextBtn.style.display = '';
            nextBtn.disabled = cartItemCount() === 0;
            backBtn.style.display = 'none';
            var fab = document.getElementById('cart-fab');
            if (fab) fab.classList.remove('hidden');
        } else {
            nextBtn.style.display = 'none';
            backBtn.style.display = '';
            var fab = document.getElementById('cart-fab');
            if (fab) fab.classList.add('hidden');
            renderFinalizeSummary();
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    /* ---- Render finalize summary ---- */
    function renderFinalizeSummary() {
        var container = document.getElementById('finalize-summary');
        if (!container) return;

        var html = '';
        for (var slug in cart) {
            var c = cart[slug];
            if (!cartHasItems(slug)) continue;
            var product = PRODUCTS.find(function (p) { return p.slug === slug; });
            if (!product) continue;

            var qtyParts = [];
            if (c.un > 0) qtyParts.push(c.un + ' un');
            if (c.kg > 0) qtyParts.push(c.kg + ' kg');

            html += '<div class="finalize-summary-item">' +
                '<span class="finalize-summary-name">' + esc(product.nome) +
                    (c.obs ? ' <span class="finalize-summary-obs">(' + esc(c.obs) + ')</span>' : '') +
                '</span>' +
                '<span class="finalize-summary-qty">' + qtyParts.join(' + ') + '</span>' +
            '</div>';
        }

        var totals = calcTotals();
        html += '<div class="finalize-summary-total">' +
            '<span class="finalize-summary-total-label">Total estimado</span>' +
            '<span class="finalize-summary-total-value">' + formatTotal(totals) + '</span>' +
        '</div>';

        container.innerHTML = html;
    }

    /* ---- Build WhatsApp message ---- */
    function buildMessage() {
        var name = document.getElementById('cart-name').value.trim();
        var phone = document.getElementById('cart-phone').value.trim();
        var phoneAlt = document.getElementById('cart-phone-alt').value.trim();

        var msg = 'Ol\u00e1, gostaria de fazer uma encomenda';
        if (name) msg += ' (nome: ' + name + ')';
        msg += '.';
        if (phone) msg += '\nTelefone: ' + phone;
        if (phoneAlt) msg += '\nContacto alternativo: ' + phoneAlt;
        msg += '\n\nProdutos:\n';

        for (var slug in cart) {
            var c = cart[slug];
            if (!cartHasItems(slug)) continue;
            var product = PRODUCTS.find(function (p) { return p.slug === slug; });
            if (!product) continue;
            var parts = [];
            if (c.un > 0) parts.push(c.un + ' un');
            if (c.kg > 0) parts.push(c.kg + ' kg');
            msg += '\u2022 ' + product.nome + ' \u2014 ' + parts.join(' + ');
            if (c.obs) msg += ' (' + c.obs + ')';
            msg += '\n';
        }

        var totals = calcTotals();
        if (totals.hasEstimate) {
            msg += '\nValor estimado: ' + formatTotal(totals);
            msg += '\n(Valor a confirmar na recolha/entrega)';
        }

        var paymentEl = document.querySelector('input[name="payment-method"]:checked');
        var payment = paymentEl ? paymentEl.value : 'dinheiro';
        var paymentLabel = payment === 'mb' ? 'Multibanco (MB)' : 'Dinheiro';
        msg += '\n\nPagamento: ' + paymentLabel;

        var pickupEl = document.querySelector('input[name="pickup-method"]:checked');
        var pickup = pickupEl ? pickupEl.value : 'loja';
        if (pickup === 'domicilio') {
            msg += '\nRecolha: Entrega ao domic\u00edlio';
            msg += '\n(Entregas de ter\u00e7a a quinta-feira, 15h\u201318h. Raio limitado. Taxa de entrega aplic\u00e1vel \u2014 a confirmar via WhatsApp.)';
        } else {
            msg += '\nRecolha: Recolha em loja';
            msg += '\n(Mercado de Brejos de Azeitão, R. Mário Viegas 1, 2925-656 São Lourenço)';
        }

        msg += '\n\nObrigado!';
        return msg;
    }

    /* ---- Handle remove from any cart container ---- */
    function handleCartRemove(e, grid) {
        var removeBtn = e.target.closest('.sidebar-item-remove');
        if (!removeBtn) return;
        var slug = removeBtn.getAttribute('data-slug');
        grid.querySelectorAll('.qty-input[data-slug="' + slug + '"]').forEach(function (inp) {
            inp.value = 0;
        });
        delete cart[slug];
        renderSidebar();
        renderDrawerItems();
        updateProductHighlights();
        updateBottomBar();
    }

    /* ---- Handle obs input from any cart container ---- */
    function handleCartObs(e, syncTarget) {
        if (!e.target.classList.contains('sidebar-item-obs-input')) return;
        var slug = e.target.getAttribute('data-slug');
        if (cart[slug]) cart[slug].obs = e.target.value;
        var otherInput = document.querySelector(syncTarget + ' .sidebar-item-obs-input[data-slug="' + slug + '"]');
        if (otherInput && otherInput !== e.target) otherInput.value = e.target.value;
    }

    /* ---- Init ---- */
    document.addEventListener('DOMContentLoaded', function () {
        loadProdutos(function () {
            renderGrid();
            renderSidebar();
            renderDrawerItems();
            updateBottomBar();

            document.querySelectorAll('.order-product, .order-grid-divider').forEach(function (el) {
                el.classList.add('hidden');
            });

            var grid = document.getElementById('order-grid');
            var hint = document.getElementById('order-grid-hint');

            /* Grid: Plus / Minus */
            grid.addEventListener('click', function (e) {
                var btn = e.target.closest('.qty-btn');
                if (!btn) return;
                var slug = btn.getAttribute('data-slug');
                var unit = btn.getAttribute('data-unit');
                var step = parseFloat(btn.getAttribute('data-step'));
                var input = grid.querySelector('.qty-input[data-slug="' + slug + '"][data-unit="' + unit + '"]');
                var val = parseFloat(input.value) || 0;
                var maxQty = unit === 'kg' ? MAX_KG : MAX_UN;

                if (btn.classList.contains('qty-plus')) {
                    val = Math.min(Math.round((val + step) * 10) / 10, maxQty);
                } else {
                    val = Math.max(0, Math.round((val - step) * 10) / 10);
                }
                input.value = val;
                updateCart(slug, unit, val);
            });

            /* Grid: Manual input */
            grid.addEventListener('change', function (e) {
                if (!e.target.classList.contains('qty-input')) return;
                var slug = e.target.getAttribute('data-slug');
                var unit = e.target.getAttribute('data-unit');
                var maxQty = unit === 'kg' ? MAX_KG : MAX_UN;
                var val = Math.max(0, parseFloat(e.target.value) || 0);
                val = Math.min(val, maxQty);
                val = Math.round(val * 10) / 10;
                e.target.value = val;
                updateCart(slug, unit, val);
            });

            /* Sidebar events */
            document.getElementById('sidebar-items').addEventListener('click', function (e) { handleCartRemove(e, grid); });
            document.getElementById('sidebar-items').addEventListener('input', function (e) { handleCartObs(e, '#cart-drawer-items'); });

            /* Drawer events */
            document.getElementById('cart-drawer-items').addEventListener('click', function (e) { handleCartRemove(e, grid); });
            document.getElementById('cart-drawer-items').addEventListener('input', function (e) { handleCartObs(e, '#sidebar-items'); });

            /* Filters */
            document.querySelectorAll('.order-filter').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    var filter = this.getAttribute('data-filter');
                    document.querySelectorAll('.order-filter').forEach(function (b) { b.classList.remove('active'); });
                    this.classList.add('active');
                    if (hint) hint.classList.add('hidden');

                    document.querySelectorAll('.order-product, .order-grid-divider').forEach(function (el) {
                        var cat = el.getAttribute('data-category');
                        var subcat = el.getAttribute('data-subcat') || '';
                        var show = false;
                        if (filter === 'all') show = true;
                        else if (filter === 'preparados') show = subcat.indexOf('preparados') !== -1;
                        else show = cat === filter;
                        el.classList.toggle('hidden', !show);
                    });
                });
            });

            /* Search */
            document.getElementById('order-search').addEventListener('input', function () {
                var q = this.value.toLowerCase().trim();
                if (q && hint) hint.classList.add('hidden');
                document.querySelectorAll('.order-grid-divider').forEach(function (el) {
                    el.classList.toggle('hidden', !!q);
                });
                document.querySelectorAll('.order-product').forEach(function (el) {
                    var name = el.getAttribute('data-name');
                    el.classList.toggle('hidden', q && name.indexOf(q) === -1);
                });
                if (q) {
                    document.querySelectorAll('.order-filter').forEach(function (b) { b.classList.remove('active'); });
                } else {
                    var anyActive = document.querySelector('.order-filter.active');
                    if (!anyActive && hint) {
                        hint.classList.remove('hidden');
                        document.querySelectorAll('.order-product, .order-grid-divider').forEach(function (el) {
                            el.classList.add('hidden');
                        });
                    }
                }
            });

            /* Mobile FAB + drawer */
            var fab = document.getElementById('cart-fab');
            var overlay = document.getElementById('cart-overlay');
            var drawer = document.getElementById('cart-drawer');

            function openDrawer() {
                drawer.classList.add('cart-drawer-open');
                overlay.classList.add('visible');
                document.body.style.overflow = 'hidden';
            }

            function closeDrawer() {
                drawer.classList.remove('cart-drawer-open');
                overlay.classList.remove('visible');
                document.body.style.overflow = '';
            }

            fab.addEventListener('click', openDrawer);
            overlay.addEventListener('click', closeDrawer);
            document.getElementById('cart-close-btn').addEventListener('click', function (e) {
                e.stopPropagation();
                closeDrawer();
            });

            /* Wizard step navigation */
            document.getElementById('wizard-next-btn').addEventListener('click', function () {
                if (cartItemCount() === 0) return;
                closeDrawer();
                goToStep(2);
            });

            document.getElementById('wizard-back-btn').addEventListener('click', function () { goToStep(1); });
            document.getElementById('wizard-back-top').addEventListener('click', function () { goToStep(1); });

            document.querySelectorAll('.wizard-nav-step').forEach(function (el) {
                el.addEventListener('click', function () {
                    var step = parseInt(this.getAttribute('data-step'));
                    if (step === 1) goToStep(1);
                    if (step === 2 && cartItemCount() > 0) goToStep(2);
                });
            });

            /* Delivery info toggle */
            var deliveryInfo = document.getElementById('cart-delivery-info');
            document.querySelectorAll('input[name="pickup-method"]').forEach(function (radio) {
                radio.addEventListener('change', function () {
                    if (deliveryInfo) deliveryInfo.style.display = this.value === 'domicilio' ? 'flex' : 'none';
                });
            });

            /* RGPD consent */
            var consentCheckbox = document.getElementById('cart-consent');
            var sendBtn = document.getElementById('btn-send-order');
            if (consentCheckbox && sendBtn) {
                consentCheckbox.addEventListener('change', function () {
                    sendBtn.disabled = !this.checked;
                });
            }

            /* Send order */
            document.getElementById('btn-send-order').addEventListener('click', function () {
                if (cartItemCount() === 0) return;
                if (consentCheckbox && !consentCheckbox.checked) return;

                var name = document.getElementById('cart-name').value.trim();
                var phone = document.getElementById('cart-phone').value.trim();

                if (!name) {
                    document.getElementById('cart-name').focus();
                    document.getElementById('cart-name').style.borderColor = '#CC0000';
                    return;
                }
                if (!phone) {
                    document.getElementById('cart-phone').focus();
                    document.getElementById('cart-phone').style.borderColor = '#CC0000';
                    return;
                }

                var msg = buildMessage();
                window.open('https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg), '_blank');
            });

            /* Clear validation styling on input */
            ['cart-name', 'cart-phone'].forEach(function (id) {
                var el = document.getElementById(id);
                if (el) {
                    el.addEventListener('input', function () { this.style.borderColor = ''; });
                }
            });

        }); // end loadProdutos
    });
})();
