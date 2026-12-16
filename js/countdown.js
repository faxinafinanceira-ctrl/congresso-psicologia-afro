/**
 * Módulo de contagem regressiva suave até a abertura oficial em 18 de março de 2027 na UEM.
 * Consome data alvo, intervalo de atualização e flag de ativação via panel.config.JSON.
 */

import { prefersReducedMotion } from './config-loader.js';

/**
 * Inicializa a contagem regressiva no Hero com botão de pausa acessível (WCAG 2.2.2).
 * @param {object} config Configuração normalizada do painel.
 */
export function initCountdown(config) {
  const host = document.getElementById('hero-countdown');
  if (!host) return;

  if (!config.featureFlags.habilitarContagemRegressiva) {
    host.hidden = true;
    return;
  }

  const daysEl = host.querySelector('[data-cd="days"]');
  const hoursEl = host.querySelector('[data-cd="hours"]');
  const minsEl = host.querySelector('[data-cd="mins"]');
  const secsEl = host.querySelector('[data-cd="secs"]');
  const pauseBtn = host.querySelector('[data-countdown-pause]');

  const targetTs = Date.parse(config.comportamento.dataAlvoContagemIso);
  if (Number.isNaN(targetTs)) return;

  const pad = (n) => String(Math.max(0, n)).padStart(2, '0');

  const render = () => {
    const diff = Math.max(0, targetTs - Date.now());
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);

    if (daysEl) daysEl.textContent = String(days);
    if (hoursEl) hoursEl.textContent = pad(hours);
    if (minsEl) minsEl.textContent = pad(mins);
    if (secsEl) secsEl.textContent = pad(secs);
  };

  render();

  let paused = prefersReducedMotion();
  let timerId = null;

  const pauseIcon = host.querySelector('[data-cd-icon="pause"]');
  const playIcon = host.querySelector('[data-cd-icon="play"]');

  const syncUi = () => {
    if (!pauseBtn) return;
    pauseBtn.setAttribute('aria-pressed', String(paused));
    if (pauseIcon) pauseIcon.hidden = paused;
    if (playIcon) playIcon.hidden = !paused;
    pauseBtn.setAttribute(
      'aria-label',
      paused ? 'Retomar contagem regressiva (play)' : 'Pausar atualização da contagem regressiva (pause)'
    );
  };

  const start = () => {
    stop();
    if (paused) return;
    const interval = Math.max(250, Number(config.comportamento.atualizacaoContagemMs) || 1000);
    timerId = window.setInterval(render, interval);
  };

  const stop = () => {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  };

  syncUi();
  start();

  if (pauseBtn) {
    if (prefersReducedMotion()) {
      pauseBtn.hidden = true;
    } else {
      pauseBtn.addEventListener('click', () => {
        paused = !paused;
        syncUi();
        if (paused) stop();
        else {
          render();
          start();
        }
      });
    }
  }
}
