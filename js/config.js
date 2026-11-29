/* ============================================
   NEXORA — CONFIGURAÇÃO
   Preencha com os dados do seu projeto Supabase:
   Supabase > Project Settings > Data API
   ============================================

   ATENÇÃO: a "anon public key" é pública e pode (e deve) ficar no navegador.
   A "service_role key" NÃO pode ir aqui — ela dá acesso total ao banco.
   ============================================ */

/* Usa window. de propósito: um `const` no topo de um script cria só uma
   variável léxica e NÃO vira propriedade do window — o auth.js não acharia. */
window.SUPABASE_CONFIG = {
    url: "COLE_AQUI_A_URL_DO_SEU_PROJETO",
    anonKey: "COLE_AQUI_A_CHAVE_ANON"
};
