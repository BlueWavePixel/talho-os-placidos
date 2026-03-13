/* ========================================
   ENCOMENDAS — OS PLÁCIDOS
   Catálogo + Carrinho + WhatsApp
   ======================================== */

(function () {
    'use strict';

    var WHATSAPP_NUMBER = '351939372440';
    var PH = 'produtos/placeholder.jpg';

    var CATEGORY_EMOJI = {
        novilho: String.fromCodePoint(0x1F969),
        porco: String.fromCodePoint(0x1F969),
        aves: String.fromCodePoint(0x1F414),
        cabrito: String.fromCodePoint(0x1F410),
        borrego: String.fromCodePoint(0x1F411),
        coelho: String.fromCodePoint(0x1F407),
        enchidos: String.fromCodePoint(0x1F32D)
    };

    var SUBCAT_LABELS = {
        'frango': String.fromCodePoint(0x1F414) + ' Frango',
        'frango-preparados': String.fromCodePoint(0x1F414) + ' Frango \u2014 Preparados',
        'peru': String.fromCodePoint(0x1F983) + ' Peru',
        'peru-preparados': String.fromCodePoint(0x1F983) + ' Peru \u2014 Preparados',
        'novilho-preparados': String.fromCodePoint(0x1F969) + ' Novilho \u2014 Preparados',
        'porco-preparados': String.fromCodePoint(0x1F969) + ' Porco \u2014 Preparados'
    };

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

    var PRICES = {};

    function loadPrices(callback) {
        var xhr = new XMLHttpRequest();
        xhr.open('GET', 'catalogo.json?t=' + Date.now(), true);
        xhr.onload = function () {
            if (xhr.status === 200) {
                try { PRICES = JSON.parse(xhr.responseText); } catch (e) { PRICES = {}; }
            }
            callback();
        };
        xhr.onerror = function () { callback(); };
        xhr.send();
    }

    /* ---- Categorias sazonais (Páscoa + Natal) ---- */
    var SEASONAL_CATS = { cabrito: true, borrego: true };

    function isSeasonalActive() {
        var now = new Date();
        var y = now.getFullYear();
        var m = now.getMonth(); // 0-based
        var d = now.getDate();

        /* Natal: 1 Dez – 6 Jan */
        if (m === 11 || (m === 0 && d <= 6)) return true;

        /* Páscoa: calcular e abrir 3 semanas antes até 1 semana depois */
        var easter = getEaster(y);
        var start = new Date(easter);
        start.setDate(start.getDate() - 45);
        var end = new Date(easter);
        end.setDate(end.getDate() + 7);
        if (now >= start && now <= end) return true;

        return false;
    }

    function getEaster(y) {
        /* Algoritmo anónimo para calcular Páscoa */
        var a = y % 19, b = Math.floor(y / 100), c = y % 100;
        var d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
        var g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
        var i = Math.floor(c / 4), k = c % 4;
        var l = (32 + 2 * e + 2 * i - h - k) % 7;
        var m = Math.floor((a + 11 * h + 22 * l) / 451);
        var month = Math.floor((h + l - 7 * m + 114) / 31) - 1;
        var day = ((h + l - 7 * m + 114) % 31) + 1;
        return new Date(y, month, day);
    }

    /* ---- PRODUTOS ---- */
    /* SYNC: This product list is duplicated in admin.html and encomendas.js — update both when changing products */
    var PRODUCTS = [
        /* ══════ NOVILHO ══════ */
        { slug: 'bife-de-novilho', nome: 'Bife de Novilho', cat: 'novilho', img: 'produtos/novilho/bife-de-novilho.jpg' },
        { slug: 'vazia-de-novilho', nome: 'Vazia de Novilho', cat: 'novilho', img: 'produtos/novilho/vazia-de-novilho.jpg' },
        { slug: 'picanha', nome: 'Picanha', cat: 'novilho', img: 'produtos/novilho/picanha.jpg' },
        { slug: 'costoleta-de-novilho', nome: 'Costoleta de Novilho', cat: 'novilho', img: 'produtos/novilho/costela-de-novilho.jpg' },
        { slug: 'entremeada-de-novilho', nome: 'Entremeada de Novilho', cat: 'novilho', img: 'produtos/novilho/entremeada-de-novilho.jpg' },
        { slug: 'guisar-de-novilho', nome: 'Guisar de Novilho', cat: 'novilho', img: 'produtos/novilho/guisar-de-novilho.jpg' },
        { slug: 'carne-de-cozer-novilho', nome: 'Carne de Cozer', cat: 'novilho', img: 'produtos/novilho/carne-de-cozer-novilho.jpg' },
        { slug: 'ganco-de-novilho', nome: 'Ganço de Novilho', cat: 'novilho', img: 'produtos/novilho/ganco-de-novilho.jpg' },
        { slug: 'rabo-de-boi', nome: 'Rabo de Boi', cat: 'novilho', img: PH },
        { slug: 'mao-de-vaca', nome: 'Mão de Vaca', cat: 'novilho', img: PH },
        { slug: 'dobrada', nome: 'Dobrada', cat: 'novilho', img: PH },
        { slug: 'carne-picada-novilho', nome: 'Carne Picada de Novilho', cat: 'novilho', img: PH },
        /* Novilho — Preparados */
        { slug: 'hamburguer-de-novilho', nome: 'Hambúrguer de Novilho', cat: 'novilho', subcat: 'novilho-preparados', img: PH },
        { slug: 'popietes-de-novilho', nome: 'Popietes de Novilho', cat: 'novilho', subcat: 'novilho-preparados', img: PH },
        { slug: 'lombo-de-novilho', nome: 'Lombo de Novilho', cat: 'novilho', img: PH },
        { slug: 'escalopes-de-novilho', nome: 'Escalopes de Novilho', cat: 'novilho', img: PH },
        { slug: 'strogonoff-de-novilho', nome: 'Strogonoff de Novilho', cat: 'novilho', img: PH },

        /* ══════ PORCO ══════ */
        { slug: 'bife-de-porco', nome: 'Bife de Porco', cat: 'porco', img: 'produtos/porco/bife-de-porco.jpg' },
        { slug: 'lombo-de-porco', nome: 'Lombo de Porco', cat: 'porco', img: 'produtos/porco/lombo-de-porco.jpg' },
        { slug: 'lombinho-de-porco', nome: 'Lombinho de Porco', cat: 'porco', img: 'produtos/porco/lombinho-de-porco.jpg' },
        { slug: 'entremeada-de-porco', nome: 'Entremeada de Porco', cat: 'porco', img: 'produtos/porco/entremeada-de-porco.jpg' },
        { slug: 'entrecosto-de-porco', nome: 'Entrecosto de Porco', cat: 'porco', img: 'produtos/porco/entrecosto-de-porco.jpg' },
        { slug: 'tiras-de-entrecosto', nome: 'Tiras de Entrecosto', cat: 'porco', img: PH },
        { slug: 'entrecosto-a-italiana', nome: 'Entrecosto à Italiana', cat: 'porco', img: PH },
        { slug: 'costoleta-do-lombo', nome: 'Costoleta do Lombo', cat: 'porco', img: PH },
        { slug: 'costoleta-do-pe', nome: 'Costoleta do Pé', cat: 'porco', img: 'produtos/porco/costela-do-pe-porco.jpg' },
        { slug: 'costoleta-do-fundo', nome: 'Costoleta do Fundo', cat: 'porco', img: 'produtos/porco/costela-do-fundo-porco.jpg' },
        { slug: 'pa-de-porco-com-osso', nome: 'Pá c/ Osso', cat: 'porco', img: 'produtos/porco/pa-de-porco-com-osso.jpg' },
        { slug: 'perna-de-porco-estufar', nome: 'Perna Estufar', cat: 'porco', img: 'produtos/porco/perna-de-porco-estufar.jpg' },
        { slug: 'chispe-da-mao', nome: 'Chispe da Mão', cat: 'porco', img: 'produtos/porco/chispe-da-mao.jpg' },
        { slug: 'guisar-de-porco', nome: 'Guisar de Porco', cat: 'porco', img: 'produtos/porco/guisar-de-porco.jpg' },
        { slug: 'salsicha-fresca', nome: 'Salsicha Fresca', cat: 'porco', img: 'produtos/porco/salsicha-fresca.jpg' },
        { slug: 'carne-picada-porco', nome: 'Carne Picada de Porco', cat: 'porco', img: PH },
        { slug: 'orelha-de-porco', nome: 'Orelha de Porco', cat: 'porco', img: PH },
        { slug: 'bochechas-de-porco', nome: 'Bochechas de Porco', cat: 'porco', img: PH },
        { slug: 'queixadas-de-porco', nome: 'Queixadas de Porco', cat: 'porco', img: PH },
        { slug: 'rabo-de-porco', nome: 'Rabo de Porco', cat: 'porco', img: PH },
        { slug: 'figado-de-porco', nome: 'Fígado de Porco', cat: 'porco', img: PH },
        { slug: 'cabeca-de-porco', nome: 'Cabeça de Porco', cat: 'porco', img: PH },
        /* Porco — Preparados */
        { slug: 'popietes-de-porco', nome: 'Popietes de Porco', cat: 'porco', subcat: 'porco-preparados', img: 'produtos/porco/popietes.jpg' },
        { slug: 'hamburguer-de-porco', nome: 'Hambúrguer de Porco', cat: 'porco', subcat: 'porco-preparados', img: PH },
        { slug: 'hamburguer-misto', nome: 'Hambúrguer Misto', cat: 'porco', subcat: 'porco-preparados', img: PH },
        { slug: 'espetadas-de-porco-com-bacon', nome: 'Espetadas c/ Bacon', cat: 'porco', subcat: 'porco-preparados', img: 'produtos/porco/espetadas-de-porco-com-bacon.jpg' },
        { slug: 'almondegas', nome: 'Almôndegas', cat: 'porco', subcat: 'porco-preparados', img: 'produtos/porco/almondegas.jpg' },
        { slug: 'salame-de-carne-com-queijo-e-bacon', nome: 'Salame c/ Queijo e Bacon', cat: 'porco', subcat: 'porco-preparados', img: 'produtos/porco/salame-de-carne-com-queijo-e-bacon.jpg' },
        { slug: 'lombo-recheado', nome: 'Lombo Recheado c/ Farinheira/Chouriço/Queijo e Bacon', cat: 'porco', subcat: 'porco-preparados', img: PH },
        { slug: 'strogonoff-de-porco', nome: 'Strogonoff de Porco', cat: 'porco', img: PH },

        /* ══════ AVES — FRANGO ══════ */
        { slug: 'frango-do-campo', nome: 'Frango do Campo', cat: 'aves', subcat: 'frango', img: 'produtos/aves/frango-do-campo.jpg' },
        { slug: 'frango', nome: 'Frango', cat: 'aves', subcat: 'frango', img: 'produtos/aves/frango.jpg' },
        { slug: 'galinha-grande', nome: 'Galinha Grande', cat: 'aves', subcat: 'frango', img: 'produtos/aves/galinha-grande.jpg' },
        { slug: 'peito-de-frango', nome: 'Peito de Frango', cat: 'aves', subcat: 'frango', img: 'produtos/aves/peito-de-frango.jpg' },
        { slug: 'pernas-de-frango', nome: 'Pernas de Frango', cat: 'aves', subcat: 'frango', img: 'produtos/aves/pernas-de-frango.jpg' },
        { slug: 'miudos-de-frango', nome: 'Miúdos de Frango', cat: 'aves', subcat: 'frango', img: 'produtos/aves/miudos-de-frango.jpg' },
        { slug: 'carne-picada-frango', nome: 'Carne Picada de Frango', cat: 'aves', subcat: 'frango', img: PH },
        /* Frango — Preparados */
        { slug: 'popietes-de-frango', nome: 'Popietes de Frango', cat: 'aves', subcat: 'frango-preparados', img: PH },
        { slug: 'hamburguer-de-frango', nome: 'Hambúrguer de Frango', cat: 'aves', subcat: 'frango-preparados', img: PH },
        { slug: 'pernas-de-frango-recheadas-com-farinheira', nome: 'Pernas Recheadas c/ Farinheira', cat: 'aves', subcat: 'frango-preparados', img: 'produtos/aves/pernas-de-frango-recheadas-com-farinheira.jpg' },
        { slug: 'panados-de-frango', nome: 'Panados de Frango', cat: 'aves', subcat: 'frango-preparados', img: PH },
        { slug: 'folhados-de-frango', nome: 'Folhados de Frango', cat: 'aves', subcat: 'frango-preparados', img: PH },
        { slug: 'strogonoff-de-frango', nome: 'Strogonoff de Frango', cat: 'aves', subcat: 'frango', img: PH },

        /* ══════ AVES — PERU ══════ */
        { slug: 'perna-de-peru', nome: 'Perna de Perú', cat: 'aves', subcat: 'peru', img: 'produtos/peru/perna-de-peru.jpg' },
        { slug: 'asas-de-peru', nome: 'Asas de Perú', cat: 'aves', subcat: 'peru', img: 'produtos/peru/asas-de-peru.jpg' },
        { slug: 'bife-de-peru', nome: 'Bife de Perú', cat: 'aves', subcat: 'peru', img: 'produtos/peru/bife-de-peru-1.jpg' },
        { slug: 'carne-picada-peru', nome: 'Carne Picada de Peru', cat: 'aves', subcat: 'peru', img: PH },
        /* Peru — Preparados */
        { slug: 'popietes-de-peru', nome: 'Popietes de Peru', cat: 'aves', subcat: 'peru-preparados', img: PH },
        { slug: 'hamburguer-de-peru', nome: 'Hambúrguer de Peru', cat: 'aves', subcat: 'peru-preparados', img: PH },
        { slug: 'espetadas-de-peru', nome: 'Espetadas de Perú', cat: 'aves', subcat: 'peru-preparados', img: 'produtos/peru/espetadas-de-peru-1.jpg' },
        { slug: 'strogonoff-de-peru', nome: 'Strogonoff de Peru', cat: 'aves', subcat: 'peru', img: PH },

        /* ══════ CABRITO (Páscoa / Natal) ══════ */
        { slug: 'cabrito-inteiro', nome: 'Cabrito Inteiro', cat: 'cabrito', img: PH },
        { slug: 'metades-de-cabrito', nome: 'Metades de Cabrito', cat: 'cabrito', img: PH },

        /* ══════ BORREGO (Páscoa / Natal) ══════ */
        { slug: 'borrego-inteiro', nome: 'Borrego Inteiro', cat: 'borrego', img: PH },
        { slug: 'metades-de-borrego', nome: 'Metades de Borrego', cat: 'borrego', img: PH },
        { slug: 'quartos-de-borrego', nome: 'Quartos de Borrego', cat: 'borrego', img: PH },

        /* ══════ COELHO ══════ */
        { slug: 'coelho-pequeno', nome: 'Coelho Pequeno', cat: 'coelho', img: 'produtos/coelho/coelho-pequeno.jpg' },

        /* ══════ ENCHIDOS ══════ */
        { slug: 'chourico-alentejano', nome: 'Chouriço Alentejano', cat: 'enchidos', img: 'produtos/enchidos/chourico-alentejano.jpg' },
        { slug: 'chourico-alentejano-especial', nome: 'Chouriço Alentejano Especial', cat: 'enchidos', img: 'produtos/enchidos/chourico-alentejano-especial.jpg' },
        { slug: 'chourico-corrente', nome: 'Chouriço Corrente', cat: 'enchidos', img: 'produtos/enchidos/chourico-corrente.jpg' },
        { slug: 'farinheira', nome: 'Farinheira', cat: 'enchidos', img: 'produtos/enchidos/farinheira.jpg' },
        { slug: 'morcela-alentejana', nome: 'Morcela Alentejana', cat: 'enchidos', img: 'produtos/enchidos/morcela-alentejana.jpg' },
        { slug: 'morcela-de-assar', nome: 'Morcela de Assar', cat: 'enchidos', img: 'produtos/enchidos/morcela-de-assar.jpg' },
        { slug: 'alheira-de-mirandela', nome: 'Alheira de Mirandela', cat: 'enchidos', img: 'produtos/enchidos/alheira-de-mirandela.jpg' },
        { slug: 'bacon', nome: 'Bacon', cat: 'enchidos', img: 'produtos/enchidos/bacon.jpg' },
        { slug: 'chourico-de-sangue', nome: 'Chouriço de Sangue', cat: 'enchidos', img: PH }
    ];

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
    function renderGrid(seasonal) {
        var grid = document.getElementById('order-grid');
        var html = '';
        var lastSubcat = '';

        PRODUCTS.forEach(function (p) {
            /* Saltar categorias sazonais fora de época */
            if (SEASONAL_CATS[p.cat] && !seasonal) return;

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

            var priceData = PRICES[p.slug] || {};
            var ut = unitType(p.slug);
            var priceHtml = '';

            if (ut === 'dual') {
                var pkgVal = priceData.preco_kg || 0;
                var punVal = priceData.preco_un || 0;
                if (pkgVal > 0 || punVal > 0) {
                    var parts = [];
                    if (pkgVal > 0) parts.push(pkgVal.toFixed(2) + ' \u20ac/kg');
                    if (punVal > 0) parts.push(punVal.toFixed(2) + ' \u20ac/un');
                    priceHtml = '<div class="order-product-price">' + parts.join(' &bull; ') + '</div>';
                } else {
                    priceHtml = '<div class="order-product-price price-consulta">Pre\u00e7o sob consulta</div>';
                }
            } else if (ut === 'kg') {
                var pVal = priceData.preco_kg || 0;
                priceHtml = pVal > 0
                    ? '<div class="order-product-price">' + pVal.toFixed(2) + ' \u20ac/kg</div>'
                    : '<div class="order-product-price price-consulta">Pre\u00e7o sob consulta</div>';
            } else {
                var pVal = priceData.preco_un || 0;
                priceHtml = pVal > 0
                    ? '<div class="order-product-price">' + pVal.toFixed(2) + ' \u20ac/un</div>'
                    : '<div class="order-product-price price-consulta">Pre\u00e7o sob consulta</div>';
            }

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
        loadPrices(function () {
        /* ?seasonal=1 na URL força mostrar categorias sazonais (para preview) */
        var seasonal = isSeasonalActive() || window.location.search.indexOf('seasonal=1') !== -1;
        renderGrid(seasonal);
        renderCart();

        /* Esconder/mostrar filtros sazonais */
        document.querySelectorAll('.order-filter').forEach(function (btn) {
            var f = btn.getAttribute('data-filter');
            if (SEASONAL_CATS[f]) {
                if (seasonal) {
                    btn.classList.add('order-filter-seasonal');
                } else {
                    btn.style.display = 'none';
                }
            }
        });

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
        }); // end loadPrices
    });
})();
