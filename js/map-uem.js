/**
 * Módulo interativo do território da UEM (Câmpus Sede — Maringá/PR)
 * com marcadores em formato de concha de búzio para os espaços do congresso.
 */

const CAMPUS_POINTS = {
  'auditorio-central': {
    badge: 'Plenárias e Abertura',
    title: 'Auditório Central da UEM',
    desc: 'Recebe a Sessão Solene de Abertura, a Conferência Magna, a Plenária de Encerramento e o Café com Sabores de Terreiro, com rampas niveladas e interpretação integral em Libras.'
  },
  'blocos-psicologia': {
    badge: 'Rodas e Mesas',
    title: 'Blocos Didáticos de Psicologia',
    desc: 'Sedia as mesas redondas temáticas, oficinas práticas de escrevivência e Pretuguês, sessões de comunicações orais e salas de redução sensorial.'
  },
  'bosques-terreiro': {
    badge: 'Acolhimento Ancestral',
    title: 'Tenda de Terreiro nos Bosques da UEM',
    desc: 'Espaço ao ar livre dedicado às rodas de conversa de terreiro, vivências de Capoeira Angola, dança ancestral e convivência comunitária.'
  },
  'feira-economia': {
    badge: 'Saberes e Economia Negra',
    title: 'Feira de Economia Negra e Saberes',
    desc: 'Território de autonomia afrocentrada reunindo produções literárias, artesanato, culinária tradicional e trocas entre coletivos e comunidades.'
  }
};

/**
 * Inicializa a seleção interativa dos marcadores de búzios no mapa do câmpus.
 * @param {object} config Configuração normalizada do painel.
 */
export function initCampusMap(config) {
  const root = document.querySelector('[data-campus-map]');
  if (!root || !config.featureFlags.habilitarMapaInterativoUem) return;

  const markers = [...root.querySelectorAll('[data-campus-point]')];
  const badgeEl = root.querySelector('[data-campus-badge]');
  const titleEl = root.querySelector('[data-campus-title]');
  const descEl = root.querySelector('[data-campus-desc]');

  const selectPoint = (pointId) => {
    const info = CAMPUS_POINTS[pointId];
    if (!info) return;
    markers.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.campusPoint === pointId));
    });
    if (badgeEl) badgeEl.textContent = info.badge;
    if (titleEl) titleEl.textContent = info.title;
    if (descEl) descEl.textContent = info.desc;
  };

  root.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-campus-point]');
    if (!btn) return;
    selectPoint(btn.dataset.campusPoint);
  });

  selectPoint(config.comportamento.pontoCampusInicialId || 'auditorio-central');
}
