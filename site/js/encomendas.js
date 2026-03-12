/* ========================================
   ENCOMENDAS — OS PLÁCIDOS
   Catálogo + Carrinho + WhatsApp
   ======================================== */

(function () {
    'use strict';

    var WHATSAPP_NUMBER = '351939372440';

    var CATEGORY_LABELS = {
        novilho: 'Novilho',
        porco: 'Porco',
        aves: 'Aves',
        coelho: 'Coelho',
        enchidos: 'Enchidos'
    };

    var CATEGORY_EMOJI = {
        novilho: String.fromCodePoint(0x1F969),
        porco: String.fromCodePoint(0x1F969),
        aves: String.fromCodePoint(0x1F414),
        coelho: String.fromCodePoint(0x1F407),
        enchidos: String.fromCodePoint(0x1F32D)
    };

    // Unidade por categoria (kg para carnes, un para enchidos/aves inteiras)
    var UNIT_MAP = {
        'frango-do-campo': 'un',
        'frango': 'un',
        'galinha-grande': 'un',
        'perna-de-peru': 'un',
        'coelho-pequeno': 'un',
        'farinheira': 'un',
        'morcela-alentejana': 'un',
        'chourico-alentejano': 'un',
        'morcela-de-assar': 'un',
        'chourico-alentejano-especial': 'un',
        'chourico-corrente': 'un',
        'alheira-de-mirandela': 'un',
        'popietes': 'un',
        'salame-de-carne-com-queijo-e-bacon': 'un',
        'pernas-de-frango-recheadas-com-farinheira': 'un'
    };

    // Produtos que aceitam kg OU un (o cliente escolhe)
    var DUAL_UNIT = {
        'hamburguer-de-novilho': true,
        'hamburguer-de-porco': true,
        'hamburguer-de-frango': true,
        'hamburguer-de-peru': true,
        'hamburguer-misto': true,
        'costela-do-pe-porco': true,
        'costela-do-fundo-porco': true,
        'costela-de-novilho': true,
        'espetadas-de-porco-com-bacon': true,
        'espetadas-de-peru': true,
        'almondegas': true,
        'salsicha-fresca': true,
        'pernas-de-frango': true
    };

    // Produtos
    var PRODUCTS = [
        // Novilho
        { slug: 'bife-de-novilho', nome: 'Bife de Novilho', cat: 'novilho', img: 'produtos/novilho/bife-de-novilho.jpg' },
        { slug: 'vazia-de-novilho', nome: 'Vazia de Novilho', cat: 'novilho', img: 'produtos/novilho/vazia-de-novilho.jpg' },
        { slug: 'picanha', nome: 'Picanha', cat: 'novilho', img: 'produtos/novilho/picanha.jpg' },
        { slug: 'costela-de-novilho', nome: 'Costela de Novilho', cat: 'novilho', img: 'produtos/novilho/costela-de-novilho.jpg' },
        { slug: 'entremeada-de-novilho', nome: 'Entremeada de Novilho', cat: 'novilho', img: 'produtos/novilho/entremeada-de-novilho.jpg' },
        { slug: 'guisar-de-novilho', nome: 'Guisar de Novilho', cat: 'novilho', img: 'produtos/novilho/guisar-de-novilho.jpg' },
        { slug: 'carne-de-cozer-novilho', nome: 'Carne de Cozer', cat: 'novilho', img: 'produtos/novilho/carne-de-cozer-novilho.jpg' },
        { slug: 'ganco-de-novilho', nome: 'Ganço de Novilho', cat: 'novilho', img: 'produtos/novilho/ganco-de-novilho.jpg' },
        { slug: 'hamburguer-de-novilho', nome: 'Hambúrguer de Novilho', cat: 'novilho', img: 'produtos/novilho/bife-de-novilho.jpg' },
        // Porco
        { slug: 'bife-de-porco', nome: 'Bife de Porco', cat: 'porco', img: 'produtos/porco/bife-de-porco.jpg' },
        { slug: 'lombo-de-porco', nome: 'Lombo de Porco', cat: 'porco', img: 'produtos/porco/lombo-de-porco.jpg' },
        { slug: 'lombinho-de-porco', nome: 'Lombinho de Porco', cat: 'porco', img: 'produtos/porco/lombinho-de-porco.jpg' },
        { slug: 'entremeada-de-porco', nome: 'Entremeada de Porco', cat: 'porco', img: 'produtos/porco/entremeada-de-porco.jpg' },
        { slug: 'entrecosto-de-porco', nome: 'Entrecosto de Porco', cat: 'porco', img: 'produtos/porco/entrecosto-de-porco.jpg' },
        { slug: 'espetadas-de-porco-com-bacon', nome: 'Espetadas c/ Bacon', cat: 'porco', img: 'produtos/porco/espetadas-de-porco-com-bacon.jpg' },
        { slug: 'costela-do-pe-porco', nome: 'Costela do Pé', cat: 'porco', img: 'produtos/porco/costela-do-pe-porco.jpg' },
        { slug: 'costela-do-fundo-porco', nome: 'Costela do Fundo', cat: 'porco', img: 'produtos/porco/costela-do-fundo-porco.jpg' },
        { slug: 'pa-de-porco-com-osso', nome: 'Pá c/ Osso', cat: 'porco', img: 'produtos/porco/pa-de-porco-com-osso.jpg' },
        { slug: 'perna-de-porco-estufar', nome: 'Perna Estufar', cat: 'porco', img: 'produtos/porco/perna-de-porco-estufar.jpg' },
        { slug: 'chispe-da-mao', nome: 'Chispe da Mão', cat: 'porco', img: 'produtos/porco/chispe-da-mao.jpg' },
        { slug: 'guisar-de-porco', nome: 'Guisar de Porco', cat: 'porco', img: 'produtos/porco/guisar-de-porco.jpg' },
        { slug: 'salsicha-fresca', nome: 'Salsicha Fresca', cat: 'porco', img: 'produtos/porco/salsicha-fresca.jpg' },
        { slug: 'almondegas', nome: 'Almôndegas', cat: 'porco', img: 'produtos/porco/almondegas.jpg' },
        { slug: 'popietes', nome: 'Popietes', cat: 'porco', img: 'produtos/porco/popietes.jpg' },
        { slug: 'salame-de-carne-com-queijo-e-bacon', nome: 'Salame c/ Queijo e Bacon', cat: 'porco', img: 'produtos/porco/salame-de-carne-com-queijo-e-bacon.jpg' },
        { slug: 'hamburguer-de-porco', nome: 'Hambúrguer de Porco', cat: 'porco', img: 'produtos/porco/bife-de-porco.jpg' },
        { slug: 'hamburguer-misto', nome: 'Hambúrguer Misto', cat: 'porco', img: 'produtos/porco/lombo-de-porco.jpg' },
        // Aves — Frango
        { slug: 'frango-do-campo', nome: 'Frango do Campo', cat: 'aves', subcat: 'frango', img: 'produtos/aves/frango-do-campo.jpg' },
        { slug: 'frango', nome: 'Frango', cat: 'aves', subcat: 'frango', img: 'produtos/aves/frango.jpg' },
        { slug: 'galinha-grande', nome: 'Galinha Grande', cat: 'aves', subcat: 'frango', img: 'produtos/aves/galinha-grande.jpg' },
        { slug: 'peito-de-frango', nome: 'Peito de Frango', cat: 'aves', subcat: 'frango', img: 'produtos/aves/peito-de-frango.jpg' },
        { slug: 'pernas-de-frango', nome: 'Pernas de Frango', cat: 'aves', subcat: 'frango', img: 'produtos/aves/pernas-de-frango.jpg' },
        { slug: 'pernas-de-frango-recheadas-com-farinheira', nome: 'Pernas Recheadas c/ Farinheira', cat: 'aves', subcat: 'frango', img: 'produtos/aves/pernas-de-frango-recheadas-com-farinheira.jpg' },
        { slug: 'miudos-de-frango', nome: 'Miúdos de Frango', cat: 'aves', subcat: 'frango', img: 'produtos/aves/miudos-de-frango.jpg' },
        { slug: 'hamburguer-de-frango', nome: 'Hambúrguer de Frango', cat: 'aves', subcat: 'frango', img: 'produtos/aves/peito-de-frango.jpg' },
        // Aves — Peru
        { slug: 'perna-de-peru', nome: 'Perna de Perú', cat: 'aves', subcat: 'peru', img: 'produtos/peru/perna-de-peru.jpg' },
        { slug: 'asas-de-peru', nome: 'Asas de Perú', cat: 'aves', subcat: 'peru', img: 'produtos/peru/asas-de-peru.jpg' },
        { slug: 'bife-de-peru', nome: 'Bife de Perú', cat: 'aves', subcat: 'peru', img: 'produtos/peru/bife-de-peru-1.jpg' },
        { slug: 'espetadas-de-peru', nome: 'Espetadas de Perú', cat: 'aves', subcat: 'peru', img: 'produtos/peru/espetadas-de-peru-1.jpg' },
        { slug: 'hamburguer-de-peru', nome: 'Hambúrguer de Peru', cat: 'aves', subcat: 'peru', img: 'produtos/peru/bife-de-peru-1.jpg' },
        // Coelho
        { slug: 'coelho-pequeno', nome: 'Coelho Pequeno', cat: 'coelho', img: 'produtos/coelho/coelho-pequeno.jpg' },
        // Enchidos
        { slug: 'chourico-alentejano', nome: 'Chouriço Alentejano', cat: 'enchidos', img: 'produtos/enchidos/chourico-alentejano.jpg' },
        { slug: 'chourico-alentejano-especial', nome: 'Chouriço Alentejano Especial', cat: 'enchidos', img: 'produtos/enchidos/chourico-alentejano-especial.jpg' },
        { slug: 'chourico-corrente', nome: 'Chouriço Corrente', cat: 'enchidos', img: 'produtos/enchidos/chourico-corrente.jpg' },
        { slug: 'farinheira', nome: 'Farinheira', cat: 'enchidos', img: 'produtos/enchidos/farinheira.jpg' },
        { slug: 'morcela-alentejana', nome: 'Morcela Alentejana', cat: 'enchidos', img: 'produtos/enchidos/morcela-alentejana.jpg' },
        { slug: 'morcela-de-assar', nome: 'Morcela de Assar', cat: 'enchidos', img: 'produtos/enchidos/morcela-de-assar.jpg' },
        { slug: 'alheira-de-mirandela', nome: 'Alheira de Mirandela', cat: 'enchidos', img: 'produtos/enchidos/alheira-de-mirandela.jpg' },
        { slug: 'bacon', nome: 'Bacon', cat: 'enchidos', img: 'produtos/enchidos/bacon.jpg' }
    ];

    // Estado do carrinho
    var cart = {};
    // Unidade escolhida para produtos dual (slug → 'un' ou 'kg')
    var cartUnits = {};

    function getUnit(slug) {
        return UNIT_MAP[slug] || 'kg';
    }

    function getStep(slug) {
        return getUnit(slug) === 'un' ? 1 : 0.5;
    }

    var SUBCAT_LABELS = {
        frango: String.fromCodePoint(0x1F414) + ' Frango',
        peru: String.fromCodePoint(0x1F983) + ' Peru'
    };

    // Render grid
    function renderGrid() {
        var grid = document.getElementById('order-grid');
        var html = '';
        var lastSubcat = '';

        PRODUCTS.forEach(function (p) {
            // Subcategory divider
            if (p.subcat && p.subcat !== lastSubcat) {
                html += '<div class="order-grid-divider" data-category="' + p.cat + '">' +
                    '<span>' + (SUBCAT_LABELS[p.subcat] || p.subcat) + '</span>' +
                '</div>';
                lastSubcat = p.subcat;
            } else if (!p.subcat) {
                lastSubcat = '';
            }
            var isDual = DUAL_UNIT[p.slug];
            var unit = getUnit(p.slug);
            var step = getStep(p.slug);
            var unitLabel = unit === 'un' ? 'un' : 'kg';

            var unitSelector = '';
            if (isDual) {
                unitSelector = '<div class="unit-selector" data-slug="' + p.slug + '">' +
                    '<button class="unit-btn active" data-unit="un">un</button>' +
                    '<button class="unit-btn" data-unit="kg">kg</button>' +
                '</div>';
            }

            html += '<div class="order-product" data-category="' + p.cat + '" data-slug="' + p.slug + '" data-name="' + p.nome.toLowerCase() + '">' +
                '<img class="order-product-img" src="assets/images/' + p.img + '" alt="' + p.nome + '" loading="lazy">' +
                '<div class="order-product-body">' +
                    '<div class="order-product-name">' + p.nome + '</div>' +
                    unitSelector +
                    '<div class="order-product-controls">' +
                        '<button class="qty-btn qty-minus" data-slug="' + p.slug + '" data-step="' + (isDual ? 1 : step) + '" aria-label="Remover">-</button>' +
                        '<input class="qty-input" type="number" min="0" step="' + (isDual ? 1 : step) + '" value="0" data-slug="' + p.slug + '">' +
                        '<span class="qty-unit">' + (isDual ? 'un' : unitLabel) + '</span>' +
                        '<button class="qty-btn qty-plus" data-slug="' + p.slug + '" data-step="' + (isDual ? 1 : step) + '" aria-label="Adicionar">+</button>' +
                    '</div>' +
                '</div>' +
            '</div>';
        });

        grid.innerHTML = html;
    }

    // Update cart
    function updateCart(slug, qty) {
        if (qty > 0) {
            cart[slug] = qty;
            // Save unit for dual products if not set
            if (DUAL_UNIT[slug] && !cartUnits[slug]) {
                cartUnits[slug] = 'un';
            }
        } else {
            delete cart[slug];
            delete cartUnits[slug];
        }
        renderCart();
        updateProductHighlights();
    }

    function renderCart() {
        var cartEl = document.getElementById('order-cart');
        var cartItems = document.getElementById('cart-items');
        var cartFooter = document.getElementById('cart-footer');
        var cartCount = document.getElementById('cart-count');
        var fabBadge = document.getElementById('cart-fab-badge');
        var keys = Object.keys(cart);

        // Update FAB badge
        if (fabBadge) {
            fabBadge.textContent = keys.length > 0 ? keys.length : '';
        }

        if (keys.length === 0) {
            cartItems.innerHTML = '<p class="cart-empty">Nenhum produto selecionado.<br>Adicione produtos usando os botões + ao lado de cada item.</p>';
            cartFooter.style.display = 'none';
            cartCount.textContent = '0 itens';
            cartEl.classList.add('cart-empty-state');
            cartEl.classList.remove('cart-open');
            return;
        }

        cartEl.classList.remove('cart-empty-state');
        // Auto-open on desktop only
        if (window.innerWidth > 768 && !cartEl.classList.contains('cart-open')) {
            cartEl.classList.add('cart-open');
        }

        cartCount.textContent = keys.length + (keys.length === 1 ? ' item' : ' itens');
        cartFooter.style.display = 'block';

        var html = '';
        keys.forEach(function (slug) {
            var product = PRODUCTS.find(function (p) { return p.slug === slug; });
            if (!product) return;
            var unit = cartUnits[slug] || getUnit(slug);
            var qtyLabel = cart[slug] + ' ' + unit;

            html += '<div class="cart-item">' +
                '<span class="cart-item-name">' + (CATEGORY_EMOJI[product.cat] || '') + ' ' + product.nome + '</span>' +
                '<span class="cart-item-qty">' + qtyLabel + '</span>' +
                '<button class="cart-item-remove" data-slug="' + slug + '" aria-label="Remover">&times;</button>' +
            '</div>';
        });

        cartItems.innerHTML = html;
    }

    function updateProductHighlights() {
        document.querySelectorAll('.order-product').forEach(function (el) {
            var slug = el.getAttribute('data-slug');
            if (cart[slug]) {
                el.classList.add('selected');
            } else {
                el.classList.remove('selected');
            }
            // Update minus button
            var minus = el.querySelector('.qty-minus');
            var input = el.querySelector('.qty-input');
            if (minus && input) {
                if (parseFloat(input.value) > 0) {
                    minus.classList.add('active');
                } else {
                    minus.classList.remove('active');
                }
            }
        });
    }

    // Build WhatsApp message
    function buildMessage() {
        var name = document.getElementById('cart-name').value.trim();
        var note = document.getElementById('cart-note').value.trim();
        var keys = Object.keys(cart);

        // Tipo de encomenda
        var orderTypeEl = document.querySelector('input[name="order-type"]:checked');
        var orderType = orderTypeEl ? orderTypeEl.value : '24h';
        var typeLabel = orderType === '48h'
            ? 'Com Orçamento (48h) — pretendo receber orçamento antes da confirmação'
            : 'Rápida (24h) — aceito o valor indicado pelo talho';

        var msg = 'Olá, gostaria de fazer uma encomenda';
        if (name) msg += ' (nome: ' + name + ')';
        msg += '.\n\n';

        msg += 'Tipo: ' + typeLabel + '\n\n';
        msg += 'Produtos:\n';

        keys.forEach(function (slug) {
            var product = PRODUCTS.find(function (p) { return p.slug === slug; });
            if (!product) return;
            var unit = cartUnits[slug] || getUnit(slug);
            var emoji = CATEGORY_EMOJI[product.cat] || '';
            msg += emoji + ' ' + product.nome + ' — ' + cart[slug] + ' ' + unit + '\n';
        });

        if (note) {
            msg += '\nObservações: ' + note;
        }

        // Modo de pagamento
        var paymentEl = document.querySelector('input[name="payment-method"]:checked');
        var payment = paymentEl ? paymentEl.value : 'dinheiro';
        var paymentLabel = payment === 'mb' ? 'Multibanco (MB)' : 'Dinheiro';
        msg += '\n\nPagamento: ' + paymentLabel;

        // Disclaimer só para 48h
        if (orderType === '48h') {
            msg += '\n\nEstou ciente de que os preços podem sofrer alterações devido aos fornecedores.';
        }

        msg += '\n\nObrigado!';
        return msg;
    }

    // Init
    document.addEventListener('DOMContentLoaded', function () {
        renderGrid();
        renderCart();

        var grid = document.getElementById('order-grid');

        // Plus/Minus buttons
        grid.addEventListener('click', function (e) {
            var btn = e.target.closest('.qty-btn');
            if (!btn) return;

            var slug = btn.getAttribute('data-slug');
            var step = parseFloat(btn.getAttribute('data-step'));
            var input = grid.querySelector('.qty-input[data-slug="' + slug + '"]');
            var val = parseFloat(input.value) || 0;

            if (btn.classList.contains('qty-plus')) {
                val = Math.round((val + step) * 10) / 10;
            } else if (btn.classList.contains('qty-minus')) {
                val = Math.max(0, Math.round((val - step) * 10) / 10);
            }

            input.value = val;
            updateCart(slug, val);
        });

        // Unit selector (hamburgers: kg/un)
        grid.addEventListener('click', function (e) {
            var unitBtn = e.target.closest('.unit-btn');
            if (!unitBtn) return;
            var selector = unitBtn.closest('.unit-selector');
            var slug = selector.getAttribute('data-slug');
            var newUnit = unitBtn.getAttribute('data-unit');

            // Toggle active
            selector.querySelectorAll('.unit-btn').forEach(function (b) { b.classList.remove('active'); });
            unitBtn.classList.add('active');

            // Update step & unit label
            var product = grid.querySelector('.order-product[data-slug="' + slug + '"]');
            var input = product.querySelector('.qty-input');
            var unitLabel = product.querySelector('.qty-unit');
            var plusBtn = product.querySelector('.qty-plus');
            var minusBtn = product.querySelector('.qty-minus');
            var step = newUnit === 'kg' ? 0.5 : 1;

            input.setAttribute('step', step);
            plusBtn.setAttribute('data-step', step);
            minusBtn.setAttribute('data-step', step);
            unitLabel.textContent = newUnit;

            // Save chosen unit
            cartUnits[slug] = newUnit;

            // Reset qty if switching unit
            input.value = 0;
            updateCart(slug, 0);
        });

        // Manual input
        grid.addEventListener('change', function (e) {
            if (!e.target.classList.contains('qty-input')) return;
            var slug = e.target.getAttribute('data-slug');
            var val = Math.max(0, parseFloat(e.target.value) || 0);
            val = Math.round(val * 10) / 10;
            e.target.value = val;
            updateCart(slug, val);
        });

        // Remove from cart
        document.getElementById('cart-items').addEventListener('click', function (e) {
            var btn = e.target.closest('.cart-item-remove');
            if (!btn) return;
            var slug = btn.getAttribute('data-slug');
            var input = grid.querySelector('.qty-input[data-slug="' + slug + '"]');
            if (input) input.value = 0;
            updateCart(slug, 0);
        });

        // Filters
        document.querySelectorAll('.order-filter').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var filter = this.getAttribute('data-filter');
                document.querySelectorAll('.order-filter').forEach(function (b) { b.classList.remove('active'); });
                this.classList.add('active');

                document.querySelectorAll('.order-product, .order-grid-divider').forEach(function (el) {
                    if (filter === 'all' || el.getAttribute('data-category') === filter) {
                        el.classList.remove('hidden');
                    } else {
                        el.classList.add('hidden');
                    }
                });
            });
        });

        // Search
        document.getElementById('order-search').addEventListener('input', function () {
            var q = this.value.toLowerCase().trim();
            // Hide dividers during search
            document.querySelectorAll('.order-grid-divider').forEach(function (el) {
                el.classList.toggle('hidden', !!q);
            });
            document.querySelectorAll('.order-product').forEach(function (el) {
                var name = el.getAttribute('data-name');
                if (!q || name.indexOf(q) !== -1) {
                    el.classList.remove('hidden');
                } else {
                    el.classList.add('hidden');
                }
            });
            // Reset filter buttons
            if (q) {
                document.querySelectorAll('.order-filter').forEach(function (b) { b.classList.remove('active'); });
            }
        });

        // Cart toggle (desktop)
        document.getElementById('cart-header').addEventListener('click', function () {
            var cartEl = document.getElementById('order-cart');
            if (window.innerWidth > 768) {
                if (Object.keys(cart).length > 0) {
                    cartEl.classList.toggle('cart-open');
                }
            } else {
                closeDrawer();
            }
        });

        // Mobile FAB + drawer
        var fab = document.getElementById('cart-fab');
        var overlay = document.getElementById('cart-overlay');

        function openDrawer() {
            var cartEl = document.getElementById('order-cart');
            cartEl.classList.add('cart-drawer-open');
            overlay.classList.add('visible');
            document.body.style.overflow = 'hidden';
        }

        function closeDrawer() {
            var cartEl = document.getElementById('order-cart');
            cartEl.classList.remove('cart-drawer-open');
            overlay.classList.remove('visible');
            document.body.style.overflow = '';
        }

        fab.addEventListener('click', function () {
            openDrawer();
        });

        overlay.addEventListener('click', function () {
            closeDrawer();
        });

        document.getElementById('cart-close-btn').addEventListener('click', function (e) {
            e.stopPropagation();
            closeDrawer();
        });

        // Send order
        document.getElementById('btn-send-order').addEventListener('click', function () {
            if (Object.keys(cart).length === 0) return;
            var msg = buildMessage();
            var url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg);
            window.open(url, '_blank');
        });
    });
})();
