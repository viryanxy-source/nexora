/* ============================================
   NEXORA — CONFIGURAÇÃO DO SUPABASE
   ============================================

   Projeto: luuwxjxwwkgbunfxqxiy
   Preencha com os dados do seu projeto:
     Supabase > Project Settings > Data API

   1) Project URL      →  https://abcdefghijklm.supabase.co
   2) publishable key  →  sb_publishable_...  (ou a "anon public key" antiga, que
                          começa com eyJhbGciOi...)

   ATENÇÃO: a chave pública é pública e pode (e deve) ficar no navegador.
   A "secret key" (sb_secret_...) e a "service_role key" NÃO podem ir aqui —
   elas dão acesso total ao banco e só devem ser usadas em servidor.
   ============================================ */

/* Usa window. de propósito: um `const` no topo de um script cria só uma
   variável léxica e NÃO vira propriedade do window — o auth.js não acharia. */
window.SUPABASE_CONFIG = {
    url: "https://luuwxjxwwkgbunfxqxiy.supabase.co",
    anonKey: "sb_publishable_54UJHEk3mEuH2ipN2qqGfA_njYL5v0G",
    /* Endereco do site no Supabase (Authentication > URL Configuration).
       E o destino dos e-mails de confirmacao e de recuperacao de senha. */
    siteUrl: "https://viryanxy-source.github.io/nexora/"
};
