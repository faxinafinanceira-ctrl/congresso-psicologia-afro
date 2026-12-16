/**
 * Módulo de Inscrições Gratuitas:
 * integra o endpoint de envio configurado via panel.config.JSON e preserva
 * o acolhimento de nome social, autodeclaração étnico-racial e acessibilidade.
 */

/**
 * Inicializa ajustes comportamentais do formulário de inscrição gratuita.
 * A validação de campos e envio real via data-endpoint seguem o fluxo nativo de assets/system.js.
 * @param {object} config Configuração normalizada do painel.
 */
export function initRegistration(config) {
  const form = document.getElementById('registration-form');
  if (!form) return;

  if (!config.featureFlags.habilitarFormularioInscricao) {
    form.hidden = true;
    return;
  }

  const endpoint = String(config.comportamento.endpointInscricao || '').trim();
  const feedbackDelay = Math.max(0, Number(config.comportamento.atrasoStatusEnvioMs) || 300);
  if (endpoint) {
    form.dataset.endpoint = endpoint;
    form.dataset.sent = 'Inscrição enviada ao sistema oficial do I Congresso na UEM.';
  }
  form.dataset.feedbackDelay = String(feedbackDelay);
}
