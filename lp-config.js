/**
 * PARCERO — Configuração Centralizada da Landing Page
 *
 * Centraliza URLs, parâmetros do produto e decisões comerciais/institucionais.
 * Itens marcados como PENDENTE devem ser confirmados pelo Junior antes da publicação.
 * Quando preenchidos aqui, a LP e as páginas legais passam a exibi-los automaticamente.
 */
window.PARCERO_LP_CONFIG = Object.freeze({
  // ─── Domínios e URLs ──────────────────────────────────────────────────────
  // Valor atual em produção na Vercel.
  // PENDENTE: confirmar domínio oficial definitivo da LP.
  dominioLp: 'https://parcero-teal.vercel.app',

  // Valor atual do projeto parcero-mvp na Vercel.
  // PENDENTE: confirmar domínio oficial definitivo do MVP.
  dominioMvp: 'https://parcero-mvp.vercel.app',

  // ─── Produto e Preço (verdades confirmadas) ───────────────────────────────
  precoMensalTexto: 'R$ 89,90',
  limiteVagasFundadora: 50,

  // ─── Decisões pendentes da Turma Fundadora (NÃO inventar) ─────────────────
  // PENDENTE: cidade/região oficial da primeira turma (ex.: 'Sorocaba / SP').
  // Enquanto null, a LP informa que o lançamento ocorre uma cidade/região por vez.
  primeiraTurmaRegiao: null,

  // PENDENTE: condição especial exata do membro fundador e por quanto tempo vale.
  // Não prometer acesso vitalício sem aprovação explícita.
  // Enquanto null, a LP informa que a condição será confirmada aos selecionados.
  condicaoFundador: null,

  // PENDENTE: prazo final das candidaturas (ex.: '31 de outubro de 2026').
  prazoCandidaturas: null,

  // PENDENTE: número real de vagas restantes, se desejar exibir (número inteiro ou null).
  vagasRestantesReais: null,

  // ─── Contato e Institucional (NÃO inventar) ───────────────────────────────
  // PENDENTE: e-mail oficial de contato/suporte (ex.: 'contato@dominio.com.br').
  contatoEmail: null,

  // PENDENTE: WhatsApp oficial de contato/suporte em dígitos com DDI (ex.: '5511999999999')
  // e formato exibido (ex.: '(11) 99999-9999').
  contatoWhatsappNumero: null,
  contatoWhatsappExibicao: null,

  // PENDENTE: razão social e CNPJ responsáveis, caso deseje exibir no rodapé e termos.
  razaoSocial: null,
  cnpj: null,

  // ─── Integração pública Supabase (apenas chave ANON, nunca service_role) ─
  supabaseUrl: 'https://gstqpyhzeadphyogcqbs.supabase.co',
  supabaseAnonKey:
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdzdHFweWh6ZWFkcGh5b2djcWJzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODkzMTcxNDQsImV4cCI6MjEwNDg5MzE0NH0.PMf2oDFRvxQE59ct8Gbjv8_uFQiinFiCOzCRUSz_DmA',

  // ─── Anti-spam (lado cliente) ─────────────────────────────────────────────
  minSubmitDelayMs: 2000,
  submitCooldownMs: 60000,
});
