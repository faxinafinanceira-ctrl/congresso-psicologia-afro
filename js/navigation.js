/**
 * Módulo de navegação âncora, marcação da seção atual e ativação simbólica do friso da ABPN.
 */

import { prefersReducedMotion } from './config-loader.js';

/**
 * Inicializa rastreamento da seção ativa na barra fixa e preenchimento dourado do friso ABPN.
 * @param {object} config Configuração normalizada do painel.
 */
export function initNavigation(config) {
  initSectionTracking();
  initAbpnFriezes(config);
  initPulseFlag(config);
}

function initSectionTracking() {
  const links = [...document.querySelectorAll('.nav__links a[href^="#"]')];
  if (!links.length || !('IntersectionObserver' in window)) return;

  const targets = links
    .map((link) => {
      const id = link.getAttribute('href')?.slice(1);
      const section = id ? document.getElementById(id) : null;
      return section ? { link, section } : null;
    })
    .filter(Boolean);

  if (!targets.length) return;

  const setActive = (activeLink) => {
    links.forEach((l) => l.removeAttribute('aria-current'));
    if (activeLink) activeLink.setAttribute('aria-current', 'page');
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const match = targets.find((t) => t.section === visible.target);
      if (match) setActive(match.link);
    },
    { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.4] }
  );

  targets.forEach((t) => observer.observe(t.section));
}

function initAbpnFriezes(config) {
  const friezes = [...document.querySelectorAll('[data-abpn-frieze]')];
  if (!friezes.length) return;

  const stepMs = Number(config.animacoes.frisoAbpnAtrasoPassoMs) || 70;
  friezes.forEach((frieze) => {
    frieze.querySelectorAll('.abpn-tri').forEach((tri, idx) => {
      tri.style.setProperty('--tri-delay', `${idx * stepMs}ms`);
    });
  });

  if (!config.featureFlags.habilitarFrisoAbpn || prefersReducedMotion() || !('IntersectionObserver' in window)) {
    friezes.forEach((f) => f.classList.add('is-lit'));
    return;
  }

  const threshold = Number(config.movimentoInteracao.limiarIntersecaoFriso) || 0.25;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-lit');
        }
      });
    },
    { threshold }
  );

  friezes.forEach((f) => observer.observe(f));
}

function initPulseFlag(config) {
  if (!config.featureFlags.habilitarPulsacaoAxe || prefersReducedMotion()) {
    document.querySelectorAll('.btn--axe-pulse').forEach((btn) => btn.classList.remove('btn--axe-pulse'));
  }
}
