/**
 * Módulo de Reserva na Agenda (Save the Date):
 * gera arquivo .ICS compatível com Apple Calendar, Outlook e agendas padrão,
 * e aplica o endpoint configurado para lembretes.
 */

/**
 * Constrói conteúdo iCalendar (.ics) para os três dias oficiais na UEM (18 a 20 de março de 2027).
 * @param {number} reminderMinutes Minutos de antecedência para o lembrete VALARM.
 * @returns {string}
 */
function buildIcsContent(reminderMinutes, durationHours) {
  const mins = Math.max(15, Number(reminderMinutes) || 1440);
  const dailyHours = Math.max(1, Number(durationHours) || 10);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//I Congresso Internacional de Psicologia Africana, Afrodiasporica e Afro-Indigena//UEM//PT-BR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    'UID:congresso-psicologia-africana-2027@uem.br',
    'DTSTAMP:20261207T120000Z',
    'DTSTART:20270318T113000Z',
    'DTEND:20270320T220000Z',
    'SUMMARY:I Congresso Internacional de Psicologia Africana, Afrodiasporica e Afro-Indigena',
    `DESCRIPTION:Encontro 100% gratuito na Universidade Estadual de Maringa (UEM). Jornada diaria prevista: ${dailyHours}h/dia (total 30h certificadas). Pilares: Axe, Transgressao, Afeto e Ancestralidade.`,
    'LOCATION:Universidade Estadual de Maringa (UEM), Campus Sede, Maringa, PR, Brasil',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:Lembrete do I Congresso Internacional de Psicologia Africana, Afrodiasporica e Afro-Indigena na UEM',
    `TRIGGER:-PT${mins}M`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ];
  return `${lines.join('\r\n')}\r\n`;
}

function downloadIcsFile(filename, reminderMinutes, durationHours) {
  const content = buildIcsContent(reminderMinutes, durationHours);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Inicializa os botões de agenda (.ICS / Apple Calendar) e formulário de lembrete.
 * @param {object} config Configuração normalizada do painel.
 */
export function initSaveTheDate(config) {
  const section = document.getElementById('agenda');
  if (!section) return;

  if (!config.featureFlags.habilitarSaveTheDate) {
    section.querySelectorAll('.sankofa-actions, #reminder-form').forEach((el) => {
      el.hidden = true;
    });
    return;
  }

  const reminderMins = config.comportamento.lembreteAntecedenciaMinutosIcs;
  const durationHours = config.comportamento.duracaoLembreteIcsHoras;
  const feedbackDelay = Math.max(0, Number(config.comportamento.atrasoStatusEnvioMs) || 300);
  section.querySelectorAll('[data-download-ics]').forEach((btn) => {
    btn.addEventListener('click', () => {
      downloadIcsFile('congresso-psicologia-africana-2027-uem.ics', reminderMins, durationHours);
      const status = section.querySelector('[data-form-status]');
      if (status) {
        window.setTimeout(() => {
          status.textContent = 'Arquivo de calendário (.ICS) baixado com sucesso.';
        }, feedbackDelay);
      }
    });
  });

  const form = document.getElementById('reminder-form');
  if (form && config.comportamento.endpointLembreteAgenda) {
    form.dataset.endpoint = config.comportamento.endpointLembreteAgenda;
    form.dataset.sent = 'Lembrete registrado para a semana anterior ao congresso.';
  }
}
