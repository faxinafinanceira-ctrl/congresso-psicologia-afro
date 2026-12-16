/**
 * Ponto de entrada modular da One-Page Web do I Congresso Internacional de
 * Psicologia Africana, Afrodiaspórica e Afro-Indígena.
 */

import { loadPanelConfig } from './config-loader.js';
import { initModal } from './modal.js';
import { initNavigation } from './navigation.js';
import { initCountdown } from './countdown.js';
import { initCampusMap } from './map-uem.js';
import { initOriHotspots } from './hotspots.js';
import { initSchedule } from './schedule.js';
import { initSaveTheDate } from './save-the-date.js';
import { initRegistration } from './registration.js';
import { initSpeakers } from './speakers.js';
import { initFaqAccordion } from './faq.js';

async function bootstrap() {
  const config = await loadPanelConfig();
  initModal(config);
  initNavigation(config);
  initCountdown(config);
  initCampusMap(config);
  initOriHotspots(config);
  initSchedule(config);
  initSaveTheDate(config);
  initRegistration(config);
  initSpeakers(config);
  initFaqAccordion(config);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
