/**
 * Módulo interativo do Infográfico dos Mistérios do Orí (Figura 1).
 * Utiliza delegação de eventos para manter os hotspots funcionais mesmo durante o modo sticky de pinned-chapters.
 */

import { openModal } from './modal.js';

const HOTSPOTS_ORI = {
  ankh: {
    eyebrow: 'Semiótica Kemet · Sakhu Sheti',
    title: 'Friso Medu Neter e Símbolos Ankh',
    paragraphs: [
      'O friso superior com hieróglifos Medu Neter e símbolos Ankh remete ao berço civilizatório de Kemet (Egito Antigo), reivindicando a autoria africana da filosofia e da ciência da psique (Sakhu Sheti).',
      'O Ankh simboliza a vida eterna, o sopro vital e a cura espiritual que fundamentam as psicologias afrocentradas.'
    ]
  },
  abobada: {
    eyebrow: 'Portal do Retorno · #732029',
    title: 'Abóbada Sagrada em Vinho Terracota',
    paragraphs: [
      'A estrutura em arco acolhe e simboliza o útero matricial e o Portal do Retorno, espaço seguro onde a dor do racismo é desfeita e transmutada em potência de vida.',
      'Essa geometria em ogiva sagrada também inspira o recorte dos cartões dos palestrantes na página.'
    ]
  },
  passaro: {
    eyebrow: 'Cosmopercepção Yorubá · Iyami / Orí Tutu',
    title: 'Pássaro Sagrado sobre o Orí',
    paragraphs: [
      'A ave sagrada pousada no topo da cabeça representa a mente apaziguada (Orí Tutu), a intuição desperta e o axé feminino ancestral que orienta o equilíbrio psíquico.'
    ]
  },
  fila: {
    eyebrow: 'Clínica Afrocentrada · Ori-entação',
    title: 'Orí Coroado com Filá de Contas Brancas',
    paragraphs: [
      'No pensamento nagô e yorubá, o Orí é a divindade interna que guia o destino individual e coletivo.',
      'Coberto pelo filá com chorão de contas brancas, o Orí resguarda a interioridade, o olhar místico e a soberania mental diante do epistemicídio.'
    ]
  },
  opaxoro: {
    eyebrow: 'Ética e Criação · Oxalá',
    title: 'Opaxorô de Oxalá',
    paragraphs: [
      'O cetro ritual com três cúpulas e búzios pendentes corporifica a paciência ancestral ("devagar se vai ao longe"), a ética do cuidado e a criação sustentada pelo tempo circular.'
    ]
  },
  buzios: {
    eyebrow: 'Prosperidade e Cura · Cauris e Ossaim',
    title: 'Búzios Sagrados e Folhas Ewé',
    paragraphs: [
      'Os búzios (cauris) evocam a comunicação oracular e a prosperidade afrocentrada; as folhas (Ewé) simbolizam a medicina vegetal de Ossaim e a cura comunitária pela terra.'
    ]
  }
};

/**
 * Inicializa os pontos clicáveis da Figura 1 no espaço visual da galeria.
 * @param {object} config Configuração normalizada do painel.
 */
export function initOriHotspots(config) {
  const section = document.getElementById('galeria');
  if (!section) return;

  if (!config.featureFlags.habilitarGaleriaVisual) {
    section.hidden = true;
    return;
  }

  const initialSlide = Number(config.comportamento.slideGaleriaInicial) || 0;
  const steps = [...section.querySelectorAll('.mo-pc__step')];
  if (steps.length > 0 && initialSlide >= 0 && initialSlide < steps.length) {
    steps.forEach((step, idx) => step.classList.toggle('is-active', idx === initialSlide));
  }

  if (!config.featureFlags.habilitarHotspotsOri) {
    section.querySelectorAll('[data-hotspot]').forEach((btn) => {
      btn.hidden = true;
    });
    return;
  }

  // Delegação no contêiner inteiro porque pinned-chapters move .mo-pc__visual entre slots
  section.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-hotspot]');
    if (!trigger) return;
    const item = HOTSPOTS_ORI[trigger.dataset.hotspot];
    if (!item) return;
    openModal({ ...item, trigger });
  });

  if (config.movimentoInteracao.habilitarSuporteTecladoSetas) {
    section.addEventListener('keydown', (event) => {
      const btn = event.target.closest('[data-hotspot]');
      if (!btn || (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft')) return;
      const pins = [...section.querySelectorAll('[data-hotspot]:not([hidden])')];
      const idx = pins.indexOf(btn);
      if (idx < 0 || pins.length < 2) return;
      event.preventDefault();
      pins[(idx + (event.key === 'ArrowRight' ? 1 : -1) + pins.length) % pins.length].focus();
    });
  }
}
