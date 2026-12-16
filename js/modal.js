/**
 * Controlador compartilhado de modal acessível (diálogo WCAG 2.1).
 * Utilizado pelos hotspots semióticos do Orí e pelas minibiografias dos palestrantes.
 */

let openerEl = null;
let initialized = false;

function getRefs() {
  return {
    backdrop: document.getElementById('modal-backdrop'),
    dialog: document.querySelector('#modal-backdrop .modal-dialog'),
    eyebrow: document.getElementById('modal-eyebrow'),
    title: document.getElementById('modal-title'),
    body: document.getElementById('modal-body')
  };
}

/**
 * Inicializa eventos de fechamento por clique no fundo, botão fechar ou tecla Escape.
 * @param {object} config Configuração normalizada do painel.
 */
export function initModal(config) {
  if (initialized) return;
  const { backdrop } = getRefs();
  if (!backdrop) return;
  initialized = true;

  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop || event.target.closest('[data-modal-close]')) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && config.movimentoInteracao.fecharModalComEsc && !backdrop.hidden) {
      closeModal();
    }
  });
}

/**
 * Abre a janela modal com cabeçalho e parágrafos informados.
 * @param {{ eyebrow: string, title: string, paragraphs: string[], trigger?: HTMLElement | null }} payload
 */
export function openModal({ eyebrow, title, paragraphs, trigger = null }) {
  const { backdrop, dialog, eyebrow: eyebrowEl, title: titleEl, body } = getRefs();
  if (!backdrop || !dialog || !titleEl || !body) return;

  openerEl = trigger || document.activeElement;
  if (eyebrowEl) eyebrowEl.textContent = eyebrow || '';
  titleEl.textContent = title || '';

  body.innerHTML = '';
  for (const text of paragraphs) {
    const p = document.createElement('p');
    p.textContent = text;
    body.append(p);
  }

  backdrop.hidden = false;
  document.body.style.overflow = 'hidden';
  dialog.focus();
}

/** Fecha a janela modal ativa e restaura o foco para o elemento de origem. */
export function closeModal() {
  const { backdrop } = getRefs();
  if (!backdrop || backdrop.hidden) return;
  backdrop.hidden = true;
  document.body.style.overflow = '';
  if (openerEl && typeof openerEl.focus === 'function') {
    openerEl.focus();
  }
  openerEl = null;
}
