/* ============================================
   NEXORA — CONFIGURAÇÃO DO SUPABASE
   ============================================

   Preencha os dois valores abaixo com os dados do seu projeto:
     Supabase > Project Settings > Data API

   1) Project URL      →  https://abcdefghijklm.supabase.co
   2) anon public key  →  começa com eyJhbGciOi...

   Enquanto estiver "COLE_AQUI..." o site continua funcionando
   normalmente: só os favoritos ficam salvos no navegador
   (localStorage) em vez de irem para a nuvem.

   ATENÇÃO: a "anon public key" é pública e pode (e deve) ficar no
   navegador. A "service_role key" NÃO pode ir aqui — ela dá acesso
   total ao banco e só deve ser usada em servidor.
   ============================================ */

/* Usa window. de propósito: um `const` no topo de um script cria só uma
   variável léxica e NÃO vira propriedade do window — o auth.js não acharia. */
window.SUPABASE_CONFIG = {
    url: "COLE_AQUI_A_URL_DO_SEU_PROJETO",
    anonKey: "COLE_AQUI_A_CHAVE_ANON"
};
