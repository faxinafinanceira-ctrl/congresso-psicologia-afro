(() => {
  'use strict';

  /**
   * Constantes configuráveis padrão (também externalizadas em ./config/panel.config.JSON).
   * Caso o arquivo JSON externo esteja disponível via HTTP, seus valores sobrescrevem estes padrões.
   */
  const CONFIG_PATH = './config/panel.config.JSON';
  const ASSETS_BASE_PATH = './assets/pre/';
  const TOTAL_DURATION = 3000; // ms (88 quadros em 3000 ms = ~29,33 fps / ~34,09 ms por quadro)
  const COLS = 8; // Colunas na grade interna de cada sprite sheet WebP
  const ROWS = 1; // Linhas na grade interna de cada sprite sheet WebP
  const FRAMES_PER_FILE = 8;
  const SPRITE_FILES = [
    'Grupo 01.webp',
    'Grupo 02.webp',
    'Grupo 03.webp',
    'Grupo 04.webp',
    'Grupo 05.webp',
    'Grupo 06.webp',
    'Grupo 07.webp',
    'Grupo 08.webp',
    'Grupo 09.webp',
    'Grupo 10.webp',
    'Grupo 11.webp',
  ];

  const DEFAULT_CONFIG = {
    featureFlags: {
      enabled: true,
      lockScroll: true,
      respectReducedMotion: true,
      waitForWindowLoad: true,
      dispatchFinishedEvent: true,
      removeDomOnFinish: true,
    },
    animacao: {
      totalDurationMs: TOTAL_DURATION,
      exitTransitionMs: 600,
      reducedMotionDelayMs: 0,
    },
    dimensoes: {
      canvasWidth: 1280,
      canvasHeight: 720,
      maxContainerWidthPx: 1280,
      cols: COLS,
      rows: ROWS,
      framesPerFile: FRAMES_PER_FILE,
      totalFrames: SPRITE_FILES.length * FRAMES_PER_FILE,
    },
    comportamento: {
      assetsBasePath: ASSETS_BASE_PATH,
      files: SPRITE_FILES,
      assetLoadTimeoutMs: 15000,
    },
  };

  /**
   * Carrega a configuração centralizada de config/panel.config.JSON.
   * Em ambiente file:// (sem servidor HTTP), retorna os padrões locais sem erro.
   */
  async function loadConfig() {
    try {
      const response = await fetch(CONFIG_PATH, { cache: 'no-store' });
      if (!response.ok) {
        return DEFAULT_CONFIG;
      }

      const json = await response.json();
      const ext = json && json.preloader ? json.preloader : {};

      return {
        featureFlags: { ...DEFAULT_CONFIG.featureFlags, ...(ext.featureFlags || {}) },
        animacao: { ...DEFAULT_CONFIG.animacao, ...(ext.animacao || {}) },
        dimensoes: { ...DEFAULT_CONFIG.dimensoes, ...(ext.dimensoes || {}) },
        comportamento: { ...DEFAULT_CONFIG.comportamento, ...(ext.comportamento || {}) },
      };
    } catch {
      return DEFAULT_CONFIG;
    }
  }

  /**
   * Garante uma Promise que resolve assim que window.load tiver sido concluído.
   */
  function waitForWindowLoad() {
    if (document.readyState === 'complete') {
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      window.addEventListener('load', () => resolve(), { once: true });
    });
  }

  /**
   * Carrega e decodifica uma imagem WebP usando img.decode(), com fallback para onload.
   */
  function loadAndDecodeImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;

      const handleLoadFallback = () => {
        if (img.naturalWidth > 0) {
          resolve(img);
        } else {
          reject(new Error(`Sprite sheet vazia ou inválida: ${src}`));
        }
      };

      if (typeof img.decode === 'function') {
        img
          .decode()
          .then(() => resolve(img))
          .catch(() => {
            if (img.complete) {
              handleLoadFallback();
            } else {
              img.addEventListener('load', handleLoadFallback, { once: true });
              img.addEventListener(
                'error',
                () => reject(new Error(`Falha ao carregar sprite sheet: ${src}`)),
                { once: true }
              );
            }
          });
      } else {
        img.addEventListener('load', handleLoadFallback, { once: true });
        img.addEventListener(
          'error',
          () => reject(new Error(`Falha ao carregar sprite sheet: ${src}`)),
          { once: true }
        );
      }
    });
  }

  /**
   * Normaliza o caminho base garantindo barra final.
   */
  function normalizeBasePath(basePath) {
    return basePath.endsWith('/') ? basePath : `${basePath}/`;
  }

  async function initPreloader() {
    const preloaderEl = document.getElementById('preloader');
    const canvas = document.getElementById('preloader-canvas');

    if (!preloaderEl || !canvas) {
      document.body.classList.remove('preloader-lock');
      return;
    }

    const config = await loadConfig();
    const { featureFlags, animacao, dimensoes, comportamento } = config;

    // Sincroniza dimensões e duração de saída configuradas com CSS e Canvas
    canvas.width = dimensoes.canvasWidth;
    canvas.height = dimensoes.canvasHeight;
    preloaderEl.style.setProperty('--preloader-exit-duration', `${animacao.exitTransitionMs}ms`);
    preloaderEl.style.setProperty('--preloader-max-width', `${dimensoes.maxContainerWidthPx}px`);

    if (!featureFlags.lockScroll) {
      document.body.classList.remove('preloader-lock');
    }

    let isFinished = false;

    const finishPreloader = () => {
      if (isFinished) {
        return;
      }
      isFinished = true;

      if (featureFlags.lockScroll) {
        document.body.classList.remove('preloader-lock');
      }

      preloaderEl.setAttribute('aria-hidden', 'true');
      preloaderEl.classList.add('is-hidden');

      if (featureFlags.dispatchFinishedEvent) {
        window.dispatchEvent(
          new CustomEvent('preloader:finished', {
            detail: { totalFrames: dimensoes.totalFrames, durationMs: animacao.totalDurationMs },
          })
        );
      }

      if (featureFlags.removeDomOnFinish) {
        let removed = false;
        const removeNode = () => {
          if (removed) {
            return;
          }
          removed = true;
          preloaderEl.remove();
        };

        preloaderEl.addEventListener(
          'transitionend',
          (event) => {
            if (
              event.target === preloaderEl &&
              (event.propertyName === 'transform' || event.propertyName === 'opacity')
            ) {
              removeNode();
            }
          },
          { once: true }
        );

        // Fallback caso a transição seja desabilitada ou a aba esteja em segundo plano
        window.setTimeout(removeNode, animacao.exitTransitionMs + 100);
      }
    };

    // Caso o preloader esteja desligado via feature flag
    if (!featureFlags.enabled) {
      document.body.classList.remove('preloader-lock');
      if (featureFlags.removeDomOnFinish) {
        preloaderEl.remove();
      } else {
        preloaderEl.classList.add('is-hidden');
      }
      if (featureFlags.dispatchFinishedEvent) {
        window.dispatchEvent(new CustomEvent('preloader:finished'));
      }
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      finishPreloader();
      return;
    }

    const cols = dimensoes.cols;
    const rows = dimensoes.rows;
    const framesPerFile = dimensoes.framesPerFile;
    const files = comportamento.files;
    const totalFrames = Math.min(dimensoes.totalFrames, files.length * framesPerFile);
    const basePath = normalizeBasePath(comportamento.assetsBasePath);
    const windowLoadPromise = featureFlags.waitForWindowLoad
      ? waitForWindowLoad()
      : Promise.resolve();

    /**
     * Desenha um quadro global específico (0 a totalFrames - 1) no canvas.
     */
    const drawFrame = (globalFrame, loadedImages) => {
      const fileIndex = Math.floor(globalFrame / framesPerFile);
      const img = loadedImages[fileIndex];
      if (!img || img.naturalWidth === 0) {
        return;
      }

      const localFrame = globalFrame % framesPerFile;
      const col = localFrame % cols;
      const row = Math.floor(localFrame / cols);

      // Usa a largura/altura nominal do quadro quando a borda direita da sprite sheet foi aparada
      // (ex.: Grupo 01.webp com 10110px em vez de 10240px), mantendo todos os quadros centralizados.
      const frameWidth =
        img.naturalWidth % cols === 0 ? img.naturalWidth / cols : dimensoes.canvasWidth;
      const frameHeight =
        img.naturalHeight % rows === 0 ? img.naturalHeight / rows : dimensoes.canvasHeight;

      const sx = col * frameWidth;
      const sy = row * frameHeight;
      const sw = Math.max(0, Math.min(frameWidth, img.naturalWidth - sx));
      const sh = Math.max(0, Math.min(frameHeight, img.naturalHeight - sy));

      const dw = (sw / frameWidth) * canvas.width;
      const dh = (sh / frameHeight) * canvas.height;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (sw > 0 && sh > 0) {
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh);
      }
    };

    // Suporte a prefers-reduced-motion: exibe apenas o quadro inicial e libera sem animação rápida
    const prefersReducedMotion =
      featureFlags.respectReducedMotion &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      try {
        const firstImg = await loadAndDecodeImage(`${basePath}${files[0]}`);
        drawFrame(0, [firstImg]);
      } catch {
        // Segue para liberação mesmo se o quadro estático falhar
      }

      await windowLoadPromise;
      if (animacao.reducedMotionDelayMs > 0) {
        await new Promise((resolve) => window.setTimeout(resolve, animacao.reducedMotionDelayMs));
      }
      finishPreloader();
      return;
    }

    // Pré-carregamento paralelo das 11 sprite sheets com decodificação prévia
    const images = new Array(files.length);
    let firstFrameDrawn = false;

    const loadAllPromises = Promise.all(
      files.map((fileName, index) =>
        loadAndDecodeImage(`${basePath}${fileName}`).then((img) => {
          images[index] = img;
          // Desenha o quadro 0 imediatamente quando a primeira imagem ficar pronta
          if (index === 0 && !firstFrameDrawn) {
            firstFrameDrawn = true;
            drawFrame(0, images);
          }
          return img;
        })
      )
    );

    const timeoutPromise =
      comportamento.assetLoadTimeoutMs > 0
        ? new Promise((_, reject) => {
            window.setTimeout(
              () => reject(new Error('Timeout no pré-carregamento das sprite sheets.')),
              comportamento.assetLoadTimeoutMs
            );
          })
        : null;

    try {
      await (timeoutPromise ? Promise.race([loadAllPromises, timeoutPromise]) : loadAllPromises);
    } catch (error) {
      console.warn('[Preloader]', error);
      await windowLoadPromise;
      finishPreloader();
      return;
    }

    // Inicia o cronômetro fixo de 3000 ms somente após todas as imagens estarem decodificadas
    const totalDuration = animacao.totalDurationMs;
    const startTime = performance.now();
    let lastDrawnFrame = firstFrameDrawn ? 0 : -1;

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / totalDuration, 1);
      const globalFrame = Math.min(Math.floor(progress * totalFrames), totalFrames - 1);

      if (globalFrame !== lastDrawnFrame) {
        drawFrame(globalFrame, images);
        lastDrawnFrame = globalFrame;
      }

      if (progress < 1) {
        window.requestAnimationFrame(tick);
        return;
      }

      // Garante que o último quadro (87) foi desenhado antes da saída
      if (lastDrawnFrame !== totalFrames - 1) {
        drawFrame(totalFrames - 1, images);
      }

      windowLoadPromise.then(finishPreloader);
    };

    window.requestAnimationFrame(tick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPreloader, { once: true });
  } else {
    initPreloader();
  }
})();
