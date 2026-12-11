/* ==============================================================
   NEXORA — TELA DE ABERTURA CINEMATOGRÁFICA · v2 (projeto real)
   • monta as camadas (fundo, luz, vinheta, grão, varredura, poeira)
   • revela o título letra a letra
   • insere a régua dourada
   • fecha com saída cinematográfica e faz o site emergir
   • expõe window.__nexoraSplash.close() para o script.js chamar
   ============================================================== */
(function () {
    "use strict";

    var splash = document.getElementById("splash-screen");
    if (!splash) return;

    var btn = splash.querySelector(".btn-start");
    var content = document.querySelector("[data-splash-content]");
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var cinematic = splash.getAttribute("data-splash") === "v2" && !reduced;

    /* ---------------------------------------------------------
       0. Botão de fallback
       --------------------------------------------------------- */
    if (!btn) {
        btn = document.createElement("button");
        btn.className = "btn-start";
        btn.type = "button";
        btn.textContent = "Iniciar Jornada";
        splash.appendChild(btn);
    }

    /* ---------------------------------------------------------
       1. CAMADAS
       --------------------------------------------------------- */
    function el(cls, tag) {
        var n = document.createElement(tag || "div");
        n.className = cls;
        return n;
    }

    function buildLayers() {
        var bg = el("splash-bg");
        var light = el("splash-light");
        var vig = el("splash-vignette");
        var layers = [bg, light, vig];

        if (cinematic) {
            var grain = el("splash-grain");
            var sweep = el("splash-sweep");
            var motes = el("splash-motes");
            for (var i = 0; i < 16; i++) {
                var m = el("splash-mote", "span");
                m.style.left = (Math.random() * 100).toFixed(2) + "%";
                m.style.top = (55 + Math.random() * 45).toFixed(2) + "%";
                m.style.setProperty("--mote", (2 + Math.random() * 3).toFixed(1) + "px");
                m.style.setProperty("--dur", (12 + Math.random() * 12).toFixed(1) + "s");
                m.style.setProperty("--delay", (-Math.random() * 18).toFixed(1) + "s");
                m.style.setProperty("--drift", (Math.random() * 120 - 60).toFixed(0) + "px");
                motes.appendChild(m);
            }
            layers.push(grain, sweep, motes);
        }

        layers.forEach(function (node) {
            splash.insertBefore(node, splash.firstChild);
        });
    }

    /* ---------------------------------------------------------
       2. TÍTULO letra a letra
       --------------------------------------------------------- */
    function buildTitle() {
        var title = splash.querySelector(".splash-title");
        if (!title || title.querySelector(".ch")) return;

        var base = parseFloat(getComputedStyle(splash).getPropertyValue("--t-title")) || 1.05;
        var frag = document.createDocumentFragment();
        var i = 0;

        Array.prototype.slice.call(title.childNodes).forEach(function (node) {
            if (node.nodeType !== 3) { frag.appendChild(node.cloneNode(true)); return; }
            node.textContent.split(/(\s+)/).forEach(function (part) {
                if (!part.trim()) { frag.appendChild(document.createTextNode(part)); return; }
                Array.from(part).forEach(function (ch) {
                    var wrap = document.createElement("span");
                    wrap.className = "ch";
                    var inner = document.createElement("span");
                    inner.className = "ch-in";
                    inner.textContent = ch;
                    inner.style.setProperty("--ch-delay", (base + i * 0.055).toFixed(3) + "s");
                    inner.style.setProperty("--i", i);
                    wrap.appendChild(inner);
                    frag.appendChild(wrap);
                    i++;
                });
            });
        });

        title.innerHTML = "";
        title.appendChild(frag);
    }

    /* ---------------------------------------------------------
       3. RÉGUA dourada
       --------------------------------------------------------- */
    function buildRule() {
        var title = splash.querySelector(".splash-title");
        if (!title || splash.querySelector(".splash-rule")) return;
        title.insertAdjacentElement("afterend", el("splash-rule", "span"));
    }

    /* ---------------------------------------------------------
       4. MONTAGEM
       O título em letras e a régua sempre — o CSS desliga só a
       animação no modo "movimento reduzido", mas o layout é o mesmo.
       --------------------------------------------------------- */
    /* ---------------------------------------------------------
       4.4 TRILHAS — a aparência do universo escolhida no começo
       O leitor escolhe a cor do site aqui (na primeira visita).
       Depois a escolha fica salva e o site já nasce nela.
       --------------------------------------------------------- */
    var trilhasBox = splash.querySelector(".splash-trilhas");
    var splashSubtitle = splash.querySelector(".splash-subtitle");

    function marcarTrilha(id) {
        if (!trilhasBox) return;
        trilhasBox.querySelectorAll("[data-splash-pele]").forEach(function (b) {
            var ativo = b.getAttribute("data-splash-pele") === id;
            b.classList.toggle("ativo", ativo);
            b.setAttribute("aria-pressed", ativo ? "true" : "false");
        });
        if (window.Pele && splashSubtitle) {
            var p = window.Pele.porId(id);
            if (p && p.frase) splashSubtitle.textContent = '"' + p.frase + '"';
        }
    }

    function montarTrilhas() {
        if (!trilhasBox || !window.Pele || typeof window.Pele.lista !== "function") return;
        var lista = window.Pele.lista();
        if (!lista.length) return;

        trilhasBox.innerHTML = "";
        lista.forEach(function (p) {
            var b = document.createElement("button");
            b.type = "button";
            b.className = "splash-trilha";
            b.setAttribute("data-splash-pele", p.id);
            b.setAttribute("aria-pressed", "false");

            var ponto = document.createElement("span");
            ponto.className = "pele-ponto";
            ponto.style.background = p.accent;
            ponto.style.color = p.accent;

            var nome = document.createElement("span");
            nome.textContent = p.nome;

            b.appendChild(ponto);
            b.appendChild(nome);
            b.addEventListener("click", function () {
                if (window.Pele) window.Pele.aplicar(p.id);
            });
            trilhasBox.appendChild(b);
        });

        marcarTrilha(window.Pele.atualPele());
    }

    /* a pele escolhida troca a frase e a cor da tela ao vivo */
    document.addEventListener("nexora:pele", function (e) {
        var id = (e.detail && e.detail.pele) ? e.detail.pele
            : (window.Pele ? window.Pele.atualPele() : "padrao");
        marcarTrilha(id);
    });

    /* quem já escolheu uma trilha não vê a escolha de novo */
    try {
        if (trilhasBox && window.Pele && window.Pele.temPeleSalva && window.Pele.temPeleSalva()) {
            trilhasBox.style.display = "none";
        }
    } catch (e) { /* ignora */ }

    buildLayers();
    buildTitle();
    buildRule();
    montarTrilhas();

    /* as partículas do site ficam atrás do splash — não vale a pena
       rodar um canvas a 60fps escondido. Ligamos depois da abertura. */
    var particles = document.getElementById("particles-js");
    if (particles) particles.style.display = "none";

    /* ---------------------------------------------------------
       5. ACESSIBILIDADE
       --------------------------------------------------------- */
    if (content) content.setAttribute("inert", "");
    document.body.style.overflow = "hidden";
    try { btn.focus({ preventScroll: true }); } catch (e) { btn.focus(); }

    /* ---------------------------------------------------------
       6. SAÍDA cinematográfica
       --------------------------------------------------------- */
    var closed = false;

    function closeSplash() {
        if (closed) return;
        closed = true;

        if (content) {
            content.classList.add("splash-reveal");
            setTimeout(function () { content.classList.add("is-revealed"); }, 180);
        }

        if (cinematic) {
            splash.classList.add("is-exiting");
            setTimeout(function () { splash.classList.add("hidden"); }, 140);
        } else {
            splash.classList.add("hidden");
        }

        var release = function () {
            splash.remove();
            if (content) {
                content.removeAttribute("inert");
                content.classList.remove("splash-reveal");
            }
            if (particles) particles.style.display = "";
            document.body.style.overflow = "";
            /* devolve o foco para a navegação do site */
            var foco = document.querySelector(".nav-icons a");
            if (foco) { try { foco.focus({ preventScroll: true }); } catch (e) { foco.focus(); } }
        };

        if (reduced) { release(); return; }

        /* transitionend borbulha dos filhos: só aceitar a própria
           transição de opacity do overlay */
        function onEnd(e) {
            if (e.target !== splash || e.propertyName !== "opacity") return;
            splash.removeEventListener("transitionend", onEnd);
            release();
        }
        splash.addEventListener("transitionend", onEnd);
        setTimeout(release, 2200);
    }

    /* o script.js chama entrarNoUniverso() pelo onclick do botão.
       Assumimos o controle dessa função global para que a saída seja
       cinematográfica — sem precisar alterar o script.js.            */
    window.__nexoraSplash = { close: closeSplash };

    if (typeof window.entrarNoUniverso === "function") {
        window.entrarNoUniverso = function () {
            if (closed) return;
            closeSplash();
        };
    }

    /* rede de segurança: se o botão for acionado por teclado ou por
       outro caminho, a mesma saída cinematográfica acontece */
    btn.addEventListener("click", function () { closeSplash(); });

    document.addEventListener("keydown", function (e) {
        if (closed) return;
        if (e.key === "Enter" || e.key === "Escape") closeSplash();
    });
})();
