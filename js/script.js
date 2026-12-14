        // ==========================================
        // LÓGICA DO SITE (NÃO PRECISA MEXER MUITO)
        // ==========================================

        // Função para carregar os dados na tela
        function carregarDados() {
            if (typeof DADOS === 'undefined') {
                console.error("Arquivo dados.js não encontrado ou com erro!");
                return;
            }

            // 1. Preencher Estatísticas
            const statsContainer = document.getElementById('stats-container');
            if (statsContainer && DADOS.estatisticas) {
                statsContainer.innerHTML = `
                    <div class="stat-item"><h4>${DADOS.estatisticas.mundos}</h4><span>Mundos</span></div>
                    <div class="stat-item"><h4>${DADOS.estatisticas.personagens}</h4><span>Personagens</span></div>
                    <div class="stat-item"><h4>${DADOS.estatisticas.livros}</h4><span>Livros</span></div>
                    <div class="stat-item"><h4>∞</h4><span>Possibilidades</span></div>
                `;
            }

            // 2. Preencher Barra de Progresso
            const progressContainer = document.getElementById('progress-container');
            if (progressContainer && DADOS.estatisticas) {
                progressContainer.innerHTML = `
                    <div class="progress-label">
                        <span>Progresso do Universo</span>
                        <span>${DADOS.estatisticas.progresso}%</span>
                    </div>
                    <div class="progress-bar-bg">
                        <div class="progress-bar-fill" style="width: ${DADOS.estatisticas.progresso}%;"></div>
                    </div>
                `;
            }

            // 3. Preencher Próximo Lançamento (bloco da aba Jornada)
            const launchContainer = document.getElementById('launch-container');
            if (launchContainer && DADOS.proximoLancamento) {
                launchContainer.innerHTML = `
                    <i data-lucide="clock" size="32" style="color: var(--gold-accent); margin-bottom: 15px;"></i>
                    <h3>Próximo Lançamento</h3>
                    <p style="margin-top: 10px;">${DADOS.proximoLancamento.titulo}<br>${DADOS.proximoLancamento.descricao}</p>
                    <p class="launch-data" id="launch-data"></p>
                    <div class="launch-contagem" id="launch-contagem"></div>
                `;
                iniciarContagem();
            }

            // 4. Preencher Dados do Criador
            if (DADOS.criador) {
                const elNome = document.getElementById('criador-nome');
                if (elNome) elNome.textContent = DADOS.criador.nome;
                
                const elIdade = document.getElementById('criador-idade');
                if (elIdade) elIdade.textContent = DADOS.criador.idade;
                
                const elFuncao = document.getElementById('criador-funcao');
                if (elFuncao) elFuncao.textContent = DADOS.criador.funcao;
                
                const elHistoria = document.getElementById('criador-historia');
                if (elHistoria) elHistoria.textContent = `"${DADOS.criador.historia}"`;
            }

            // 5. Renderizar Personagens (Dinâmico)
            const charContainer = document.getElementById('characters-container');
            if (charContainer && DADOS.personagens) {
                charContainer.innerHTML = ''; // Limpa container
                DADOS.personagens.forEach((char, index) => {
                    const card = document.createElement('div');
                    card.className = 'char-card animate-in';
                    card.style.animationDelay = `${index * 0.1}s`; // Animação em cascata
                    card.onclick = () => abrirModalPersonagem(char);
                    
                    const imgBox = document.createElement('div');
                    imgBox.className = 'char-img';
                    const imgUrl = imagemPersonagem(char);
                    if (imgUrl) imgBox.style.backgroundImage = `url("${imgUrl}")`;

                    const nomeEl = document.createElement('h3');
                    nomeEl.textContent = char.nome || '';

                    const descEl = document.createElement('p');
                    descEl.style.color = 'var(--text-secondary)';
                    descEl.style.padding = '0 15px';
                    descEl.style.fontSize = '0.9rem';
                    descEl.textContent = char.descricao || '';

                    card.innerHTML = '';
                    card.appendChild(imgBox);
                    card.appendChild(nomeEl);
                    card.appendChild(descEl);
                    charContainer.appendChild(card);
                });
            }

            // 5b. Renderizar o Bestiario (fichas rapidas das criaturas)
            renderizarBestiario();
            // 6. Proteger e-mail contra spam
             const linkEmail = document.getElementById('link-email');
             if (linkEmail) {
                 const user = "nakmuayw";
                 const domain = "gmail.com";
                 linkEmail.href = `mailto:${user}@${domain}`;
                linkEmail.innerHTML = `<i data-lucide="mail" size="18"></i> ${user}@${domain}`;
    }
            
            // Re-inicializar ícones após injetar HTML
            if (window.lucide) lucide.createIcons();
        }

        // Função para abrir o novo modal de personagem (Estilo Pôster)
function abrirModalPersonagem(char) {
    // 1. Preenche a Imagem de fundo
    document.getElementById('modal-char-img').style.backgroundImage = `url("${imagemPersonagem(char)}")`;
    
    // 2. Preenche os Textos
    document.getElementById('modal-char-nome').textContent = char.nome;
    document.getElementById('modal-char-nome-poderes').textContent = char.nome;
    document.getElementById('modal-char-desc').textContent = char.descricao;
    
    // 3. Verifica se já está nos favoritos para pintar o coração
    const favBtn = document.getElementById('modal-char-fav-btn');
    const id = char.nome.toLowerCase().replace(/\s+/g, '-');

    // 4. Guarda os dados no botão (para a função de favoritar saber quem é)
    favBtn.dataset.currentId = id;
    favBtn.dataset.currentNome = char.nome;
    favBtn.dataset.currentDesc = char.descricao;
    favBtn.dataset.currentImg = char.imagem;

    // 5. Abre o modal
    openModal('modal-char-dinamico');

    // 6. Atualiza os ícones
    if (window.lucide) lucide.createIcons();

    // 7. Estado do favorito (vem do Supabase quando logado, do localStorage caso contrário)
    Auth.Favoritos.tem(id).then(isFav => {
        if (isFav) {
            favBtn.classList.add('active');
            favBtn.innerHTML = '<i data-lucide="heart" size="20" style="fill: #000;"></i>';
        } else {
            favBtn.classList.remove('active');
            favBtn.innerHTML = '<i data-lucide="heart" size="20"></i>';
        }
        if (window.lucide) lucide.createIcons();
    });
}

// Função para favoritar direto do novo modal
async function toggleFavModal() {
    const btn = document.getElementById('modal-char-fav-btn');
    const id = btn.dataset.currentId;
    const nome = btn.dataset.currentNome;
    const desc = btn.dataset.currentDesc;
    const img = btn.dataset.currentImg;

    const jaEhFavorito = await Auth.Favoritos.tem(id);

    if (jaEhFavorito) {
        await Auth.Favoritos.remove(id);
        btn.classList.remove('active');
        btn.innerHTML = '<i data-lucide="heart" size="20"></i>';
    } else {
        await Auth.Favoritos.add({ id, nome, descricao: desc, imagem: img });
        btn.classList.add('active');
        btn.innerHTML = '<i data-lucide="heart" size="20" style="fill: #000;"></i>';
    }

    renderizarFavoritos(); // Atualiza a aba da biblioteca

    if (window.lucide) lucide.createIcons();
}

        // ==========================================
        // FUNÇÕES DE NAVEGAÇÃO E UI
        // ==========================================

        // Telas que não são abas próprias: continuam destacadas dentro da aba de origem
        const NAV_PAI = { characters: 'history' };

        function switchPage(pageId) {
            // Esconde todas as seções
            document.querySelectorAll('.page-section').forEach(section => {
                section.classList.remove('active');
            });

            // Mostra a seção alvo
            const targetPage = document.getElementById(`page-${pageId}`);
            if (targetPage) {
                targetPage.classList.add('active');

                // Re-trigger animations
                const animElements = targetPage.querySelectorAll('.animate-in');
                animElements.forEach((el, i) => {
                    el.style.animation = 'none';
                    el.offsetHeight; // Trigger reflow
                    el.style.animation = `fadeInUp 0.8s ease ${i * 0.1}s forwards`;
                });
            }

            // A barra de progresso do carrossel só aparece na aba Início
            document.body.classList.toggle('is-home', pageId === 'home');

            // Atualiza sidebar ativa
            document.querySelectorAll('.nav-icons a').forEach(link => {
                link.classList.remove('active');
            });

            // Destaca a aba aberta (telas filhas continuam na aba de origem)
            const abaAtiva = NAV_PAI[pageId] || pageId;
            document.querySelectorAll('.nav-icons a[data-nav]').forEach(link => {
                if (link.dataset.nav === abaAtiva) link.classList.add('active');
            });

            // O menu do celular acompanha a aba aberta (mesma cor de destaque)
            document.querySelectorAll('.mobile-menu a[data-nav]').forEach(link => {
                link.classList.toggle('active', link.dataset.nav === abaAtiva);
            });

            /* Os favoritos vivem so na aba Biblioteca: a aba Minha Conta
               nao repete mais esse bloco. */

            window.scrollTo({ top: 0, behavior: 'smooth' });
            if (window.lucide) lucide.createIcons();
        }
        
        function toggleMenu() {
            const menu = document.getElementById('mobileMenu');
            menu.classList.toggle('active');
        }
        // Função para trocar as abas da Biblioteca
 function switchTab(tabName, btn) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.getElementById('tab-' + tabName).classList.add('active');
    if (btn) {
        btn.classList.add('active');
    }
 }
        
        function openModal(modalId) {
            const modal = document.getElementById(modalId);
            if (modal) {
                modal.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        }
        
        function closeModal(event, modalId) {
            if (event.target === event.currentTarget) {
                const modal = document.getElementById(modalId);
                modal.classList.remove('active');
                document.body.style.overflow = '';
            }
        }
        
        function closeModalBtn(modalId) {
            const modal = document.getElementById(modalId);
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
        

/* --------------------------------------------------------------------------
   SEGURANCA — o favorito vem do banco e o cliente e quem escreve nele.
   Por isso nada de interpolar dado do usuario em HTML: a lista e montada
   com createElement + textContent, e o botao de remover usa delegacao
   de eventos (sem onclick inline, sem escapar de atributo).
   -------------------------------------------------------------------------- */

/* Aceita somente caminhos de imagem do catalogo ou URLs https de CDN. */
/* Ilustração principal embutida (BESTIARIO_ARTE) quando o personagem tem
   arte própria; senão, o caminho de imagem do catálogo. */
function imagemPersonagem(char) {
    if (char && char.arte && typeof BESTIARIO_ARTE !== 'undefined' && BESTIARIO_ARTE[char.arte]) {
        return BESTIARIO_ARTE[char.arte];
    }
    return urlImagemSegura(char && char.imagem);
}

function urlImagemSegura(valor) {
    const s = String(valor || '').trim();
    if (!s) return '';
    if (/^https:\/\//i.test(s)) return s.replace(/["'()\\]/g, '');
    if (/^[\w\-./]+\.(webp|png|jpe?g|gif|svg|avif)$/i.test(s)) return s.replace(/["'()\\]/g, '');
    return '';
}

/* --------------------------------------------------------------------------
   BESTIARIO
   As criaturas do universo em ficha rapida. Os dados vem do dados.js e
   nada aqui monta HTML com dado do usuario: cada elemento e criado com
   createElement + textContent.
   -------------------------------------------------------------------------- */
function renderizarBestiario() {
    const container = document.getElementById('bestiario-container');
    if (!container || !DADOS.bestiario) return;
    const categorias = DADOS.bestiarioCategorias || [{ id: 'entidades', nome: 'Entidades', selado: false }];
    let categoriaAtual = 'entidades';
    container.innerHTML = '';

    const blocos = document.createElement('div');
    blocos.className = 'bestiario-blocos';
    const palco = document.createElement('div');
    palco.className = 'bestiario-palco';

    function desenharPalco() {
        palco.innerHTML = '';
        const cat = categorias.find(c => c.id === categoriaAtual) || categorias[0];
        const criaturas = DADOS.bestiario.filter(c => (c.categoria || 'entidades') === categoriaAtual);
        if (cat.selado || criaturas.length === 0) {
            const selo = document.createElement('div');
            selo.className = 'bestiario-selado';
            selo.innerHTML = '<div class="bestiario-selo-icone">✦</div><h3>Selado</h3><p>Ainda não é hora de olhar para este lado do universo.</p><span>Em breve</span>';
            palco.appendChild(selo);
            return;
        }
        const dica = document.createElement('p');
        dica.className = 'bestiario-dica';
        dica.textContent = 'Arraste para o lado. Toque numa ilustração para revelar.';
        palco.appendChild(dica);
        const trilho = document.createElement('div');
        trilho.className = 'bestiario-trilho';
        criaturas.forEach((criatura) => {
            const card = document.createElement('article');
            card.className = 'bestiario-misterio';
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'bestiario-arte';
            btn.setAttribute('aria-label', 'Revelar criatura');
            btn.setAttribute('aria-expanded', 'false');
            const img = document.createElement('img');
            const imgUrl = criatura.arte && typeof BESTIARIO_ARTE !== 'undefined' ? BESTIARIO_ARTE[criatura.arte] : urlImagemSegura(criatura.imagem);
            if (imgUrl) img.src = imgUrl;
            img.alt = '';
            img.loading = 'lazy';
            img.draggable = false;
            const veu = document.createElement('span');
            veu.className = 'bestiario-veu';
            veu.textContent = criatura.selada ? 'Ainda selado' : 'Toque para revelar';
            btn.appendChild(img); btn.appendChild(veu);
            const ficha = document.createElement('div');
            ficha.className = 'bestiario-revelado';
            ficha.hidden = true;
            const topo = document.createElement('div'); topo.className = 'bestiario-topo';
            const nome = document.createElement('h3'); nome.textContent = criatura.nome || '';
            const perigo = document.createElement('span');
            perigo.className = 'bestiario-perigo ' + (criatura.classe || '');
            perigo.textContent = criatura.perigo || ''; perigo.hidden = !criatura.perigo;
            topo.appendChild(nome); topo.appendChild(perigo);
            const meta = document.createElement('div'); meta.className = 'bestiario-meta';
            [['Arco', criatura.arco], ['Mundo', criatura.mundo]].forEach(par => {
                if (!par[1]) return;
                const chip = document.createElement('span'); chip.className = 'bestiario-chip';
                chip.textContent = par[0] + ': ' + par[1]; meta.appendChild(chip);
            });
            const resumo = document.createElement('p'); resumo.className = 'bestiario-resumo';
            resumo.textContent = criatura.resumo || '';
            ficha.appendChild(topo); ficha.appendChild(meta); ficha.appendChild(resumo);
            btn.addEventListener('click', () => { if (criatura.selada) return;
                const abrir = ficha.hidden;
                ficha.hidden = !abrir;
                card.classList.toggle('revelado', abrir);
                btn.setAttribute('aria-expanded', String(abrir));
                veu.textContent = abrir ? 'Toque para selar' : 'Toque para revelar';
            });
            card.appendChild(btn); card.appendChild(ficha);
            trilho.appendChild(card);
        });
        palco.appendChild(trilho);
    }

    categorias.forEach(cat => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'bestiario-bloco' + (cat.id === categoriaAtual ? ' ativo' : '') + (cat.selado ? ' selado' : '');
        b.innerHTML = '';
        const titulo = document.createElement('strong'); titulo.textContent = cat.nome;
        const sub = document.createElement('span'); sub.textContent = cat.selado ? 'Selado · em breve' : 'Arraste e revele';
        b.appendChild(titulo); b.appendChild(sub);
        b.addEventListener('click', () => {
            categoriaAtual = cat.id;
            blocos.querySelectorAll('.bestiario-bloco').forEach(x => x.classList.remove('ativo'));
            b.classList.add('ativo');
            desenharPalco();
        });
        blocos.appendChild(b);
    });
    container.appendChild(blocos);
    container.appendChild(palco);
    desenharPalco();
}

/* --------------------------------------------------------------------------
   AMOSTRA DE LEITURA — Maré, Prefácio + Capítulo 1
   Progresso salvo neste aparelho (localStorage). A integração com as
   tabelas progresso/historico_leitura do Supabase fica para uma entrega
   própria, para não arriscar login/favoritos nesta mudança.
   -------------------------------------------------------------------------- */
let amostraMontada = false;
function abrirAmostraMare() {
    const modal = document.getElementById('modal-amostra-mare');
    const corpo = document.getElementById('amostra-corpo');
    if (!modal || !corpo || typeof AMOSTRA_MARE === 'undefined') return;
    if (!amostraMontada) {
        AMOSTRA_MARE.forEach(item => {
            let el;
            if (item.t === 'h2') el = document.createElement('h2');
            else if (item.t === 'h3') el = document.createElement('h3');
            else if (item.t === 'hr') { el = document.createElement('p'); el.className = 'amostra-quebra'; }
            else el = document.createElement('p');
            el.textContent = item.x;
            corpo.appendChild(el);
        });
        const fim = document.createElement('div');
        fim.className = 'amostra-fim';
        fim.innerHTML = '<strong>Fim da amostra.</strong><p>Deluxe and Water — Livro 1 — Série Nexora. O resto ainda está selado.</p>';
        corpo.appendChild(fim);
        amostraMontada = true;
        corpo.addEventListener('scroll', atualizarProgressoAmostra, { passive: true });
    }
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    const salvo = parseFloat(localStorage.getItem('nexora_amostra_mare_progresso') || '0');
    requestAnimationFrame(() => {
        const max = corpo.scrollHeight - corpo.clientHeight;
        corpo.scrollTop = max > 0 ? max * Math.min(Math.max(salvo, 0), 1) : 0;
        atualizarProgressoAmostra();
    });
}
function atualizarProgressoAmostra() {
    const corpo = document.getElementById('amostra-corpo');
    const barra = document.getElementById('amostra-progresso-fill');
    const rotulo = document.getElementById('amostra-progresso-rotulo');
    if (!corpo) return;
    const max = corpo.scrollHeight - corpo.clientHeight;
    const frac = max > 0 ? corpo.scrollTop / max : 0;
    if (barra) barra.style.width = Math.round(frac * 100) + '%';
    if (rotulo) rotulo.textContent = Math.round(frac * 100) + '% da amostra';
    try { localStorage.setItem('nexora_amostra_mare_progresso', String(frac)); } catch (e) {}
}
function fecharAmostraMare() {
    const modal = document.getElementById('modal-amostra-mare');
    if (modal) modal.classList.remove('active');
    document.body.style.overflow = '';
}

async function renderizarFavoritos(containerId) {
    const container = document.getElementById(containerId || 'favoritos-container');
    if (!container) return;

    /* delegacao de eventos: uma vez so, mesmo que a lista seja redesenhada */
    if (!container.dataset.favDelegado) {
        container.dataset.favDelegado = '1';
        container.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-fav-id]');
            if (btn && btn.dataset.favId) removerFavorito(btn.dataset.favId);
        });
    }

    const favoritos = await Auth.Favoritos.list();

    container.innerHTML = '';

    if (favoritos.length === 0) {
        const vazio = document.createElement('div');
        vazio.className = 'empty-state';
        vazio.innerHTML = `
            <i data-lucide="heart" size="48" style="color: var(--accent); margin-bottom: 15px;"></i>
            <h3>Nenhum favorito ainda</h3>
            <p>Personagens, armas e artefatos que você marcar com o coração aparecerão aqui.</p>
        `;
        container.appendChild(vazio);
    } else {
        favoritos.forEach(fav => {
            const item = document.createElement('div');
            item.className = 'fav-item';

            const img = document.createElement('div');
            img.className = 'fav-img';
            const url = urlImagemSegura(fav.imagem);
            if (url) img.style.backgroundImage = `url("${url}")`;

            const info = document.createElement('div');
            info.className = 'fav-info';

            const nome = document.createElement('h4');
            nome.textContent = fav.nome || '';

            const descricao = document.createElement('span');
            descricao.style.color = 'var(--text-secondary)';
            descricao.style.fontSize = '0.85rem';
            const texto = String(fav.descricao || '');
            descricao.textContent = texto.length > 60 ? texto.slice(0, 60) + '...' : texto;

            info.appendChild(nome);
            info.appendChild(descricao);

            const btn = document.createElement('button');
            btn.className = 'btn-remove-fav';
            btn.type = 'button';
            btn.setAttribute('aria-label', 'Remover favorito');
            btn.dataset.favId = String(fav.id || '');
            btn.innerHTML = '<i data-lucide="x" size="16"></i>';

            item.appendChild(img);
            item.appendChild(info);
            item.appendChild(btn);
            container.appendChild(item);
        });
    }

    if (window.lucide) lucide.createIcons();
}

async function removerFavorito(id) {
    await Auth.Favoritos.remove(id);
    renderizarFavoritos();
}
        
        // Fechar menu ao clicar fora
        document.addEventListener('click', function(event) {
            const menu = document.getElementById('mobileMenu');
            const mobileLogo = document.querySelector('.mobile-logo');
            if (menu && menu.classList.contains('active') && !menu.contains(event.target) && mobileLogo && !mobileLogo.contains(event.target)) {
                menu.classList.remove('active');
            }
        });
        
    // ==========================================
// SISTEMA DE COOKIES (Profissional)
// ==========================================

function initCookieBanner() {
    const cookieChoice = localStorage.getItem('nexora_cookie_consent');
    if (!cookieChoice) {
        setTimeout(() => {
            document.getElementById('cookieBanner').classList.add('active');
            if (window.lucide) lucide.createIcons();
        }, 1000);
    }
}

function acceptCookies() {
    const prefs = {
        essential: true,
        functional: true,
        analytics: true,
        marketing: true,
        timestamp: new Date().toISOString()
    };
    localStorage.setItem('nexora_cookie_consent', JSON.stringify(prefs));
    document.getElementById('cookieBanner').classList.remove('active');
    console.log('✅ Todos os cookies aceitos');
}

function rejectCookies() {
    const prefs = {
        essential: true,
        functional: false,
        analytics: false,
        marketing: false,
        timestamp: new Date().toISOString()
    };
    localStorage.setItem('nexora_cookie_consent', JSON.stringify(prefs));
    document.getElementById('cookieBanner').classList.remove('active');
    console.log('❌ Cookies não essenciais negados');
}

function openCookiePrefs() {
    const saved = localStorage.getItem('nexora_cookie_consent');
    if (saved) {
        const prefs = JSON.parse(saved);
        document.getElementById('cookie-functional').checked = prefs.functional || false;
        document.getElementById('cookie-analytics').checked = prefs.analytics || false;
        document.getElementById('cookie-marketing').checked = prefs.marketing || false;
    }
    document.getElementById('cookiePrefsOverlay').classList.add('active');
    if (window.lucide) lucide.createIcons();
}

function closeCookiePrefs() {
    document.getElementById('cookiePrefsOverlay').classList.remove('active');
}

function saveCookiePrefs() {
    const prefs = {
        essential: true,
        functional: document.getElementById('cookie-functional').checked,
        analytics: document.getElementById('cookie-analytics').checked,
        marketing: document.getElementById('cookie-marketing').checked,
        timestamp: new Date().toISOString()
    };
    localStorage.setItem('nexora_cookie_consent', JSON.stringify(prefs));
    document.getElementById('cookieBanner').classList.remove('active');
    closeCookiePrefs();
    console.log('⚙️ Preferências salvas:', prefs);
}
        // Fechar modal com ESC
        document.addEventListener('keydown', function(event) {
            if (event.key === 'Escape') {
                document.querySelectorAll('.modal-overlay.active').forEach(modal => {
                    modal.classList.remove('active');
                });
                document.body.style.overflow = '';
            }
        });

// ==========================================
// HERO: SWIPE DE SLIDES (Bem-vindo / Inspiração)
// ==========================================
function initHeroSwipe() {
    const section = document.getElementById('hero-swipe');
    const track = document.getElementById('hero-track');
    const dotsWrap = document.getElementById('hero-dots');
    const progress = document.getElementById('hero-progress');
    const fill = document.getElementById('hero-progress-fill');
    if (!section || !track) return;

    const slides = Array.from(track.querySelectorAll('.hero-slide'));
    if (slides.length < 2) return;

    let index = 0;
    let dragging = false;
    let pointerId = null;
    let startX = 0;
    let deltaX = 0;

    function buildDots() {
        if (!dotsWrap) return;
        dotsWrap.innerHTML = '';
        slides.forEach((slide, i) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'hero-dot' + (i === index ? ' is-active' : '');
            dot.setAttribute('role', 'tab');
            dot.setAttribute('aria-selected', i === index ? 'true' : 'false');
            dot.setAttribute('aria-label', 'Slide ' + (i + 1) + ' de ' + slides.length);
            dot.addEventListener('click', () => goTo(i));
            dotsWrap.appendChild(dot);
        });
    }

    function goTo(i, animate = true) {
        index = Math.max(0, Math.min(slides.length - 1, i));

        track.style.transition = animate ? 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)' : 'none';
        track.style.transform = 'translateX(' + (-index * 100) + '%)';

        slides.forEach((slide, k) => {
            const active = k === index;
            slide.classList.toggle('is-active', active);
            slide.setAttribute('aria-hidden', active ? 'false' : 'true');
            if (active) slide.removeAttribute('inert');
            else slide.setAttribute('inert', '');
        });

        // barra de progresso no topo: mostra em qual slide estamos
        if (fill) fill.style.width = ((index + 1) / slides.length * 100) + '%';
        if (progress) {
            progress.setAttribute('aria-valuenow', String(index + 1));
            progress.setAttribute('aria-valuemax', String(slides.length));
            progress.setAttribute('aria-valuetext', 'Slide ' + (index + 1) + ' de ' + slides.length);
        }

        if (dotsWrap) {
            Array.from(dotsWrap.children).forEach((dot, k) => {
                dot.classList.toggle('is-active', k === index);
                dot.setAttribute('aria-selected', k === index ? 'true' : 'false');
            });
        }
    }

    // ---- arrastar / swipe (mouse e toque) ----
    track.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        dragging = true;
        pointerId = e.pointerId;
        startX = e.clientX;
        deltaX = 0;
        track.classList.add('is-dragging');
        track.style.transition = 'none';
        try { track.setPointerCapture(pointerId); } catch (err) { /* ignora */ }
    });

    track.addEventListener('pointermove', (e) => {
        if (!dragging || e.pointerId !== pointerId) return;
        deltaX = e.clientX - startX;
        track.style.transform = 'translateX(calc(' + (-index * 100) + '% + ' + deltaX + 'px))';
    });

    function endDrag(e) {
        if (!dragging || (e && e.pointerId !== pointerId)) return;
        dragging = false;
        track.classList.remove('is-dragging');
        const threshold = Math.min(80, track.clientWidth * 0.18);
        if (deltaX <= -threshold) goTo(index + 1);
        else if (deltaX >= threshold) goTo(index - 1);
        else goTo(index);
    }
    track.addEventListener('pointerup', endDrag);
    track.addEventListener('pointercancel', endDrag);

    // ---- teclado (setas esquerda/direita) ----
    section.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); goTo(index + 1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(index - 1); }
    });

    buildDots();
    goTo(0, false);
}

        // Inicializar site
window.addEventListener('DOMContentLoaded', () => {
    carregarDados();
    initCookieBanner();
    initHeroSwipe();
    initConfigCaixas();
    atualizarConfigValores();
    // a barra de progresso do carrossel só aparece na aba Início
    document.body.classList.toggle('is-home', !!document.querySelector('#page-home.active'));
    if (window.lucide) lucide.createIcons();
});
        // Lógica da Tela de Abertura
function entrarNoUniverso() {
    const splash = document.getElementById('splash-screen');
    splash.classList.add('hidden');
}
        // --- CONFIGURAÇÃO DAS ESTRELAS DE FUNDO ---
function iniciarParticulas() {
  if (!window.particlesJS) return;
  let corParticulas = '#d4af37';
  try {
    corParticulas = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#d4af37';
  } catch (e) { /* usa o padrao */ }
  particlesJS("particles-js", {
        "particles": {
            "number": { "value": 50, "density": { "enable": true, "value_area": 800 } },
            "color": { "value": corParticulas },
            "shape": { "type": "circle" },
            "opacity": { "value": 0.4, "random": true, "anim": { "enable": true, "speed": 0.5, "opacity_min": 0.1, "sync": false } },
            "size": { "value": 2, "random": true, "anim": { "enable": true, "speed": 2, "size_min": 0.1, "sync": false } },
            "line_linked": { "enable": false },
            "move": { "enable": true, "speed": 0.6, "direction": "none", "random": true, "straight": false, "out_mode": "out", "bounce": false }
        },
        "interactivity": {
            "detect_on": "canvas",
            "events": { "onhover": { "enable": true, "mode": "bubble" }, "onclick": { "enable": false } },
            "modes": { "bubble": { "distance": 200, "size": 3, "duration": 2, "opacity": 0.8, "size_min": 0.1 } }
        },
        "retina_detect": true
    });
}

/* ---------- Configuracoes: as duas caixas sanfona ---------- */
/* O modo de leitura e a interface sao duas escolhas independentes:
   cada caixa abre e fecha sozinha e mostra a escolha atual. */
const NOMES_MODO = { imersivo: 'Imersivo', leitor: 'Leitor', sepia: 'Sépia' };

function atualizarConfigValores() {
    const modo = document.querySelector('[data-config-valor="modo"]');
    if (modo && window.Tema) {
        const nome = NOMES_MODO[window.Tema.atualTema()];
        if (nome) modo.textContent = 'Atual: ' + nome;
    }
    const iface = document.querySelector('[data-config-valor="interface"]');
    if (iface && window.Pele) {
        const p = window.Pele.porId(window.Pele.atualPele());
        if (p) iface.textContent = 'Atual: ' + p.nome;
    }
}

function initConfigCaixas() {
    /* uma delegacao so: o botao abre e fecha o corpo da sua caixa */
    document.addEventListener('click', function (e) {
        const btn = e.target.closest('[data-config-toggle]');
        if (!btn) return;
        const corpo = document.getElementById(btn.getAttribute('aria-controls'));
        if (!corpo) return;

        const aberta = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', aberta ? 'false' : 'true');
        const caixa = btn.closest('.config-caixa');
        if (caixa) caixa.classList.toggle('aberta', !aberta);
        corpo.hidden = aberta;

        if (!aberta) {
            /* reinicia a animacao de abertura do corpo */
            corpo.style.animation = 'none';
            void corpo.offsetWidth;
            corpo.style.animation = '';
        }
    });
}

/* ---------- Contagem regressiva do proximo lancamento ---------- */
let timerLancamento = null;

function iniciarContagem() {
    if (timerLancamento) { clearInterval(timerLancamento); timerLancamento = null; }

    const alvo = document.getElementById('launch-contagem');
    const dataEl = document.getElementById('launch-data');
    const lancamento = (typeof DADOS !== 'undefined' && DADOS.proximoLancamento) || null;
    if (!alvo || !lancamento || !lancamento.data) return;

    const fim = new Date(lancamento.data);
    if (isNaN(fim.getTime())) return;

    if (dataEl) {
        /* fuso fixo em Sao Paulo: o lancamento e sempre as 19:00 do
           horario de Brasil, e nao do fuso de quem esta olhando */
        dataEl.textContent = fim.toLocaleString('pt-BR', {
            day: '2-digit', month: 'long', year: 'numeric',
            hour: '2-digit', minute: '2-digit',
            timeZone: 'America/Sao_Paulo'
        });
    }

    function tick() {
        const falta = fim.getTime() - Date.now();
        if (falta <= 0) {
            alvo.innerHTML = '<span class="launch-fim">O lançamento chegou — o universo está aberto.</span>';
            if (timerLancamento) { clearInterval(timerLancamento); timerLancamento = null; }
            return;
        }
        const dias = Math.floor(falta / 86400000);
        const horas = Math.floor(falta / 3600000) % 24;
        const minutos = Math.floor(falta / 60000) % 60;
        const segundos = Math.floor(falta / 1000) % 60;
        const dois = (n) => String(n).padStart(2, '0');
        alvo.innerHTML =
            '<div class="contagem"><strong>' + dias + '</strong><span>dias</span></div>' +
            '<div class="contagem"><strong>' + dois(horas) + '</strong><span>horas</span></div>' +
            '<div class="contagem"><strong>' + dois(minutos) + '</strong><span>min</span></div>' +
            '<div class="contagem"><strong>' + dois(segundos) + '</strong><span>seg</span></div>';
    }

    tick();
    timerLancamento = setInterval(tick, 1000);
}

/* a cor das particulas acompanha o modo de leitura e a pele escolhida */
document.addEventListener('nexora:tema', () => {
    const p = document.getElementById('particles-js');
    if (p) p.style.display = '';
    iniciarParticulas();
    atualizarConfigValores();
});

document.addEventListener('nexora:pele', () => {
    const p = document.getElementById('particles-js');
    if (p) p.style.display = '';
    iniciarParticulas();
    atualizarConfigValores();
});
    
