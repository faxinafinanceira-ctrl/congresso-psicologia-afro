/**
 * Módulo de Palestrantes e Facilitadores:
 * exibe as minibiografias e detalhes institucionais em janela modal acessível
 * a partir dos cartões em silhueta de ogiva sagrada.
 */

import { openModal } from './modal.js';

const SPEAKERS_DATA = {
  maylla: {
    eyebrow: 'Idealização e Conferência Magna · Axé e Ancestralidade',
    title: 'Profa. Dra. Maylla Monnik R. de S. Chaveiro',
    paragraphs: [
      'Idealizadora e coordenadora do I Congresso Internacional de Psicologia Africana, Afrodiaspórica e Afro-Indígena. Doutora pela Universidade Federal de Santa Catarina (UFSC), Mestra e Psicóloga pela Universidade Federal de Mato Grosso do Sul (UFMS).',
      'Tema no Congresso: Conferência Magna — Clínica Afrocentrada e Metodologias de Ori-entação, integrando a pesquisa de doutorado sobre estética capilar crespa e epistemologias de terreiro.',
      'Links acadêmicos (Lattes e redes oficiais) e retrato fotográfico oficial serão adicionados conforme fornecimento pela organização.'
    ]
  },
  wade: {
    eyebrow: 'Conferência Internacional · Ancestralidade',
    title: 'Prof. Dr. Wade Nobles (EUA)',
    paragraphs: [
      'PhD, fundador da Association of Black Psychologists (ABPSy) e Professor Emérito da San Francisco State University.',
      'Tema no Congresso: Conferência Internacional — Sakhu Sheti e a Restauração da Mente Africana, resgatando o berço filosófico kemético para a prática psicológica contemporânea.',
      'Retrato fotográfico oficial e perfil bibliográfico completo aguardam envio pela comissão organizadora.'
    ]
  },
  janja: {
    eyebrow: 'Mesa Temática e Vivência Cultural · Afeto e Axé',
    title: 'Mestra Rosângela Janja Costa Araújo',
    paragraphs: [
      'Doutora em Educação, Mestra de Capoeira Angola e pesquisadora das matrizes culturais afro-brasileiras.',
      'Tema no Congresso: Mesa e Vivência — Corporeidade, Dança e Dança Ancestral como Cura, além da vivência cultural de Capoeira Angola e Memória de Terreiro.',
      'Retrato fotográfico oficial e referências complementares aguardam envio pela organização.'
    ]
  },
  ialorixa: {
    eyebrow: 'Saberes de Terreiro · Ancestralidade',
    title: 'Liderança Tradicional de Terreiro (Ialorixá)',
    paragraphs: [
      'Representante de Comunidade Tradicional de Terreiro Nagô-Jêje.',
      'Tema no Congresso: Mesa Temática — O Sagrado de Terreiro e o Cuidado com o Orí, dialogando sobre acolhimento comunitário, oralidade e enfrentamento ao racismo religioso.',
      'Identificação nominal definitiva e retrato oficial aguardam confirmação da programação pela comissão organizadora.'
    ]
  },
  indigena: {
    eyebrow: 'Povos Originários · Transgressão',
    title: 'Liderança Indígena de Saúde Coletiva',
    paragraphs: [
      'Liderança e pesquisadora dos Povos Originários dedicada à saúde coletiva e defesa territorial.',
      'Tema no Congresso: Mesa Temática — Cosmopercepções Originárias e Defesa da Vida, tecendo alianças afro-indígenas pela soberania dos corpos e territórios.',
      'Identificação nominal definitiva e retrato oficial aguardam confirmação pela comissão organizadora.'
    ]
  }
};

/**
 * Inicializa os gatilhos de abertura de minibiografia nos cartões dos palestrantes.
 * @param {object} config Configuração normalizada do painel.
 */
export function initSpeakers(config) {
  const section = document.getElementById('palestrantes');
  if (!section) return;

  const bioCap = Math.max(80, Number(config.dimensoesLimites.limiteResumoBioCaracteres) || 190);
  section.querySelectorAll('.speaker-card__topic').forEach((el) => {
    const raw = (el.textContent || '').trim();
    if (raw.length > bioCap) {
      el.textContent = `${raw.slice(0, bioCap - 1).trimEnd()}…`;
    }
  });

  if (!config.featureFlags.habilitarModaisPalestrantes) {
    section.querySelectorAll('[data-speaker-btn]').forEach((btn) => {
      btn.hidden = true;
    });
    return;
  }

  section.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-speaker-btn]');
    if (!trigger) return;
    const data = SPEAKERS_DATA[trigger.dataset.speakerBtn];
    if (!data) return;
    openModal({ ...data, trigger });
  });
}
