/**
 * Carregador centralizado da configuração externa (config/panel.config.JSON).
 * Lê parâmetros comportamentais, dimensões, tempos de animação e feature flags,
 * aplicando variáveis CSS não-identitárias no elemento raiz sem alterar cores ou tipografia.
 */

const CONFIG_URL = 'config/panel.config.JSON';

/** Espelho seguro usado apenas se o ambiente bloquear leitura via fetch (ex.: abertura direta em file://). */
const FALLBACK_CONFIG = {
  animacoes: {
    pulsoAxeIntervaloMs: { valor: 4000 },
    revelacaoCircularDuracaoMs: { valor: 650 },
    frisoAbpnAtrasoPassoMs: { valor: 70 },
    ondulacaoKenteDuracaoMs: { valor: 1200 },
    transicaoGaleriaMs: { valor: 380 },
    transicaoModalMs: { valor: 220 },
    transicaoAcordeaoFaqMs: { valor: 200 }
  },
  dimensoesLimites: {
    larguraMaximaConteudoPx: { valor: 1400 },
    larguraLeituraMaxCh: { valor: 62 },
    larguraMaximaModalPx: { valor: 800 },
    respiroCabecalhoSecaoPx: { valor: 60 },
    respiroCardsGradePx: { valor: 30 },
    limiteResumoBioCaracteres: { valor: 190 },
    maximoColunasPalestrantesDesktop: { valor: 3 }
  },
  movimentoInteracao: {
    limiarIntersecaoFriso: { valor: 0.25 },
    elevacaoCardHoverPx: { valor: 2 },
    escalaZoomFotoHover: { valor: 1.03 },
    deslocamentoSetaHoverPx: { valor: 3 },
    habilitarSuporteTecladoSetas: { valor: true },
    fecharModalComEsc: { valor: true }
  },
  comportamento: {
    dataAlvoContagemIso: { valor: '2027-03-18T08:30:00-03:00' },
    atualizacaoContagemMs: { valor: 1000 },
    abaProgramacaoInicial: { valor: '2027-03-18' },
    filtroModalidadeInicial: { valor: 'todas' },
    pontoCampusInicialId: { valor: 'auditorio-central' },
    slideGaleriaInicial: { valor: 0 },
    duracaoLembreteIcsHoras: { valor: 10 },
    lembreteAntecedenciaMinutosIcs: { valor: 1440 },
    endpointInscricao: { valor: '' },
    endpointLembreteAgenda: { valor: '' },
    atrasoStatusEnvioMs: { valor: 300 },
    permitirMultiplosFaqAbertos: { valor: false }
  },
  featureFlags: {
    habilitarContagemRegressiva: { valor: true },
    habilitarFrisoAbpn: { valor: true },
    habilitarPulsacaoAxe: { valor: true },
    habilitarMapaInterativoUem: { valor: true },
    habilitarHotspotsOri: { valor: true },
    habilitarGaleriaVisual: { valor: true },
    habilitarFiltrosProgramacao: { valor: true },
    habilitarSaveTheDate: { valor: true },
    habilitarFormularioInscricao: { valor: true },
    habilitarModaisPalestrantes: { valor: true },
    habilitarAcordeaoFaq: { valor: true }
  }
};

function mergeConfig(base, incoming) {
  const result = {};
  for (const section of Object.keys(base)) {
    result[section] = {};
    const incSec = incoming && typeof incoming[section] === 'object' ? incoming[section] : {};
    for (const key of Object.keys(base[section])) {
      const incEntry = incSec[key];
      const val = incEntry && Object.prototype.hasOwnProperty.call(incEntry, 'valor')
        ? incEntry.valor
        : base[section][key].valor;
      result[section][key] = val;
    }
  }
  return result;
}

function applyBehavioralCssVars(cfg) {
  const root = document.documentElement;
  root.style.setProperty('--cfg-axe-pulse-ms', `${cfg.animacoes.pulsoAxeIntervaloMs}ms`);
  root.style.setProperty('--cfg-reveal-ms', `${cfg.animacoes.revelacaoCircularDuracaoMs}ms`);
  root.style.setProperty('--cfg-kente-ms', `${cfg.animacoes.ondulacaoKenteDuracaoMs}ms`);
  root.style.setProperty('--cfg-gallery-ms', `${cfg.animacoes.transicaoGaleriaMs}ms`);
  root.style.setProperty('--cfg-modal-ms', `${cfg.animacoes.transicaoModalMs}ms`);
  root.style.setProperty('--cfg-faq-ms', `${cfg.animacoes.transicaoAcordeaoFaqMs}ms`);
  root.style.setProperty('--cfg-container-w', `${cfg.dimensoesLimites.larguraMaximaConteudoPx}px`);
  root.style.setProperty('--cfg-measure-ch', `${cfg.dimensoesLimites.larguraLeituraMaxCh}ch`);
  root.style.setProperty('--cfg-section-gap', `${cfg.dimensoesLimites.respiroCabecalhoSecaoPx}px`);
  root.style.setProperty('--cfg-grid-gap', `${cfg.dimensoesLimites.respiroCardsGradePx}px`);
  root.style.setProperty('--cfg-modal-max-w', `${cfg.dimensoesLimites.larguraMaximaModalPx}px`);
  root.style.setProperty('--cfg-speaker-cols', `${cfg.dimensoesLimites.maximoColunasPalestrantesDesktop}`);
  root.style.setProperty('--cfg-hover-lift', `-${cfg.movimentoInteracao.elevacaoCardHoverPx}px`);
  root.style.setProperty('--cfg-photo-zoom', `${cfg.movimentoInteracao.escalaZoomFotoHover}`);
  root.style.setProperty('--cfg-arrow-shift', `${cfg.movimentoInteracao.deslocamentoSetaHoverPx}px`);
}

let cachedPromise = null;

/**
 * Carrega e normaliza os parâmetros de config/panel.config.JSON.
 * @returns {Promise<Record<string, Record<string, unknown>>>}
 */
export function loadPanelConfig() {
  if (cachedPromise) return cachedPromise;
  cachedPromise = (async () => {
    let raw = null;
    try {
      const res = await fetch(CONFIG_URL, { cache: 'no-store' });
      if (res.ok) raw = await res.json();
    } catch {
      // fallback seguro em ambientes offline ou file://
    }
    const cfg = mergeConfig(FALLBACK_CONFIG, raw);
    applyBehavioralCssVars(cfg);
    return cfg;
  })();
  return cachedPromise;
}

/** Retorna verdadeiro quando o usuário solicitou redução de movimento no sistema. */
export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
