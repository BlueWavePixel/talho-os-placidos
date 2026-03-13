/* ========================================
   ENCOMENDAS — OS PLÁCIDOS
   Catálogo + Carrinho + WhatsApp
   ======================================== */

(function () {
    'use strict';

    var WHATSAPP_NUMBER = '351939372440';
    var PH = 'produtos/placeholder.jpg';

    var PRODUCTS = [];
    var CAT_LABELS = {};
    var SUBCAT_LABELS = {};
    var CATEGORY_EMOJI = {};

    /* ---- Unidade base: 'un' = só unidade, 'kg' = só kg, 'dual' = ambos un + kg ---- */
    /* SYNC: This product list is duplicated in admin.html and encomendas.js — update both when changing products */
    var UNIT_CFG = {
        /* Novilho */
        'bife-de-novilho': 'dual',
        'costoleta-de-novilho': 'dual',
        'rabo-de-boi': 'dual',
        'mao-de-vaca': 'dual',
        'hamburguer-de-novilho': 'dual',
        'popietes-de-novilho': 'un',
        'entremeada-de-novilho': 'dual',
        'lombo-de-novilho': 'kg',
        'escalopes-de-novilho': 'kg',
        'strogonoff-de-novilho': 'kg',
        /* Porco */
        'bife-de-porco': 'dual',
        'costoleta-do-pe': 'dual',
        'costoleta-do-fundo': 'dual',
        'chispe-da-mao': 'dual',
        'salsicha-fresca': 'dual',
        'orelha-de-porco': 'dual',
        'bochechas-de-porco': 'dual',
        'queixadas-de-porco': 'dual',
        'rabo-de-porco': 'dual',
        'figado-de-porco': 'dual',
        'popietes-de-porco': 'un',
        'hamburguer-de-porco': 'dual',
        'hamburguer-misto': 'dual',
        'espetadas-de-porco-com-bacon': 'dual',
        'almondegas': 'dual',
        'salame-de-carne-com-queijo-e-bacon': 'un',
        'lombinho-de-porco': 'dual',
        'tiras-de-entrecosto': 'dual',
        'entrecosto-a-italiana': 'kg',
        'costoleta-do-lombo': 'dual',
        'lombo-recheado': 'un',
        'strogonoff-de-porco': 'kg',
        /* Aves */
        'frango-do-campo': 'un',
        'frango': 'un',
        'galinha-grande': 'un',
        'peito-de-frango': 'dual',
        'pernas-de-frango': 'dual',
        'pernas-de-frango-recheadas-com-farinheira': 'un',
        'popietes-de-frango': 'un',
        'hamburguer-de-frango': 'dual',
        'panados-de-frango': 'un',
        'folhados-de-frango': 'un',
        'strogonoff-de-frango': 'kg',
        'perna-de-peru': 'un',
        'bife-de-peru': 'dual',
        'popietes-de-peru': 'un',
        'espetadas-de-peru': 'dual',
        'hamburguer-de-peru': 'dual',
        'strogonoff-de-peru': 'kg',
        /* Cabrito */
        'cabrito-inteiro': 'un',
        'metades-de-cabrito': 'un',
        /* Borrego */
        'borrego-inteiro': 'un',
        'metades-de-borrego': 'un',
        'quartos-de-borrego': 'un',
        /* Coelho */
        'coelho-pequeno': 'un',
        /* Enchidos */
        'farinheira': 'un',
        'morcela-alentejana': 'un',
        'chourico-alentejano': 'un',
        'morcela-de-assar': 'un',
        'chourico-alentejano-especial': 'un',
        'chourico-corrente': 'un',
        'alheira-de-mirandela': 'un',
        'chourico-de-sangue': 'dual'
    };

    function unitType(slug) { return UNIT_CFG[slug] || 'kg'; }

    function loadProdutos(cb) {
        var isSeasonalPreview = window.location.search.indexOf('seasonal=1') !== -1;
        var apiUrl = 'api.php?action=produtos' + (isSeasonalPreview ? '&all=1' : '');
        var xhr = new XMLHttpRequest();
        xhr.open('GET', apiUrl);
        xhr.onload = function() {
            if (xhr.status === 200) {
                try {
                    var data = JSON.parse(xhr.responseText);

                    (data.categorias || []).forEach(function(c) {
                        CAT_LABELS[c.id] = c.emoji + ' ' + c.nome;
                        CATEGORY_EMOJI[c.id] = c.emoji;
                        (c.subcategorias || []).forEach(function(sc) {
                            SUBCAT_LABELS[sc.id] = c.emoji + ' ' + sc.nome;
                        });
                    });

                    var catOrder = {};
                    (data.categorias || []).forEach(function(c) {
                        catOrder[c.id] = c.ordem || 0;
                    });

                    PRODUCTS = (data.produtos || []).sort(function(a, b) {
                        var catDiff = (catOrder[a.cat] || 0) - (catOrder[b.cat] || 0);
                        if (catDiff !== 0) return catDiff;
                        return (a.ordem || 0) - (b.ordem || 0);
                    });
                } catch (e) {
                    console.error('Erro ao carregar produtos:', e);
                }
            }
            if (cb) cb();
        };
        xhr.onerror = function() { if (cb) cb(); };
        xhr.send();
    }

    /* ---- Estado do carrinho ----
       Para dual:  cart[slug] = { un: 2, kg: 1.5 }
       Para un:    cart[slug] = { un: 3, kg: 0 }
       Para kg:    cart[slug] = { un: 0, kg: 2 }
    */
    var cart = {};

    function cartHasItems(slug) {
        var c = cart[slug];
        return c && (c.un > 0 || c.kg > 0);
    }

    function cartItemCount() {
        var n = 0;
        for (var k in cart) { if (cartHasItems(k)) n++; }
        return n;
    }

    /* ---- Render grid ---- */
    function renderGrid() {
        var grid = document.getElementById('order-grid');
        var html = '';
        var lastSubcat = '';

        PRODUCTS.forEach(function (p) {

            if (p.subcat && p.subcat !== lastSubcat) {
                html += '<div class="order-grid-divider" data-category="' + p.cat + '" data-subcat="' + p.subcat + '">' +
                    '<span>' + (SUBCAT_LABELS[p.subcat] || p.subcat) + '</span>' +
                '</div>';
                lastSubcat = p.subcat;
            } else if (!p.subcat && lastSubcat) {
                lastSubcat = '';
            }

            var ut = unitType(p.slug);
            var controls = '';

            if (ut === 'dual') {
                controls =
                    '<div class="qty-row">' +
                        '<button class="qty-btn qty-minus" data-slug="' + p.slug + '" data-unit="un" data-step="1" aria-label="Remover un">\u2212</button>' +
                        '<input class="qty-input" type="number" min="0" step="1" value="0" data-slug="' + p.slug + '" data-unit="un">' +
                        '<span class="qty-unit">un</span>' +
                        '<button class="qty-btn qty-plus" data-slug="' + p.slug + '" data-unit="un" data-step="1" aria-label="Adicionar un">+</button>' +
                    '</div>' +
                    '<div class="qty-row">' +
                        '<button class="qty-btn qty-minus" data-slug="' + p.slug + '" data-unit="kg" data-step="0.5" aria-label="Remover kg">\u2212</button>' +
                        '<input class="qty-input" type="number" min="0" step="0.5" value="0" data-slug="' + p.slug + '" data-unit="kg">' +
                        '<span class="qty-unit">kg</span>' +
                        '<button class="qty-btn qty-plus" data-slug="' + p.slug + '" data-unit="kg" data-step="0.5" aria-label="Adicionar kg">+</button>' +
                    '</div>';
            } else {
                var isUn = ut === 'un';
                var step = isUn ? 1 : 0.5;
                var label = isUn ? 'un' : 'kg';
                var uKey = isUn ? 'un' : 'kg';
                controls =
                    '<div class="qty-row">' +
                        '<button class="qty-btn qty-minus" data-slug="' + p.slug + '" data-unit="' + uKey + '" data-step="' + step + '" aria-label="Remover">\u2212</button>' +
                        '<input class="qty-input" type="number" min="0" step="' + step + '" value="0" data-slug="' + p.slug + '" data-unit="' + uKey + '">' +
                        '<span class="qty-unit">' + label + '</span>' +
                        '<button class="qty-btn qty-plus" data-slug="' + p.slug + '" data-unit="' + uKey + '" data-step="' + step + '" aria-label="Adicionar">+</button>' +
                    '</div>';
            }

            var pVal = p.preco_kg || 0;
            var priceHtml = pVal > 0
                ? '<div class="order-product-price">' + pVal.toFixed(2) + ' \u20ac/kg</div>'
                : '<div class="order-product-price price-consulta">Pre\u00e7o sob consulta</div>';

            html += '<div class="order-product" data-category="' + p.cat + '" data-subcat="' + (p.subcat || '') + '" data-slug="' + p.slug + '" data-name="' + p.nome.toLowerCase() + '">' +
                '<img class="order-product-img" src="assets/images/' + p.img + '" alt="' + p.nome + '" loading="lazy">' +
                '<div class="order-product-body">' +
                    '<div class="order-product-name">' + p.nome + '</div>' +
                    priceHtml +
                    '<div class="order-product-controls">' + controls + '</div>' +
                '</div>' +
            '</div>';
        });

        grid.innerHTML = html;
    }

    /* ---- Update cart ---- */
    function updateCart(slug, unit, qty) {
        if (!cart[slug]) cart[slug] = { un: 0, kg: 0 };
        cart[slug][unit] = qty;
        if (!cartHasItems(slug)) delete cart[slug];
        renderCart();
        updateProductHighlights();
    }

    function renderCart() {
        var cartEl = document.getElementById('order-cart');
        var cartItems = document.getElementById('cart-items');
        var cartFooter = document.getElementById('cart-footer');
        var cartCount = document.getElementById('cart-count');
        var fabBadge = document.getElementById('cart-fab-badge');
        var count = cartItemCount();

        if (fabBadge) fabBadge.textContent = count > 0 ? count : '';

        if (count === 0) {
            cartItems.innerHTML = '<p class="cart-empty">Nenhum produto selecionado.<br>Adicione produtos usando os bot\u00f5es + ao lado de cada item.</p>';
            cartFooter.style.display = 'none';
            cartCount.textContent = '0 itens';
            cartEl.classList.add('cart-empty-state');
            cartEl.classList.remove('cart-open');
            return;
        }

        cartEl.classList.remove('cart-empty-state');

        cartCount.textContent = count + (count === 1 ? ' item' : ' itens');
        cartFooter.style.display = 'block';

        var html = '';
        for (var slug in cart) {
            var c = cart[slug];
            if (!cartHasItems(slug)) continue;
            var product = PRODUCTS.find(function (p) { return p.slug === slug; });
            if (!product) continue;
            var emoji = CATEGORY_EMOJI[product.cat] || '';

            var qtyControls = '';
            if (c.un > 0) {
                qtyControls += '<div class="cart-item-edit">' +
                    '<button class="cart-edit-btn" data-slug="' + slug + '" data-unit="un" data-dir="-1">\u2212</button>' +
                    '<span class="cart-edit-val">' + c.un + ' un</span>' +
                    '<button class="cart-edit-btn" data-slug="' + slug + '" data-unit="un" data-dir="1">+</button>' +
                '</div>';
            }
            if (c.kg > 0) {
                qtyControls += '<div class="cart-item-edit">' +
                    '<button class="cart-edit-btn" data-slug="' + slug + '" data-unit="kg" data-dir="-1">\u2212</button>' +
                    '<span class="cart-edit-val">' + c.kg + ' kg</span>' +
                    '<button class="cart-edit-btn" data-slug="' + slug + '" data-unit="kg" data-dir="1">+</button>' +
                '</div>';
            }

            html += '<div class="cart-item">' +
                '<span class="cart-item-name">' + emoji + ' ' + product.nome + '</span>' +
                '<div class="cart-item-qty">' + qtyControls + '</div>' +
                '<button class="cart-item-remove" data-slug="' + slug + '" aria-label="Remover">&times;</button>' +
            '</div>';
        }

        cartItems.innerHTML = html;
    }

    function updateProductHighlights() {
        document.querySelectorAll('.order-product').forEach(function (el) {
            var slug = el.getAttribute('data-slug');
            el.classList.toggle('selected', cartHasItems(slug));

            el.querySelectorAll('.qty-row').forEach(function (row) {
                var minus = row.querySelector('.qty-minus');
                var input = row.querySelector('.qty-input');
                if (minus && input) {
                    minus.classList.toggle('active', parseFloat(input.value) > 0);
                }
            });
        });
    }

    /* ---- Build WhatsApp message ---- */
    function buildMessage() {
        var name = document.getElementById('cart-name').value.trim();
        var note = document.getElementById('cart-note').value.trim();

        var orderTypeEl = document.querySelector('input[name="order-type"]:checked');
        var orderType = orderTypeEl ? orderTypeEl.value : '24h';
        var typeLabel = orderType === '48h'
            ? 'Com Or\u00e7amento (48h) \u2014 pretendo receber or\u00e7amento antes da confirma\u00e7\u00e3o'
            : 'R\u00e1pida (24h) \u2014 aceito o valor indicado pelo talho';

        var msg = 'Ol\u00e1, gostaria de fazer uma encomenda';
        if (name) msg += ' (nome: ' + name + ')';
        msg += '.\n\n';
        msg += 'Tipo: ' + typeLabel + '\n\n';
        msg += 'Produtos:\n';

        for (var slug in cart) {
            var c = cart[slug];
            if (!cartHasItems(slug)) continue;
            var product = PRODUCTS.find(function (p) { return p.slug === slug; });
            if (!product) continue;
            var emoji = CATEGORY_EMOJI[product.cat] || '';

            var parts = [];
            if (c.un > 0) parts.push(c.un + ' un');
            if (c.kg > 0) parts.push(c.kg + ' kg');

            msg += emoji + ' ' + product.nome + ' \u2014 ' + parts.join(' + ') + '\n';
        }

        if (note) msg += '\nObserva\u00e7\u00f5es: ' + note;

        var paymentEl = document.querySelector('input[name="payment-method"]:checked');
        var payment = paymentEl ? paymentEl.value : 'dinheiro';
        var paymentLabel = payment === 'mb' ? 'Multibanco (MB)' : 'Dinheiro';
        msg += '\n\nPagamento: ' + paymentLabel;

        if (orderType === '48h') {
            msg += '\n\nEstou ciente de que os pre\u00e7os podem sofrer altera\u00e7\u00f5es devido aos fornecedores.';
        }

        msg += '\n\nObrigado!';
        return msg;
    }

    /* ---- Init ---- */
    document.addEventListener('DOMContentLoaded', function () {
        loadProdutos(function () {
        renderGrid();
        renderCart();

        /* Esconder todos os produtos no início */
        document.querySelectorAll('.order-product, .order-grid-divider').forEach(function (el) {
            el.classList.add('hidden');
        });

        var grid = document.getElementById('order-grid');
        var hint = document.getElementById('order-grid-hint');

        /* Plus / Minus */
        grid.addEventListener('click', function (e) {
            var btn = e.target.closest('.qty-btn');
            if (!btn) return;

            var slug = btn.getAttribute('data-slug');
            var unit = btn.getAttribute('data-unit');
            var step = parseFloat(btn.getAttribute('data-step'));
            var input = grid.querySelector('.qty-input[data-slug="' + slug + '"][data-unit="' + unit + '"]');
            var val = parseFloat(input.value) || 0;

            if (btn.classList.contains('qty-plus')) {
                val = Math.round((val + step) * 10) / 10;
            } else {
                val = Math.max(0, Math.round((val - step) * 10) / 10);
            }

            input.value = val;
            updateCart(slug, unit, val);
        });

        /* Manual input */
        grid.addEventListener('change', function (e) {
            if (!e.target.classList.contains('qty-input')) return;
            var slug = e.target.getAttribute('data-slug');
            var unit = e.target.getAttribute('data-unit');
            var val = Math.max(0, parseFloat(e.target.value) || 0);
            val = Math.round(val * 10) / 10;
            e.target.value = val;
            updateCart(slug, unit, val);
        });

        /* Cart item actions (edit qty + remove) */
        document.getElementById('cart-items').addEventListener('click', function (e) {
            /* Edit qty in cart */
            var editBtn = e.target.closest('.cart-edit-btn');
            if (editBtn) {
                var slug = editBtn.getAttribute('data-slug');
                var unit = editBtn.getAttribute('data-unit');
                var dir = parseInt(editBtn.getAttribute('data-dir'));
                var step = unit === 'kg' ? 0.5 : 1;
                var c = cart[slug];
                if (!c) return;

                var newVal = Math.max(0, Math.round((c[unit] + dir * step) * 10) / 10);
                c[unit] = newVal;

                /* Sync grid input */
                var gridInput = grid.querySelector('.qty-input[data-slug="' + slug + '"][data-unit="' + unit + '"]');
                if (gridInput) gridInput.value = newVal;

                if (!cartHasItems(slug)) delete cart[slug];
                renderCart();
                updateProductHighlights();
                return;
            }

            /* Remove from cart */
            var removeBtn = e.target.closest('.cart-item-remove');
            if (!removeBtn) return;
            var slug = removeBtn.getAttribute('data-slug');
            grid.querySelectorAll('.qty-input[data-slug="' + slug + '"]').forEach(function (inp) {
                inp.value = 0;
            });
            delete cart[slug];
            renderCart();
            updateProductHighlights();
        });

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

                    if (filter === 'all') {
                        show = true;
                    } else if (filter === 'preparados') {
                        show = subcat.indexOf('preparados') !== -1;
                    } else {
                        show = cat === filter;
                    }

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
                /* Se limpou pesquisa e nenhum filtro ativo, voltar ao estado inicial */
                var anyActive = document.querySelector('.order-filter.active');
                if (!anyActive && hint) {
                    hint.classList.remove('hidden');
                    document.querySelectorAll('.order-product, .order-grid-divider').forEach(function (el) {
                        el.classList.add('hidden');
                    });
                }
            }
        });

        /* Cart toggle (desktop) */
        document.getElementById('cart-header').addEventListener('click', function () {
            var cartEl = document.getElementById('order-cart');
            if (window.innerWidth > 768) {
                if (cartItemCount() > 0) cartEl.classList.toggle('cart-open');
            } else {
                closeDrawer();
            }
        });

        /* Mobile FAB + drawer */
        var fab = document.getElementById('cart-fab');
        var overlay = document.getElementById('cart-overlay');

        function openDrawer() {
            document.getElementById('order-cart').classList.add('cart-drawer-open');
            overlay.classList.add('visible');
            document.body.style.overflow = 'hidden';
        }

        function closeDrawer() {
            document.getElementById('order-cart').classList.remove('cart-drawer-open');
            overlay.classList.remove('visible');
            document.body.style.overflow = '';
        }

        fab.addEventListener('click', openDrawer);
        overlay.addEventListener('click', closeDrawer);
        document.getElementById('cart-close-btn').addEventListener('click', function (e) {
            e.stopPropagation();
            closeDrawer();
        });

        /* Send order */
        document.getElementById('btn-send-order').addEventListener('click', function () {
            if (cartItemCount() === 0) return;
            var msg = buildMessage();
            window.open('https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg), '_blank');
        });
        }); // end loadProdutos
    });
})();
