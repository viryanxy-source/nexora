/* ============================================
   NEXORA — AUTENTICAÇÃO (SUPABASE)
   Login/cadastro + favoritos salvos na nuvem
   ============================================
   Exposto globalmente como `Auth` e `Favoritos`.
   Sem as chaves em config.js, tudo continua funcionando
   com o localStorage (o site não quebra).
   ============================================ */

const Auth = (() => {
    let client = null;
    let session = null;
    let user = null;
    let ready = false;
    let carregando = null;   // promise do carregamento do supabase-js
    let perfil = null;        // linha do leitor na tabela "perfis"
    const callbacks = [];

    /* ---------- configuração ---------- */

    function configPreenchida() {
        const cfg = window.SUPABASE_CONFIG || {};
        const preenchido = v => typeof v === 'string' && v.length > 0 && !/COLE_AQUI/i.test(v);
        return preenchido(cfg.url) && preenchido(cfg.anonKey);
    }

    /* O login só está "desligado" quando as chaves não foram preenchidas.
       O cliente pode ainda estar carregando — nesse caso esperamos. */
    function isConfigured() {
        return configPreenchida();
    }

    /* Carrega o supabase-js só quando ele é realmente necessário. */
    function carregarSupabase() {
        return new Promise((resolve, reject) => {
            if (window.supabase) return resolve(window.supabase);
            const s = document.createElement('script');
            s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js';
            s.async = true;
            s.onload = () => window.supabase ? resolve(window.supabase) : reject(new Error('Supabase não carregou.'));
            s.onerror = () => reject(new Error('Não foi possível carregar o Supabase. Verifique sua conexão.'));
            document.head.appendChild(s);
        });
    }

    /* ---------- sessão ---------- */

    function init() {
        if (!configPreenchida()) {
            console.info('[Nexora] Supabase não configurado — os favoritos ficam no localStorage.');
            return Promise.resolve(null);
        }

        if (!carregando) {
            carregando = carregarSupabase().then(() => {
                client = window.supabase.createClient(window.SUPABASE_CONFIG.url, window.SUPABASE_CONFIG.anonKey);
                conectarSessao();
                return client;
            }).catch(err => {
                console.warn('[Nexora]', err.message);
                carregando = null;
                return null;
            });
        }

        return carregando;
    }

    function conectarSessao() {
        client.auth.getSession().then(({ data }) => {
            session = data.session;
            user = data.session ? data.session.user : null;
            ready = true;
            if (user) carregarPerfil();
            notificar();
        }).catch(err => console.warn('[Nexora] sessão:', err));

        client.auth.onAuthStateChange((event, newSession) => {
            const entrou = !session && newSession;
            const saiu = session && !newSession;
            session = newSession;
            user = newSession ? newSession.user : null;
            ready = true;
            if (entrou) {
                migrarFavoritosLocais();
                // fora do callback: evita travar o cliente do Supabase
                setTimeout(carregarPerfil, 0);
            }
            if (saiu) { Favoritos.list(); perfil = null; }
            /* o leitor chegou pelo link de recuperacao de senha */
            if (event === 'PASSWORD_RECOVERY') {
                window.dispatchEvent(new CustomEvent('nexora:recuperar-senha'));
            }
            notificar();
        });
    }

    /* Garante que o cliente está pronto antes de qualquer chamada. */
    async function esperarCliente() {
        if (client) return client;
        await init();
        if (!client) throw new Error('Supabase não configurado.');
        return client;
    }

    function notificar() {
        callbacks.forEach(cb => {
            try { cb(user); } catch (e) { console.error(e); }
        });
    }

    function onChange(cb) {
        callbacks.push(cb);
        if (ready) cb(user);
    }

    function isLogged() {
        return !!user;
    }

    function currentUser() {
        return user;
    }

    function nomeExibido() {
        if (!user) return 'Visitante';
        if (perfil && perfil.nome) return perfil.nome;
        return nomePadrao();
    }

    function inicial() {
        return nomeExibido().charAt(0).toUpperCase() || 'N';
    }

    /* ---------- ações ---------- */

    async function entrar(email, senha) {
        await esperarCliente();
        const { data, error } = await client.auth.signInWithPassword({ email, password: senha });
        if (error) throw traduzirErro(error);
        return data.user;
    }

    async function cadastrar(email, senha, nome) {
        await esperarCliente();
        const opcoes = {};
        const limpo = (nome || '').trim().slice(0, 60);
        if (limpo) opcoes.data = { nome: limpo };
        const { data, error } = await client.auth.signUp({ email, password: senha, options: opcoes });
        if (error) throw traduzirErro(error);
        /* A sessão é o sinal certo: se veio, o leitor já entrou
           (sem sessão = ainda precisa confirmar o e-mail). */
        return { user: data.user, sessao: data.session };
    }

    async function sair() {
        if (!client) return;
        const { error } = await client.auth.signOut();
        if (error) throw traduzirErro(error);
    }

    /* Envia o link de recuperacao de senha. O destino e o siteUrl do
       projeto (Authentication > URL Configuration): se o leitor voltar
       pelo link, a pagina abre ja com a sessao de recuperacao. */
    async function recuperarSenha(email) {
        await esperarCliente();
        const cfg = window.SUPABASE_CONFIG || {};
        const redirectTo = cfg.siteUrl || (window.location.origin + '/');
        const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo });
        if (error) throw traduzirErro(error);
        return true;
    }

    /* Troca a senha depois que o leitor chegou pelo link de recuperacao. */
    async function definirNovaSenha(senha) {
        await esperarCliente();
        const { error } = await client.auth.updateUser({ password: senha });
        if (error) throw traduzirErro(error);
        return true;
    }

    function traduzirErro(error) {
        const msg = (error && error.message) || 'Não foi possível concluir.';
        if (/Invalid login credentials/i.test(msg)) return new Error('E-mail ou senha incorretos.');
        if (/User already registered/i.test(msg)) return new Error('Esse e-mail já tem conta. Tente entrar.');
        if (/Password should be at least/i.test(msg)) return new Error('A senha precisa ter pelo menos 6 caracteres.');
        if (/Email not confirmed/i.test(msg)) return new Error('Confirme seu e-mail antes de entrar.');
        if (/rate limit/i.test(msg)) return new Error('Muitas tentativas. Aguarde um instante.');
        /* o Supabase responde 'For security purposes, you can only request this
           after N seconds' quando o leitor pede e-mail demais em pouco tempo */
        if (/only request this after|security purposes|over_email_send_rate_limit/i.test(msg)) {
            return new Error('Voce pediu muitos e-mails. Tente de novo em alguns minutos.');
        }
        if (/Error sending (confirmation|recovery|email)/i.test(msg)) {
            return new Error('Nao consegui enviar o e-mail agora. Tente de novo em instantes.');
        }
        if (/fetch|network/i.test(msg)) return new Error('Sem conexão com o servidor.');
        return new Error(msg);
    }

    /* ---------- perfil (nome de exibição) ---------- */

    /* Nome padrão quando o leitor ainda não escolheu um. */
    function nomePadrao() {
        return user?.user_metadata?.nome || user?.user_metadata?.name || (user?.email || '').split('@')[0] || 'Visitante';
    }

    /* Carrega o perfil do leitor logado — cria na primeira visita. */
    async function carregarPerfil() {
        if (!client || !user) { perfil = null; return null; }

        const { data, error } = await client
            .from('perfis')
            .select('id, nome, tema, pele')
            .eq('id', user.id)
            .maybeSingle();

        if (error) {
            console.warn('[Nexora] perfil:', error.message);
            return null;
        }

        if (data) {
            perfil = data;
            /* o tema salvo na conta vale mais que o do navegador:
               assim o leitor encontra a interface como deixou em outro dispositivo */
            if (data.tema && window.Tema && typeof window.Tema.aplicarDaConta === 'function') {
                window.Tema.aplicarDaConta(data.tema);
            }
            /* a pele do universo tambem vem da conta (a do navegador e a
               mesma, mas a da conta ganha quando o leitor entra) */
            if (data.pele && window.Pele && typeof window.Pele.aplicarDaConta === 'function') {
                window.Pele.aplicarDaConta(data.pele);
            }
        } else {
            perfil = await salvarNome(nomePadrao(), true);
        }
        notificar();
        return perfil;
    }

    /* Grava o nome de exibição escolhido pelo leitor. */
    async function salvarNome(nome, silencioso) {
        if (!client || !user) return null;
        const limpo = (nome || '').trim().slice(0, 60);

        const { data, error } = await client
            .from('perfis')
            .upsert({ id: user.id, nome: limpo, tema: temaAtual(), pele: peleAtual() }, { onConflict: 'id' })
            .select('id, nome, tema, pele')
            .single();

        if (error) {
            console.warn('[Nexora] salvar nome:', error.message);
            return null;
        }
        perfil = data;

        /* espelha no metadata da conta: o nome viaja junto na sessão */
        try {
            await client.auth.updateUser({ data: { nome: limpo } });
        } catch (e) { /* só enfeite — o nome já está salvo na tabela */ }

        if (!silencioso) notificar();
        return perfil;
    }

    /* O tema escolhido pelo leitor tambem fica na conta (tabela perfis). */
    async function salvarTema(tema) {
        if (!client || !user) return null;
        const { data, error } = await client
            .from('perfis')
            .upsert({ id: user.id, nome: (perfil && perfil.nome) || '', tema: tema || 'imersivo', pele: peleAtual() }, { onConflict: 'id' })
            .select('id, nome, tema, pele')
            .single();
        if (error) {
            console.warn('[Nexora] salvar tema:', error.message);
            return null;
        }
        perfil = data;
        return perfil;
    }

    /* A pele do universo escolhida pelo leitor tambem fica na conta. */
    async function salvarPele(pele) {
        if (!client || !user) return null;
        const { data, error } = await client
            .from('perfis')
            .upsert({ id: user.id, nome: (perfil && perfil.nome) || '', tema: temaAtual(), pele: pele || 'padrao' }, { onConflict: 'id' })
            .select('id, nome, tema, pele')
            .single();
        if (error) {
            console.warn('[Nexora] salvar pele:', error.message);
            return null;
        }
        perfil = data;
        return perfil;
    }

    /* pele atual, sem depender da ordem de carregamento do pele.js */
    function peleAtual() {
        try {
            if (window.Pele && typeof window.Pele.atualPele === 'function') return window.Pele.atualPele();
        } catch (e) { /* ignora */ }
        return 'padrao';
    }

    /* tema atual, sem depender da ordem de carregamento do tema.js */
    function temaAtual() {
        try {
            if (window.Tema && typeof window.Tema.atualTema === 'function') return window.Tema.atualTema();
        } catch (e) { /* ignora */ }
        return 'imersivo';
    }

    const Perfil = {
        carregar: carregarPerfil,
        salvar: salvarNome,
        salvarTema: salvarTema,
        salvarPele: salvarPele
    };

    /* ---------- favoritos ---------- */

    const CHAVE_LOCAL = 'nexora_favoritos';

    function lerLocais() {
        try {
            return JSON.parse(localStorage.getItem(CHAVE_LOCAL) || '[]');
        } catch (e) {
            return [];
        }
    }

    function salvarLocais(lista) {
        localStorage.setItem(CHAVE_LOCAL, JSON.stringify(lista));
    }

    function normalizar(row) {
        return {
            id: row.personagem_id,
            nome: row.nome,
            descricao: row.descricao || '',
            imagem: row.imagem || ''
        };
    }

    /* Quando o usuário entra, sobe os favoritos que ele tinha no navegador. */
    async function migrarFavoritosLocais() {
        const locais = lerLocais();
        if (!locais.length || !client) return;

        for (const fav of locais) {
            const { error } = await client.from('favoritos').upsert({
                user_id: user.id,
                personagem_id: fav.id,
                nome: fav.nome,
                descricao: fav.descricao,
                imagem: fav.imagem
            }, { onConflict: 'user_id,personagem_id' });
            if (error) console.warn('[Nexora] migração do favorito:', error.message);
        }
        localStorage.removeItem(CHAVE_LOCAL);
    }

    const Favoritos = {
        async list() {
            if (client && user) {
                const { data, error } = await client
                    .from('favoritos')
                    .select('personagem_id, nome, descricao, imagem')
                    .order('created_at', { ascending: false });
                if (!error && data) return data.map(normalizar);
                if (error) console.warn('[Nexora] favoritos:', error.message);
            }
            return lerLocais();
        },

        async add(fav) {
            if (client && user) {
                const { error } = await client.from('favoritos').upsert({
                    user_id: user.id,
                    personagem_id: fav.id,
                    nome: fav.nome,
                    descricao: fav.descricao,
                    imagem: fav.imagem
                }, { onConflict: 'user_id,personagem_id' });
                if (!error) return true;
                console.warn('[Nexora] favoritar:', error.message);
            }
            const lista = lerLocais().filter(f => f.id !== fav.id);
            lista.push(fav);
            salvarLocais(lista);
            return true;
        },

        async remove(id) {
            if (client && user) {
                const { error } = await client
                    .from('favoritos')
                    .delete()
                    .eq('user_id', user.id)
                    .eq('personagem_id', id);
                if (!error) return true;
                console.warn('[Nexora] desfavoritar:', error.message);
            }
            salvarLocais(lerLocais().filter(f => f.id !== id));
            return true;
        },

        async tem(id) {
            const lista = await Favoritos.list();
            return lista.some(f => f.id === id);
        }
    };

    return { init, isConfigured, isLogged, currentUser, nomeExibido, inicial, entrar, cadastrar, sair, recuperarSenha, definirNovaSenha, onChange, Perfil, Favoritos };
})();

/* ============================================
   INTERFACE DA ÁREA DE CONTA
   ============================================ */

const ContaUI = (() => {
    /* A mesma tela de conta aparece em dois lugares:
         - o modal flutuante  (prefixo ""    → id "auth-email")
         - a aba "Minha Conta" (prefixo "conta-" → id "conta-auth-email")
       Por isso cada instância procura os elementos com um prefixo
       próprio e trabalha dentro do seu próprio bloco da página. */

    function criarConta(opcoes) {
        const P = opcoes.prefixo || '';
        const el = id => document.getElementById(P + id);
        const root = () => document.getElementById(opcoes.rootId);
        let modo = 'login';   // 'login' | 'signup'

        function mensagem(texto, tipo) {
            const box = el('auth-message');
            if (!box) return;
            box.textContent = texto || '';
            box.className = 'auth-message' + (texto ? ' visivel ' + (tipo || 'erro') : '');
        }

        function trocarModo(novo) {
            modo = novo;
            const bloco = root();
            if (bloco) {
                bloco.querySelectorAll('[data-auth-tab]').forEach(t => {
                    const ativo = t.dataset.authTab === modo;
                    t.classList.toggle('active', ativo);
                    t.setAttribute('aria-selected', ativo ? 'true' : 'false');
                });
            }
            const email = el('auth-email');
            const senha = el('auth-password');
            const submit = el('auth-submit');
            const titulo = el('auth-title');
            const sub = el('auth-subtitle');
            if (submit) submit.textContent = modo === 'signup' ? 'Criar conta' : 'Entrar';
            if (senha) senha.setAttribute('autocomplete', modo === 'signup' ? 'new-password' : 'current-password');
            if (email) email.placeholder = modo === 'signup' ? 'seu@email.com' : 'voce@email.com';
            if (titulo) titulo.textContent = modo === 'signup' ? 'Criar sua conta' : 'Acesso ao Universo';
            if (sub) sub.textContent = modo === 'signup'
                ? 'Salve seus favoritos na nuvem e leve para qualquer dispositivo.'
                : 'Entre para sincronizar seus favoritos entre os dispositivos.';
            // o nome de exibição só faz sentido no cadastro
            const campoNome = el('cadastro-nome-field');
            if (campoNome) campoNome.hidden = modo !== 'signup';
            mensagem('');
        }

        function atualizarUsuario() {
            const nome = Auth.nomeExibido();
            const email = Auth.currentUser()?.email || '';
            if (el('auth-user-name')) el('auth-user-name').textContent = nome;
            if (el('auth-user-email')) el('auth-user-email').textContent = email;
            if (el('auth-avatar')) el('auth-avatar').textContent = Auth.inicial();
            if (el('auth-logout')) el('auth-logout').textContent = 'Sair da conta';
            // o campo de nome de exibição mostra o nome atual
            const campo = el('perfil-nome');
            if (campo && document.activeElement !== campo) campo.value = nome;
        }

        /* Deixa a tela no estado certo: visitante ou leitor logado. */
        function atualizarEstado() {
            const logado = Auth.isLogged();
            const guest = el('auth-view-guest');
            const user = el('auth-view-user');
            if (guest) guest.hidden = logado;
            if (user) user.hidden = !logado;
            const aviso = el('auth-not-configured');
            if (aviso) aviso.hidden = Auth.isConfigured();
            if (logado) atualizarUsuario();
            if (opcoes.favoritosId) {
                const card = document.getElementById(opcoes.favoritosId);
                if (card) card.hidden = !logado;
            }
            if (opcoes.layoutId) {
                const layout = document.getElementById(opcoes.layoutId);
                if (layout) layout.classList.toggle('sem-favoritos', !logado);
            }
            if (window.lucide) lucide.createIcons();
        }

        async function enviar(evento) {
            evento.preventDefault();
            const email = (el('auth-email').value || '').trim();
            const senha = el('auth-password').value || '';
            const submit = el('auth-submit');

            if (!email || !senha) {
                mensagem('Preencha e-mail e senha.');
                return;
            }
            if (modo === 'signup' && senha.length < 6) {
                mensagem('A senha precisa ter pelo menos 6 caracteres.');
                return;
            }

            submit.disabled = true;
            submit.textContent = 'Aguarde...';
            mensagem('');

            try {
                if (modo === 'signup') {
                    const campo = el('cadastro-nome');
                    const novo = await Auth.cadastrar(email, senha, campo ? (campo.value || '') : '');
                    if (novo && novo.sessao) {
                        mensagem('Conta criada! Bem-vindo ao universo.', 'ok');
                        if (opcoes.fecharModal) closeModalBtn('modal-conta');
                    } else {
                        mensagem('Conta criada! Confirme seu e-mail e depois entre.', 'ok');
                    }
                } else {
                    await Auth.entrar(email, senha);
                    mensagem('Bem-vindo de volta!', 'ok');
                    if (opcoes.fecharModal) closeModalBtn('modal-conta');
                }
            } catch (err) {
                mensagem(err.message || 'Não foi possível concluir.', 'erro');
            } finally {
                submit.disabled = false;
                submit.textContent = modo === 'signup' ? 'Criar conta' : 'Entrar';
            }
        }

        /* "Esqueci minha senha": envia o link de recuperacao. */
        async function pedirRecuperacao() {
            if (modo === 'signup') trocarModo('login');
            const campo = el('auth-email');
            const email = ((campo && campo.value) || '').trim();
            if (!email) {
                mensagem('Digite seu e-mail para enviarmos o link de recuperacao.', 'erro');
                if (campo) campo.focus();
                return;
            }
            try {
                await Auth.recuperarSenha(email);
                mensagem('Enviamos o link de recuperacao para ' + email + '.', 'ok');
            } catch (err) {
                mensagem(err.message || 'Nao foi possivel enviar o e-mail.', 'erro');
            }
        }

        async function sair() {
            try {
                await Auth.sair();
                if (opcoes.fecharModal) closeModalBtn('modal-conta');
                mensagem('');
            } catch (err) {
                mensagem(err.message || 'Não foi possível sair.', 'erro');
            }
        }

        /* Salva o nome de exibição escolhido pelo leitor. */
        async function salvarPerfil(evento) {
            evento.preventDefault();
            const campo = el('perfil-nome');
            const box = el('perfil-message');
            const avisar = (texto, tipo) => {
                if (!box) return;
                box.textContent = texto;
                box.className = 'auth-message' + (texto ? ' visivel ' + (tipo || 'erro') : '');
            };
            const nome = (campo.value || '').trim();
            if (!nome) { avisar('Escreva um nome de exibição.', 'erro'); return; }
            const ok = await Auth.Perfil.salvar(nome);
            if (ok) {
                avisar('Nome salvo! Agora é assim que você aparece.', 'ok');
                atualizarUsuario();
            } else {
                avisar('Não foi possível salvar o nome.', 'erro');
            }
        }

        function init() {
            const bloco = root();
            if (bloco) {
                bloco.querySelectorAll('[data-auth-tab]').forEach(tab => {
                    tab.addEventListener('click', () => trocarModo(tab.dataset.authTab));
                });
            }
            const form = el('auth-form');
            if (form) form.addEventListener('submit', enviar);
            const esqueci = el('auth-esqueci');
            if (esqueci) esqueci.addEventListener('click', pedirRecuperacao);
            const logout = el('auth-logout');
            if (logout) logout.addEventListener('click', sair);
            const formPerfil = el('perfil-form');
            if (formPerfil) formPerfil.addEventListener('submit', salvarPerfil);
            atualizarEstado();
        }

        return { init, atualizarEstado, trocarModo };
    }

    const modal = criarConta({ prefixo: '', rootId: 'modal-conta', fecharModal: true });
    const pagina = criarConta({ prefixo: 'conta-', rootId: 'page-conta', fecharModal: false });

    function atualizarBotaoTopo() {
        const logado = Auth.isLogged();
        document.querySelectorAll('[data-account-btn]').forEach(btn => {
            if (logado) {
                btn.classList.add('is-logged');
                btn.innerHTML = '<span class="account-initial">' + Auth.inicial() + '</span>';
                btn.setAttribute('aria-label', 'Minha conta: ' + Auth.nomeExibido());
                btn.setAttribute('title', Auth.nomeExibido());
            } else {
                btn.classList.remove('is-logged');
                btn.innerHTML = '<i data-lucide="user" size="18"></i>';
                btn.setAttribute('aria-label', 'Entrar na minha conta');
                btn.setAttribute('title', 'Entrar na minha conta');
            }
        });
        if (window.lucide) lucide.createIcons();
    }

    function abrir() {
        modal.atualizarEstado();
        openModal('modal-conta');
        if (window.lucide) lucide.createIcons();
    }

    function init() {
        document.querySelectorAll('[data-account-btn]').forEach(btn => {
            btn.addEventListener('click', abrir);
        });
        modal.init();
        pagina.init();

        /* Um único ouvinte de sessão cuida de todas as telas:
           botão do topo, modal e aba "Minha Conta". */
        Auth.onChange(() => {
            atualizarBotaoTopo();
            modal.atualizarEstado();
            pagina.atualizarEstado();
            if (typeof renderizarFavoritos === 'function') {
                renderizarFavoritos();
            }
        });

        atualizarBotaoTopo();
    }

    return { init, abrir };
})();

/* ============================================
   MODAL DE NOVA SENHA
   Abre quando o leitor chega pelo link de recuperacao.
   ============================================ */

async function salvarNovaSenha(evento) {
    evento.preventDefault();
    const input = document.getElementById('nova-senha-input');
    const box = document.getElementById('nova-senha-message');
    const avisar = (texto, tipo) => {
        if (!box) return;
        box.textContent = texto || '';
        box.className = 'auth-message' + (texto ? ' visivel ' + (tipo || 'erro') : '');
    };
    const senha = ((input && input.value) || '').trim();
    if (senha.length < 6) {
        avisar('A senha precisa ter pelo menos 6 caracteres.', 'erro');
        return;
    }
    try {
        await Auth.definirNovaSenha(senha);
        avisar('Senha trocada! Ja pode entrar com a nova senha.', 'ok');
        if (input) input.value = '';
        setTimeout(() => { if (typeof closeModalBtn === 'function') closeModalBtn('modal-nova-senha'); }, 1800);
    } catch (err) {
        avisar(err.message || 'Nao foi possivel trocar a senha.', 'erro');
    }
}

window.addEventListener('nexora:recuperar-senha', () => {
    if (typeof openModal === 'function') openModal('modal-nova-senha');
    if (window.lucide) lucide.createIcons();
});

// ============================================
// BOOT
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    Auth.init();
    ContaUI.init();
    const formNova = document.getElementById('nova-senha-form');
    if (formNova) formNova.addEventListener('submit', salvarNovaSenha);
});
