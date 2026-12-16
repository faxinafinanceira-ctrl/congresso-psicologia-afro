/**
 * Módulo do Acordeão Interativo de Perguntas Frequentes (FAQ) com contraste AAA.
 */

/**
 * Inicializa o acordeão acessível de perguntas frequentes conforme flags de configuração.
 * @param {object} config Configuração normalizada do painel.
 */
export function initFaqAccordion(config) {
  const container = document.querySelector('[data-faq-accordion]');
  if (!container) return;

  const triggers = [...container.querySelectorAll('.faq-item__trigger')];
  if (!triggers.length) return;

  const setExpanded = (btn, open) => {
    const panelId = btn.getAttribute('aria-controls');
    const panel = panelId ? document.getElementById(panelId) : null;
    btn.setAttribute('aria-expanded', String(open));
    if (panel) panel.hidden = !open;
  };

  // Quando a flag está desligada, mantém todas as respostas abertas para leitura direta
  if (!config.featureFlags.habilitarAcordeaoFaq) {
    triggers.forEach((btn) => setExpanded(btn, true));
    return;
  }

  const allowMultiple = Boolean(config.comportamento.permitirMultiplosFaqAbertos);

  triggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextState = btn.getAttribute('aria-expanded') !== 'true';
      if (!allowMultiple && nextState) {
        triggers.forEach((other) => {
          if (other !== btn) setExpanded(other, false);
        });
      }
      setExpanded(btn, nextState);
    });
  });
}
