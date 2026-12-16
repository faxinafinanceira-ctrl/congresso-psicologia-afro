/**
 * Módulo de filtros instantâneos por modalidade e exportação em PDF da programação completa.
 * Coordena-se com o controle nativo de abas [role="tablist"] de assets/system.js.
 */

/**
 * Inicializa filtros por modalidade e exportação imprimível na programação.
 * @param {object} config Configuração normalizada do painel.
 */
export function initSchedule(config) {
  const section = document.getElementById('programacao');
  if (!section) return;

  const filterButtons = [...section.querySelectorAll('[data-filter]')];
  const dayTabs = [...section.querySelectorAll('[role="tab"][data-day]')];
  const statusEl = section.querySelector('[data-schedule-status]');
  const exportBtn = section.querySelector('[data-export-pdf]');

  let currentFilter = config.comportamento.filtroModalidadeInicial || 'todas';

  const applyFilter = (modality) => {
    currentFilter = modality;
    filterButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.filter === modality));
    });

    const items = [...section.querySelectorAll('.schedule-row, .schedule-item')];
    let visibleInActive = 0;
    const activePanel = section.querySelector('[role="tabpanel"]:not([hidden])');

    items.forEach((item) => {
      const match = modality === 'todas' || item.dataset.modality === modality;
      item.hidden = !match;
      if (match && activePanel && activePanel.contains(item)) {
        visibleInActive++;
      }
    });

    if (statusEl) {
      const dayLabel = section.querySelector('[role="tab"][aria-selected="true"]')?.textContent.trim() || '';
      statusEl.textContent = `${dayLabel}: ${visibleInActive} atividade(s) exibida(s) no filtro "${modality}".`;
    }
  };

  if (config.featureFlags.habilitarFiltrosProgramacao) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => applyFilter(btn.dataset.filter || 'todas'));
    });

    dayTabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => {
        window.requestAnimationFrame(() => applyFilter(currentFilter));
      });
      if (config.movimentoInteracao.habilitarSuporteTecladoSetas) {
        tab.addEventListener('keydown', (e) => {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
          e.preventDefault();
          const next = dayTabs[(idx + (e.key === 'ArrowRight' ? 1 : -1) + dayTabs.length) % dayTabs.length];
          next?.focus();
          next?.click();
        });
      }
    });

    const initialTab = dayTabs.find((t) => t.dataset.day === config.comportamento.abaProgramacaoInicial);
    if (initialTab && initialTab.getAttribute('aria-selected') !== 'true') {
      initialTab.click();
    }

    applyFilter(currentFilter);
  }

  if (exportBtn) {
    exportBtn.addEventListener('click', () => window.print());
  }
}
