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
            notificar();
        }).catch(err => console.warn('[Nexora] sessão:', err));

        client.auth.onAuthStateChange((_event, newSession) => {
            const entrou = !session && newSession;
            const saiu = session && !newSession;
            session = newSession;
            user = newSession ? newSession.user : null;
            ready = true;
            if (entrou) migrarFavoritosLocais();
            if (saiu) Favoritos.list();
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
        return user.user_metadata?.nome || user.user_metadata?.name || (user.email || '').split('@')[0] || 'Visitante';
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

    async function cadastrar(email, senha) {
        await esperarCliente();
        const { data, error } = await client.auth.signUp({ email, password: senha });
        if (error) throw traduzirErro(error);
        return data.user;
    }

    async function sair() {
        if (!client) return;
        const { error } = await client.auth.signOut();
        if (error) throw traduzirErro(error);
    }

    function traduzirErro(error) {
        const msg = (error && error.message) || 'Não foi possível concluir.';
        if (/Invalid login credentials/i.test(msg)) return new Error('E-mail ou senha incorretos.');
        if (/User already registered/i.test(msg)) return new Error('Esse e-mail já tem conta. Tente entrar.');
        if (/Password should be at least/i.test(msg)) return new Error('A senha precisa ter pelo menos 6 caracteres.');
        if (/Email not confirmed/i.test(msg)) return new Error('Confirme seu e-mail antes de entrar.');
        if (/rate limit/i.test(msg)) return new Error('Muitas tentativas. Aguarde um instante.');
        if (/fetch|network/i.test(msg)) return new Error('Sem conexão com o servidor.');
        return new Error(msg);
    }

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

    return { init, isConfigured, isLogged, currentUser, nomeExibido, inicial, entrar, cadastrar, sair, onChange, Favoritos };
})();

/* ============================================
   INTERFACE DA ÁREA DE CONTA
   ============================================ */

const ContaUI = (() => {
    let modo = 'login';   // 'login' | 'signup'

    function el(id) { return document.getElementById(id); }

    function mensagem(texto, tipo) {
        const box = el('auth-message');
        if (!box) return;
        box.textContent = texto || '';
        box.className = 'auth-message' + (texto ? ' visivel ' + (tipo || 'erro') : '');
    }

    function trocarModo(novo) {
        modo = novo;
        document.querySelectorAll('.auth-tab').forEach(t => {
            t.classList.toggle('active', t.dataset.authTab === modo);
        });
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
        mensagem('');
    }

    function abrir() {
        const logado = Auth.isLogged();
        el('auth-view-guest').hidden = logado;
        el('auth-view-user').hidden = !logado;
        const aviso = el('auth-not-configured');
        if (aviso) aviso.hidden = Auth.isConfigured();
        if (logado) atualizarUsuario();
        openModal('modal-conta');
        if (window.lucide) lucide.createIcons();
    }

    function atualizarUsuario() {
        const nome = Auth.nomeExibido();
        const email = Auth.currentUser()?.email || '';
        if (el('auth-user-name')) el('auth-user-name').textContent = nome;
        if (el('auth-user-email')) el('auth-user-email').textContent = email;
        if (el('auth-avatar')) el('auth-avatar').textContent = Auth.inicial();
        if (el('auth-logout')) el('auth-logout').textContent = 'Sair da conta';
    }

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
                const user = await Auth.cadastrar(email, senha);
                if (user && user.email && !user.confirmed_at && user.identities) {
                    mensagem('Conta criada! Confirme seu e-mail e depois entre.', 'ok');
                } else {
                    mensagem('Conta criada! Bem-vindo ao universo.', 'ok');
                    closeModalBtn('modal-conta');
                }
            } else {
                await Auth.entrar(email, senha);
                mensagem('Bem-vindo de volta!', 'ok');
                closeModalBtn('modal-conta');
            }
        } catch (err) {
            mensagem(err.message || 'Não foi possível concluir.', 'erro');
        } finally {
            submit.disabled = false;
            submit.textContent = modo === 'signup' ? 'Criar conta' : 'Entrar';
        }
    }

    async function sair() {
        try {
            await Auth.sair();
            closeModalBtn('modal-conta');
            mensagem('');
        } catch (err) {
            mensagem(err.message || 'Não foi possível sair.', 'erro');
        }
    }

    function init() {
        document.querySelectorAll('[data-account-btn]').forEach(btn => {
            btn.addEventListener('click', abrir);
        });
        document.querySelectorAll('.auth-tab').forEach(tab => {
            tab.addEventListener('click', () => trocarModo(tab.dataset.authTab));
        });
        const form = el('auth-form');
        if (form) form.addEventListener('submit', enviar);
        const logout = el('auth-logout');
        if (logout) logout.addEventListener('click', sair);

        Auth.onChange(() => {
            atualizarBotaoTopo();
            if (!el('auth-view-guest').hidden && Auth.isLogged()) {
                el('auth-view-guest').hidden = true;
                el('auth-view-user').hidden = false;
                atualizarUsuario();
            }
            if (typeof renderizarFavoritos === 'function') renderizarFavoritos();
        });

        atualizarBotaoTopo();
    }

    return { init, abrir };
})();

// ============================================
// BOOT
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    Auth.init();
    ContaUI.init();
});
