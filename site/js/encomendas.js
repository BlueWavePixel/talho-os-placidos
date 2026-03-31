/* ========================================
   ENCOMENDAS — OS PLÁCIDOS
   Wizard 2-Step + Sidebar Cart + WhatsApp
   ======================================== */

(function () {
    'use strict';

    var WHATSAPP_NUMBER = '351939372440';
    var MAX_KG = 50;
    var MAX_UN = 99;
    var MIN_DELIVERY_ORDER = 25;
    var FREE_DELIVERY_KM = 5;
    var DELIVERY_FEE_PER_KM = 0.50;
    var TALHO_LAT = 38.543906361346245;
    var TALHO_LNG = -9.027325093658428;
    var TALHO_NAME = 'Talho Os Pl\u00e1cidos';

    var PRODUCTS = [];
    var CAT_LABELS = {};
    var SUBCAT_LABELS = {};
    var CATEGORY_EMOJI = {};

    var currentStep = 1;
    var cart = {};
    var deliveryMap = null;
    var deliveryMarkerClient = null;
    var deliveryRouteLine = null;
    var deliveryDistance = null;
    var deliveryFee = 0;
    var deliveryAddress = '';
    var geocodeTimer = null;
    var cpCache = {};
    var lastNominatimTime = 0;
    var useGoogleMaps = typeof google !== 'undefined' && google.maps;
    var gDirectionsService = null;
    var gDirectionsRenderer = null;
    var gTalhoMarker = null;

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
        updateDeliveryAvailability();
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
        var pickupEl = document.querySelector('input[name="pickup-method"]:checked');
        var isDelivery = pickupEl && pickupEl.value === 'domicilio';

        if (isDelivery && deliveryFee > 0 && totals.hasEstimate) {
            var gt = totals.min + deliveryFee;
            var gtMax = totals.max + deliveryFee;
            if (Math.abs(gt - gtMax) < 0.01) {
                totalEl.textContent = gt.toFixed(2) + ' \u20ac';
            } else {
                totalEl.textContent = gt.toFixed(2) + ' \u2013 ' + gtMax.toFixed(2) + ' \u20ac';
            }
        } else {
            totalEl.textContent = formatTotal(totals);
        }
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
            updateDeliveryAvailability();
            renderFinalizeSummary();
        }

        var nav = document.getElementById('wizard-nav');
        if (nav) {
            var offset = nav.getBoundingClientRect().top + window.pageYOffset - 80;
            window.scrollTo({ top: offset, behavior: 'smooth' });
        }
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
        var pickupEl = document.querySelector('input[name="pickup-method"]:checked');
        var isDelivery = pickupEl && pickupEl.value === 'domicilio';

        html += '<div class="finalize-summary-item">' +
            '<span class="finalize-summary-name">Produtos</span>' +
            '<span class="finalize-summary-qty">' + formatTotal(totals) + '</span>' +
        '</div>';

        if (isDelivery) {
            if (deliveryFee > 0) {
                html += '<div class="finalize-summary-item">' +
                    '<span class="finalize-summary-name">Taxa de entrega (' + (deliveryDistance ? deliveryDistance.toFixed(1) + ' km' : '') + ')</span>' +
                    '<span class="finalize-summary-qty">' + deliveryFee.toFixed(2) + ' \u20ac</span>' +
                '</div>';
            } else if (deliveryDistance !== null) {
                html += '<div class="finalize-summary-item">' +
                    '<span class="finalize-summary-name">Entrega (' + deliveryDistance.toFixed(1) + ' km)</span>' +
                    '<span class="finalize-summary-qty" style="color:#2E7D32;">Gr\u00e1tis</span>' +
                '</div>';
            }
        }

        var grandTotal = totals.min + (isDelivery ? deliveryFee : 0);
        var grandTotalMax = totals.max + (isDelivery ? deliveryFee : 0);
        var grandTotalStr;
        if (Math.abs(grandTotal - grandTotalMax) < 0.01) {
            grandTotalStr = grandTotal.toFixed(2) + ' \u20ac';
        } else {
            grandTotalStr = grandTotal.toFixed(2) + ' \u2013 ' + grandTotalMax.toFixed(2) + ' \u20ac';
        }

        html += '<div class="finalize-summary-total">' +
            '<span class="finalize-summary-total-label">Total estimado</span>' +
            '<span class="finalize-summary-total-value">' + grandTotalStr + '</span>' +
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
        var pickupEl = document.querySelector('input[name="pickup-method"]:checked');
        var pickup = pickupEl ? pickupEl.value : 'loja';
        var isDelivery = pickup === 'domicilio';

        if (totals.hasEstimate) {
            msg += '\nValor dos produtos: ' + formatTotal(totals);
            if (isDelivery && deliveryFee > 0) {
                msg += '\nTaxa de entrega: ' + deliveryFee.toFixed(2) + ' \u20ac';
                var grandTotal = totals.min + deliveryFee;
                var grandTotalMax = totals.max + deliveryFee;
                if (Math.abs(grandTotal - grandTotalMax) < 0.01) {
                    msg += '\n*Total estimado: ' + grandTotal.toFixed(2) + ' \u20ac*';
                } else {
                    msg += '\n*Total estimado: ' + grandTotal.toFixed(2) + ' \u2013 ' + grandTotalMax.toFixed(2) + ' \u20ac*';
                }
            } else if (isDelivery) {
                msg += '\nEntrega gr\u00e1tis';
                msg += '\n*Total estimado: ' + formatTotal(totals) + '*';
            } else {
                msg += '\n*Total estimado: ' + formatTotal(totals) + '*';
            }
            msg += '\n(Valor a confirmar na recolha/entrega)';
        }

        var nifField = document.getElementById('cart-nif');
        var nifValue = nifField ? nifField.value.replace(/[\s\-]/g, '') : '';
        if (nifValue) msg += '\n\nNIF: ' + nifValue;

        var paymentEl = document.querySelector('input[name="payment-method"]:checked');
        var payment = paymentEl ? paymentEl.value : 'dinheiro';
        var paymentLabel = payment === 'mb' ? 'Multibanco (MB)' : 'Dinheiro';
        msg += '\nPagamento: ' + paymentLabel;

        if (isDelivery) {
            msg += '\nRecolha: Entrega ao domic\u00edlio';
            var cp = document.getElementById('cart-cp').value.trim();
            if (cp) msg += '\nC\u00f3digo Postal: ' + cp;
            if (deliveryAddress) msg += '\nLocalidade: ' + deliveryAddress;
            if (deliveryDistance !== null) {
                msg += '\nDist\u00e2ncia: ' + deliveryDistance.toFixed(1) + ' km';
            }
            msg += '\n(Entregas de ter\u00e7a a quinta-feira, 15h\u201318h)';
        } else {
            msg += '\nRecolha: Recolha em loja';
            msg += '\n(Mercado de Brejos de Azeitão, R. M\u00e1rio Viegas 1, 2925-656 S\u00e3o Louren\u00e7o)';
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

    /* ---- Delivery: enable/disable based on cart total ---- */
    function updateDeliveryAvailability() {
        var totals = calcTotals();
        var totalMin = totals.min;
        var domicilioOption = document.querySelector('.cart-pickup-option [value="domicilio"]');
        if (!domicilioOption) return;
        var label = domicilioOption.closest('.cart-pickup-option');
        var minNote = label.querySelector('.pickup-min-order');

        if (totalMin < MIN_DELIVERY_ORDER) {
            label.classList.add('pickup-disabled');
            domicilioOption.disabled = true;
            if (!minNote) {
                var note = document.createElement('small');
                note.className = 'pickup-min-order';
                note.textContent = 'Dispon\u00edvel a partir de ' + MIN_DELIVERY_ORDER.toFixed(2) + ' \u20ac';
                label.querySelector('.cart-pickup-label').appendChild(note);
            }
            /* Block click on the label entirely */
            label.addEventListener('click', blockDisabledPickup, true);
            /* If delivery was selected, switch to loja */
            if (domicilioOption.checked) {
                var lojaOption = document.querySelector('.cart-pickup-option [value="loja"]');
                if (lojaOption) { lojaOption.checked = true; lojaOption.dispatchEvent(new Event('change', {bubbles:true})); }
            }
        } else {
            label.classList.remove('pickup-disabled');
            domicilioOption.disabled = false;
            label.removeEventListener('click', blockDisabledPickup, true);
            if (minNote) minNote.remove();
        }
    }

    function blockDisabledPickup(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    /* ---- Delivery: map + geocoding + distance ---- */
    function initDeliveryMap() {
        /* Re-check Google Maps availability (async script may load late) */
        if (!useGoogleMaps && typeof google !== 'undefined' && google.maps) useGoogleMaps = true;

        if (deliveryMap) {
            if (useGoogleMaps) {
                google.maps.event.trigger(deliveryMap, 'resize');
            } else {
                setTimeout(function () { deliveryMap.invalidateSize(); }, 300);
            }
            return;
        }

        var mapEl = document.getElementById('delivery-map');
        if (!mapEl) return;

        if (useGoogleMaps) {
            /* ---- Google Maps ---- */
            deliveryMap = new google.maps.Map(mapEl, {
                center: { lat: TALHO_LAT, lng: TALHO_LNG },
                zoom: 13,
                mapTypeControl: false,
                streetViewControl: false,
                fullscreenControl: false,
                styles: [
                    { featureType: 'poi', stylers: [{ visibility: 'off' }] },
                    { featureType: 'transit', stylers: [{ visibility: 'off' }] }
                ]
            });

            gTalhoMarker = new google.maps.Marker({
                position: { lat: TALHO_LAT, lng: TALHO_LNG },
                map: deliveryMap,
                title: TALHO_NAME,
                label: { text: TALHO_NAME, color: '#fff', fontSize: '12px', fontWeight: '700' },
                icon: {
                    path: google.maps.SymbolPath.CIRCLE,
                    scale: 10,
                    fillColor: '#CC0000',
                    fillOpacity: 1,
                    strokeColor: '#fff',
                    strokeWeight: 2
                }
            });

            gDirectionsService = new google.maps.DirectionsService();
            gDirectionsRenderer = new google.maps.DirectionsRenderer({
                map: deliveryMap,
                suppressMarkers: true,
                polylineOptions: { strokeColor: '#CC0000', strokeWeight: 4, strokeOpacity: 0.7 }
            });
        } else {
            /* ---- Leaflet fallback ---- */
            deliveryMap = L.map(mapEl).setView([TALHO_LAT, TALHO_LNG], 13);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; OpenStreetMap',
                maxZoom: 18
            }).addTo(deliveryMap);

            var talhoIcon = L.divIcon({
                className: 'talho-marker',
                html: '<div style="background:#CC0000;color:#fff;padding:4px 10px;border-radius:20px;font-size:12px;font-weight:700;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,0.3);">' + esc(TALHO_NAME) + '</div>',
                iconSize: null,
                iconAnchor: [60, 15]
            });
            L.marker([TALHO_LAT, TALHO_LNG], { icon: talhoIcon }).addTo(deliveryMap);
        }
    }

    function lookupPostalCode(cp) {
        var resultEl = document.getElementById('delivery-result');
        var mapWrap = document.getElementById('delivery-map-wrap');
        var localityEl = document.getElementById('cp-locality');

        /* Check cache first */
        if (cpCache[cp]) {
            var cached = cpCache[cp];
            localityEl.textContent = cached.locality;
            deliveryAddress = cp + ' ' + cached.locality;
            mapWrap.style.display = 'block';
            initDeliveryMap();
            showClientOnMap(cached.lat, cached.lng);
            calcRouteDistance(cached.lat, cached.lng);
            return;
        }

        resultEl.className = 'delivery-result';
        resultEl.innerHTML = '<span class="delivery-searching">A verificar c\u00f3digo postal...</span>';
        mapWrap.style.display = 'block';
        localityEl.textContent = '';
        initDeliveryMap();

        /* Call server-side proxy (handles GeoAPI + Nominatim + cache) */
        var url = 'api.php?action=geocode&cp=' + encodeURIComponent(cp);
        var xhr = new XMLHttpRequest();
        xhr.timeout = 15000;
        xhr.open('GET', url);
        xhr.onload = function () {
            if (xhr.status === 404) {
                showDeliveryError('C\u00f3digo postal n\u00e3o encontrado. Verifique e tente novamente.');
                return;
            }
            if (xhr.status !== 200) {
                showDeliveryError('Erro ao verificar c\u00f3digo postal. Tente novamente.');
                return;
            }
            try {
                var data = JSON.parse(xhr.responseText);
                if (data.error) {
                    showDeliveryError(data.error);
                    return;
                }
                var lat = parseFloat(data.lat);
                var lng = parseFloat(data.lng);
                var locality = data.locality || '';

                cpCache[cp] = { lat: lat, lng: lng, locality: locality };
                localityEl.textContent = locality;
                deliveryAddress = locality;
                showClientOnMap(lat, lng);
                calcRouteDistance(lat, lng);
            } catch (e) {
                showDeliveryError('Erro ao processar resposta.');
            }
        };
        xhr.onerror = function () { showDeliveryError('Erro de liga\u00e7\u00e3o. Verifique a sua internet.'); };
        xhr.ontimeout = function () { showDeliveryError('O servidor demorou a responder. Tente novamente.'); };
        xhr.send();
    }

    function showClientOnMap(lat, lng) {
        if (!deliveryMap) return;

        if (useGoogleMaps) {
            /* Google Maps */
            if (deliveryMarkerClient) deliveryMarkerClient.setMap(null);
            if (gDirectionsRenderer) gDirectionsRenderer.setDirections({ routes: [] });

            deliveryMarkerClient = new google.maps.Marker({
                position: { lat: lat, lng: lng },
                map: deliveryMap,
                title: 'Entrega',
                icon: {
                    path: google.maps.SymbolPath.CIRCLE,
                    scale: 10,
                    fillColor: '#2E7D32',
                    fillOpacity: 1,
                    strokeColor: '#fff',
                    strokeWeight: 2
                }
            });

            setTimeout(function () {
                var bounds = new google.maps.LatLngBounds();
                bounds.extend({ lat: TALHO_LAT, lng: TALHO_LNG });
                bounds.extend({ lat: lat, lng: lng });
                deliveryMap.fitBounds(bounds, { top: 50, right: 50, bottom: 50, left: 50 });
            }, 200);
        } else {
            /* Leaflet */
            if (deliveryMarkerClient) deliveryMap.removeLayer(deliveryMarkerClient);
            if (deliveryRouteLine) deliveryMap.removeLayer(deliveryRouteLine);

            var clientIcon = L.divIcon({
                className: 'client-marker',
                html: '<div style="background:#2E7D32;color:#fff;padding:4px 10px;border-radius:20px;font-size:12px;font-weight:700;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,0.3);">Entrega</div>',
                iconSize: null,
                iconAnchor: [30, 15]
            });
            deliveryMarkerClient = L.marker([lat, lng], { icon: clientIcon }).addTo(deliveryMap);

            setTimeout(function () {
                deliveryMap.invalidateSize();
                var bounds = L.latLngBounds([[TALHO_LAT, TALHO_LNG], [lat, lng]]);
                deliveryMap.fitBounds(bounds, { padding: [50, 50] });
            }, 400);
        }
    }

    function calcRouteDistance(lat, lng) {
        if (useGoogleMaps && gDirectionsService) {
            /* Google Directions API */
            gDirectionsService.route({
                origin: { lat: TALHO_LAT, lng: TALHO_LNG },
                destination: { lat: lat, lng: lng },
                travelMode: google.maps.TravelMode.DRIVING
            }, function (result, status) {
                if (status === google.maps.DirectionsStatus.OK && result.routes.length > 0) {
                    var leg = result.routes[0].legs[0];
                    var distKm = Math.round(leg.distance.value / 100) / 10;

                    gDirectionsRenderer.setDirections(result);
                    showDeliveryResult(distKm);
                } else {
                    showDeliveryFallback(lat, lng);
                }
            });
        } else {
            /* OSRM fallback */
            var url = 'https://router.project-osrm.org/route/v1/driving/' +
                TALHO_LNG + ',' + TALHO_LAT + ';' + lng + ',' + lat +
                '?overview=full&geometries=geojson';

            var xhr = new XMLHttpRequest();
            xhr.open('GET', url);
            xhr.onload = function () {
                if (xhr.status !== 200) { showDeliveryFallback(lat, lng); return; }
                try {
                    var data = JSON.parse(xhr.responseText);
                    if (!data.routes || data.routes.length === 0) { showDeliveryFallback(lat, lng); return; }

                    var route = data.routes[0];
                    var distKm = Math.round(route.distance / 100) / 10;

                    if (deliveryRouteLine) deliveryMap.removeLayer(deliveryRouteLine);
                    deliveryRouteLine = L.geoJSON(route.geometry, {
                        style: { color: '#CC0000', weight: 4, opacity: 0.7 }
                    }).addTo(deliveryMap);

                    var bounds = deliveryRouteLine.getBounds();
                    deliveryMap.fitBounds(bounds, { padding: [40, 40] });

                    showDeliveryResult(distKm);
                } catch (e) { showDeliveryFallback(lat, lng); }
            };
            xhr.onerror = function () { showDeliveryFallback(lat, lng); };
            xhr.send();
        }
    }

    function showDeliveryFallback(lat, lng) {
        /* Haversine straight-line × 1.3 as road estimate */
        var R = 6371;
        var dLat = (lat - TALHO_LAT) * Math.PI / 180;
        var dLng = (lng - TALHO_LNG) * Math.PI / 180;
        var a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(TALHO_LAT * Math.PI / 180) * Math.cos(lat * Math.PI / 180) *
                Math.sin(dLng/2) * Math.sin(dLng/2);
        var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        var distKm = Math.round((R * c * 1.3) * 10) / 10;
        showDeliveryResult(distKm);
    }

    function showDeliveryResult(distKm) {
        var resultEl = document.getElementById('delivery-result');
        deliveryDistance = distKm;

        if (distKm <= FREE_DELIVERY_KM) {
            deliveryFee = 0;
            resultEl.className = 'delivery-result result-free';
            resultEl.innerHTML = '<span class="result-distance">' + distKm.toFixed(1) + ' km</span> \u2014 ' +
                '<span class="result-fee-value">Entrega gr\u00e1tis</span>';
        } else {
            deliveryFee = Math.round((distKm - FREE_DELIVERY_KM) * DELIVERY_FEE_PER_KM * 100) / 100;
            resultEl.className = 'delivery-result result-fee';
            resultEl.innerHTML = '<span class="result-distance">' + distKm.toFixed(1) + ' km</span> \u2014 ' +
                'Taxa de entrega: <span class="result-fee-value">' + deliveryFee.toFixed(2) + ' \u20ac</span>' +
                '<br><small>(0,50 \u20ac/km acima de ' + FREE_DELIVERY_KM + ' km)</small>';
        }
        updateBottomBar();
    }

    function showDeliveryError(msg) {
        var resultEl = document.getElementById('delivery-result');
        deliveryDistance = null;
        deliveryFee = 0;
        resultEl.className = 'delivery-result result-error';
        resultEl.textContent = msg;
    }

    function resetDeliveryState() {
        deliveryDistance = null;
        deliveryFee = 0;
        deliveryAddress = '';
        var resultEl = document.getElementById('delivery-result');
        if (resultEl) { resultEl.className = 'delivery-result'; resultEl.innerHTML = ''; }
        var mapWrap = document.getElementById('delivery-map-wrap');
        if (mapWrap) mapWrap.style.display = 'none';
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

            /* Delivery info + address + map toggle */
            var deliveryInfo = document.getElementById('cart-delivery-info');
            var addressWrap = document.getElementById('delivery-address-wrap');
            document.querySelectorAll('input[name="pickup-method"]').forEach(function (radio) {
                radio.addEventListener('change', function () {
                    var isDomicilio = this.value === 'domicilio';
                    if (deliveryInfo) deliveryInfo.style.display = isDomicilio ? 'flex' : 'none';
                    if (addressWrap) addressWrap.style.display = isDomicilio ? 'block' : 'none';
                    if (!isDomicilio) { resetDeliveryState(); updateBottomBar(); }
                    /* Resize map if visible */
                    if (isDomicilio && deliveryMap) {
                        setTimeout(function () { deliveryMap.invalidateSize(); }, 200);
                    }
                    /* NIF: obrigatório para domicílio, facultativo para loja */
                    updateNifRequirement(isDomicilio);
                });
            });

            /* Postal code input: auto-format + lookup */
            var cpInput = document.getElementById('cart-cp');
            if (cpInput) {
                cpInput.addEventListener('input', function () {
                    this.style.borderColor = '';
                    /* Auto-format: insert dash after 4 digits */
                    var raw = this.value.replace(/[^\d]/g, '');
                    if (raw.length > 4) raw = raw.substring(0, 4) + '-' + raw.substring(4, 7);
                    else if (raw.length > 7) raw = raw.substring(0, 7);
                    this.value = raw;

                    clearTimeout(geocodeTimer);
                    var cpRegex = /^\d{4}-\d{3}$/;
                    if (!cpRegex.test(raw)) {
                        resetDeliveryState();
                        document.getElementById('cp-locality').textContent = '';
                        return;
                    }
                    geocodeTimer = setTimeout(function () {
                        lookupPostalCode(raw);
                    }, 300);
                });
            }

            /* NIF field logic */
            function updateNifRequirement(isDomicilio) {
                var nifHint = document.getElementById('nif-hint');
                var nifStar = document.querySelector('.nif-required-star');
                var nifInput = document.getElementById('cart-nif');
                if (isDomicilio) {
                    if (nifStar) nifStar.style.display = 'inline';
                    if (nifHint) nifHint.textContent = 'Obrigatório para entregas ao domicílio (necessário para faturação).';
                    if (nifInput) nifInput.setAttribute('required', 'required');
                } else {
                    if (nifStar) nifStar.style.display = 'none';
                    if (nifHint) nifHint.textContent = 'Facultativo para recolha em loja. Pode solicitar a fatura com NIF no momento do pagamento.';
                    if (nifInput) nifInput.removeAttribute('required');
                }
            }

            function validateNIF(nif) {
                nif = nif.replace(/[\s\-]/g, '');
                if (!/^\d{9}$/.test(nif)) return false;
                /* Portuguese NIF validation (modulus 11) */
                var firstDigit = parseInt(nif[0]);
                if ([1,2,3,5,6,7,8,9].indexOf(firstDigit) === -1) return false;
                var sum = 0;
                for (var i = 0; i < 8; i++) { sum += parseInt(nif[i]) * (9 - i); }
                var remainder = sum % 11;
                var checkDigit = remainder < 2 ? 0 : 11 - remainder;
                return parseInt(nif[8]) === checkDigit;
            }

            /* NIF auto-format */
            var nifInput = document.getElementById('cart-nif');
            if (nifInput) {
                nifInput.addEventListener('input', function () {
                    this.style.borderColor = '';
                    var raw = this.value.replace(/[^\d]/g, '');
                    if (raw.length > 9) raw = raw.substring(0, 9);
                    if (raw.length > 6) raw = raw.substring(0, 3) + ' ' + raw.substring(3, 6) + ' ' + raw.substring(6);
                    else if (raw.length > 3) raw = raw.substring(0, 3) + ' ' + raw.substring(3);
                    this.value = raw;
                });
            }

            /* Initial delivery availability check */
            updateDeliveryAvailability();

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

                /* Validate postal code if delivery selected */
                var pickupEl = document.querySelector('input[name="pickup-method"]:checked');
                if (pickupEl && pickupEl.value === 'domicilio') {
                    var cp = document.getElementById('cart-cp').value.trim();
                    if (!cp || !/^\d{4}-\d{3}$/.test(cp)) {
                        document.getElementById('cart-cp').focus();
                        document.getElementById('cart-cp').style.borderColor = '#CC0000';
                        return;
                    }
                    if (deliveryDistance === null) {
                        document.getElementById('cart-cp').focus();
                        showDeliveryError('Aguarde o c\u00e1lculo da dist\u00e2ncia ou verifique o c\u00f3digo postal.');
                        return;
                    }
                }

                /* Validate NIF if delivery */
                var nifVal = (document.getElementById('cart-nif') || {}).value || '';
                var nifClean = nifVal.replace(/[\s\-]/g, '');
                if (pickupEl && pickupEl.value === 'domicilio') {
                    if (!nifClean) {
                        document.getElementById('cart-nif').focus();
                        document.getElementById('cart-nif').style.borderColor = '#CC0000';
                        return;
                    }
                    if (!validateNIF(nifClean)) {
                        document.getElementById('cart-nif').focus();
                        document.getElementById('cart-nif').style.borderColor = '#CC0000';
                        alert('NIF inv\u00e1lido. Verifique o n\u00famero introduzido.');
                        return;
                    }
                } else if (nifClean && !validateNIF(nifClean)) {
                    /* Optional for loja, but validate if provided */
                    document.getElementById('cart-nif').focus();
                    document.getElementById('cart-nif').style.borderColor = '#CC0000';
                    alert('NIF inv\u00e1lido. Verifique o n\u00famero ou deixe em branco.');
                    return;
                }

                /* ---- Save order to server before WhatsApp ---- */
                var storageConsent = document.getElementById('cart-consent-storage');
                var marketingConsent = document.getElementById('cart-consent-marketing');

                if (storageConsent && storageConsent.checked) {
                    var phoneAlt = document.getElementById('cart-phone-alt').value.trim();
                    var pickup = pickupEl ? pickupEl.value : 'loja';
                    var paymentEl = document.querySelector('input[name="payment-method"]:checked');
                    var payment = paymentEl ? paymentEl.value : 'dinheiro';
                    var totals = calcTotals();

                    var orderProducts = [];
                    for (var slug in cart) {
                        var c = cart[slug];
                        if (!cartHasItems(slug)) continue;
                        var product = PRODUCTS.find(function (p) { return p.slug === slug; });
                        if (!product) continue;
                        orderProducts.push({
                            slug: product.slug,
                            nome: product.nome,
                            kg: c.kg || 0,
                            un: c.un || 0,
                            obs: c.obs || ''
                        });
                    }

                    var orderData = {
                        nome: name,
                        telefone: phone,
                        telefone_alt: phoneAlt,
                        produtos: orderProducts,
                        total_min: totals.min,
                        total_max: totals.max,
                        metodo_recolha: pickup,
                        cp: pickup === 'domicilio' ? (document.getElementById('cart-cp').value.trim()) : '',
                        localidade: pickup === 'domicilio' ? deliveryAddress : '',
                        pagamento: payment,
                        taxa_entrega: deliveryFee,
                        distancia_km: deliveryDistance,
                        nif: nifClean || '',
                        consente_armazenamento: true,
                        consente_marketing: marketingConsent ? marketingConsent.checked : false,
                        pin: (document.getElementById('cart-pin') || {}).value || ''
                    };

                    /* Fire and forget — don't block WhatsApp */
                    try {
                        var xhr = new XMLHttpRequest();
                        xhr.open('POST', 'api.php?action=registar-encomenda');
                        xhr.setRequestHeader('Content-Type', 'application/json');
                        xhr.send(JSON.stringify(orderData));
                    } catch (e) { /* silently fail — WhatsApp is the primary channel */ }
                }

                var msg = buildMessage();
                window.open('https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg), '_blank');
            });

            /* Clear validation styling on input */
            ['cart-name', 'cart-phone', 'cart-cp'].forEach(function (id) {
                var el = document.getElementById(id);
                if (el) {
                    el.addEventListener('input', function () { this.style.borderColor = ''; });
                }
            });

        }); // end loadProdutos
    });
})();
