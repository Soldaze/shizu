/* ОРИГИНАЛЬНЫЙ ФОН refact0r/www — GPL-3.0.
 * Перенос AsciiField.svelte в обычный JavaScript для Soldaze.
 * Цвет/плотность/скорость/реакция на курсор настраиваются в CONFIG ниже.
 * Никаких библиотек: только canvas и requestAnimationFrame.
 * Изменено для Shizu 2026-11-25: зимние символы, цвета Material 3,
 * привязка волны к бренду/цветку и пауза в скрытой вкладке.
 * GPL-3.0: см. background-LICENSE.txt. Без гарантий.
 */
(() => {
  const canvas = document.querySelector("#ascii-background");
  const snowCanvas = document.querySelector("#snow-background");
  if (!canvas || !snowCanvas) return;
  const CONFIG = {
    maxPixelRatio: 2,
    grid: {
      cellWidth: 14,
      cellHeight: 18,
      fontSize: 12,
    },
    pattern: {
      primary: {
        xFrequency: 11,
        yFrequency: 2.4,
        amplitude: 1,
        speed: 1,
      },
      vertical: {
        frequency: 15,
        amplitude: 0.62,
        speed: -0.7,
      },
      diagonal: {
        frequency: 24,
        amplitude: 0.28,
        speed: 0.45,
      },
      warp: {
        scale: 4,
        strength: 0.4,
        detailScale: 2.8,
        detailStrength: 0.16,
        speed: 0.12,
      },
      contourFrequency: 2.6,
      threshold: 0.88,
      thresholdVariation: 0.1,
      visibilityOffset: 0.025,
      visibilityRange: 0.05,
    },
    frameInterval: {
      idle: 50,
      burst: 10,
    },
    driftSpeed: 0.0001,
    pointer: {
      initialX: 0.5,
      initialY: 0.48,
      easing: 0.12,
      radius: 0.3,
      strength: 0.6,
    },
    burst: {
      duration: 3100,
      width: 0.15,
      widthGrowth: 0.025,
      fadeStart: 0.78,
      fadeDuration: 0.22,
    },
    color: {
      hue: 220,
      saturation: 15,
      baseLightness: 50,
      burstLightness: 25,
      baseAlpha: 0.35,
      burstAlpha: 0.8,
    },
  };

  function clamp01(value) {
    return Math.max(0, Math.min(1, value));
  }

  function hash(column, row) {
    const value = Math.sin(column * 12.9898 + row * 78.233) * 43758.5453;
    return value - Math.floor(value);
  }

  function smoothstep(value) {
    return value * value * (3 - 2 * value);
  }

  function valueNoise(x, y) {
    const column = Math.floor(x);
    const row = Math.floor(y);
    const offsetX = smoothstep(x - column);
    const offsetY = smoothstep(y - row);
    const top =
      hash(column, row) * (1 - offsetX) + hash(column + 1, row) * offsetX;
    const bottom =
      hash(column, row + 1) * (1 - offsetX) +
      hash(column + 1, row + 1) * offsetX;

    return top * (1 - offsetY) + bottom * offsetY;
  }

  function startBackground() {
    const context = canvas.getContext("2d", {
      alpha: true,
      desynchronized: true,
    });
    const snow = snowCanvas.getContext("2d", { alpha: true });
    if (!context || !snow) return;

    const styles = getComputedStyle(document.documentElement);
    const palette = {
      lavender: styles.getPropertyValue('--c-primary').trim() || '#CDBBFF',
      ice: styles.getPropertyValue('--c-on-primary-container').trim() || '#E8DEFF',
      amber: styles.getPropertyValue('--c-tertiary').trim() || '#F3C98A',
    };
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: CONFIG.pointer.initialX, y: CONFIG.pointer.initialY };
    const pointerTarget = { ...pointer };
    let animationFrame;
    let previousFrame = 0;
    let activeBurst = null;
    let pixelRatio = 1;

    let triggerBurst = (nextBurst) => {
      if (reducedMotion.matches) return;
      const now = performance.now();
      activeBurst = {
        x: nextBurst.x,
        y: nextBurst.y,
        startedAt: now,
      };
      draw(now);
      previousFrame = now;
    };

    function resize() {
      pixelRatio = Math.min(window.devicePixelRatio, CONFIG.maxPixelRatio);
      const width = Math.round(canvas.clientWidth * pixelRatio);
      const height = Math.round(canvas.clientHeight * pixelRatio);

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      if (snowCanvas.width !== width || snowCanvas.height !== height) {
        snowCanvas.width = width;
        snowCanvas.height = height;
      }
    }

    function updatePointer(event) {
      pointerTarget.x = event.clientX / window.innerWidth;
      pointerTarget.y = event.clientY / window.innerHeight;
    }

    function draw(timestamp = 0) {
      const width = canvas.width;
      const height = canvas.height;
      if (!width || !height) return;

      const time = reducedMotion.matches ? 0 : timestamp * CONFIG.driftSpeed;
      const cellWidth = CONFIG.grid.cellWidth * pixelRatio;
      const cellHeight = CONFIG.grid.cellHeight * pixelRatio;
      const startX = cellWidth;
      const aspect = width / height;
      const burstProgress = activeBurst
        ? (timestamp - activeBurst.startedAt) / CONFIG.burst.duration
        : 2;
      const burstRadius =
        Math.max(0, burstProgress) * Math.sqrt(aspect * aspect + 1);
      const burstWidth =
        CONFIG.burst.width +
        Math.max(0, burstProgress) * CONFIG.burst.widthGrowth;
      const burstLife = clamp01(
        1 -
          (burstProgress - CONFIG.burst.fadeStart) / CONFIG.burst.fadeDuration,
      );

      if (burstProgress > 1) activeBurst = null;

      pointer.x += (pointerTarget.x - pointer.x) * CONFIG.pointer.easing;
      pointer.y += (pointerTarget.y - pointer.y) * CONFIG.pointer.easing;

      context.clearRect(0, 0, width, height);
      context.font = `${CONFIG.grid.fontSize * 0.68 * pixelRatio}px "Segoe UI Symbol", sans-serif`;
      context.textAlign = "center";
      context.textBaseline = "middle";

      for (let y = cellHeight; y < height; y += cellHeight) {
        for (let x = startX; x < width; x += cellWidth) {
          const column = Math.round(x / cellWidth);
          const row = Math.round(y / cellHeight);
          const normalizedX = x / width;
          const normalizedY = y / height;
          const dx = normalizedX - pointer.x;
          const dy = normalizedY - pointer.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          const influence = clamp01(1 - distance / CONFIG.pointer.radius);
          const disturbance = influence * influence * CONFIG.pointer.strength;

          const { primary, vertical, diagonal } = CONFIG.pattern;
          const { warp } = CONFIG.pattern;
          const warpX = normalizedX * warp.scale * aspect + time * warp.speed;
          const warpY = normalizedY * warp.scale - time * warp.speed * 0.7;
          const fieldWarp =
            (valueNoise(warpX, warpY) - 0.5) * 2 * warp.strength +
            (valueNoise(
              warpX * warp.detailScale + 17,
              warpY * warp.detailScale + 31,
            ) -
              0.5) *
              2 *
              warp.detailStrength;
          const signal =
            primary.amplitude *
              Math.sin(
                normalizedX * primary.xFrequency +
                  time * primary.speed +
                  normalizedY * primary.yFrequency,
              ) +
            vertical.amplitude *
              Math.sin(
                normalizedY * vertical.frequency + time * vertical.speed,
              ) +
            diagonal.amplitude *
              Math.sin(
                (normalizedX - normalizedY) * diagonal.frequency +
                  time * diagonal.speed,
              ) +
            fieldWarp +
            disturbance;

          const contour = Math.abs(
            Math.sin(signal * CONFIG.pattern.contourFrequency),
          );
          const random = hash(column, row);
          let burstWave = 0;

          if (activeBurst) {
            const burstX = (normalizedX - activeBurst.x) * aspect;
            const burstY = normalizedY - activeBurst.y;
            const burstDistance = Math.sqrt(burstX * burstX + burstY * burstY);
            const burstWarp =
              signal * 0.011 +
              Math.sin(normalizedX * 19.0 - normalizedY * 13.0) * 0.008;
            const distanceFromWave =
              (burstDistance + burstWarp - burstRadius) / burstWidth;
            const waveFront =
              Math.exp(-distanceFromWave * distanceFromWave * 1.8) * burstLife;
            const patternVisibility = clamp01(
              (contour - 0.62 - random * 0.14) / 0.24,
            );
            burstWave = waveFront * (0.16 + patternVisibility * 0.84);
          }

          const baseThreshold =
            CONFIG.pattern.threshold +
            random * CONFIG.pattern.thresholdVariation;
          const baseVisibility = clamp01(
            (contour - baseThreshold + CONFIG.pattern.visibilityOffset) /
              CONFIG.pattern.visibilityRange,
          );
          if (baseVisibility < 0.01 && burstWave < 0.01) continue;

          const horizontalFade =
            Math.min(1, normalizedX / 0.035) *
            Math.min(1, (1 - normalizedX) / 0.035);
          const edgeFade =
            Math.min(1, normalizedY / 0.045) *
            Math.min(1, (1 - normalizedY) / 0.045);
          const baseAlpha =
            (CONFIG.color.baseAlpha + Math.max(0, contour - 0.9) * 0.8) *
            baseVisibility;
          const alpha =
            (baseAlpha + burstWave * CONFIG.color.burstAlpha) *
            horizontalFade *
            edgeFade;
          const burstMix = clamp01(burstWave * 1.8);
          context.globalAlpha = clamp01(alpha);
          context.fillStyle = random > 0.94 ? palette.amber : burstMix > 0.3 ? palette.ice : palette.lavender;
          context.fillText(
            random > 0.62 ? "❄" : random > 0.3 ? "✧" : "·",
            x,
            y,
          );
        }
      }

    }

    function drawSnowflake(x, y, radius, rotation, color, alpha) {
      const rotationCos = Math.cos(rotation);
      const rotationSin = Math.sin(rotation);
      const pointFrom = (originX, originY, distance, angle) => {
        const localX = Math.cos(angle) * distance;
        const localY = Math.sin(angle) * distance;
        return [
          originX + localX * rotationCos - localY * rotationSin,
          originY + localX * rotationSin + localY * rotationCos,
        ];
      };
      const point = (distance, angle) => pointFrom(x, y, distance, angle);
      snow.globalAlpha = alpha;
      snow.strokeStyle = color;
      snow.lineCap = 'round';
      snow.lineJoin = 'round';
      snow.lineWidth = Math.max(0.55 * pixelRatio, radius * 0.075);
      snow.shadowColor = color;
      snow.shadowBlur = radius * 0.42;
      snow.beginPath();

      for (let arm = 0; arm < 6; arm++) {
        const angle = arm * Math.PI / 3;
        snow.moveTo(x, y);
        snow.lineTo(...point(radius, angle));

        for (const [distance, length] of [[0.42, 0.25], [0.67, 0.19], [0.86, 0.12]]) {
          const [branchX, branchY] = point(radius * distance, angle);
          const branchLength = radius * length;
          for (const side of [-1, 1]) {
            const branchAngle = angle + side * 0.88;
            snow.moveTo(branchX, branchY);
            snow.lineTo(...pointFrom(branchX, branchY, branchLength, branchAngle));
          }
        }
      }

      for (let side = 0; side <= 6; side++) {
        const [centerX, centerY] = point(radius * 0.13, side * Math.PI / 3);
        if (side === 0) snow.moveTo(centerX, centerY);
        else snow.lineTo(centerX, centerY);
      }
      snow.stroke();
    }

    function drawSnow(timestamp) {
      const width = snowCanvas.width, height = snowCanvas.height;
      snow.clearRect(0, 0, width, height);
      if (!width || !height) return;
      const seconds = reducedMotion.matches ? 0 : timestamp / 1000;
      const columns = Math.max(1, Math.ceil(width / (120 * pixelRatio)));
      const rows = Math.max(1, Math.ceil(height / (120 * pixelRatio)));
      const cellWidth = width / columns, cellHeight = height / rows;
      for (let column = 0; column < columns; column++) {
        for (let row = 0; row < rows; row++) {
          const seed = hash(column + 73, row + 9);
          const phase = hash(column + 19, row + 41) * Math.PI * 2;
          const baseX = (column + 0.2 + seed * 0.6) * cellWidth;
          const startY = (row + 0.2 + hash(column, row + 29) * 0.6) * cellHeight;
          const fallSpeed = 17 + hash(column + 101, row + 7) * 31;
          const sway = (5 + hash(column + 37, row + 61) * 13) * pixelRatio;
          const swayRate = 0.55 + hash(column + 13, row + 83) * 0.65;
          const lateralDrift = (hash(column + 47, row + 23) - 0.5) * 5 * pixelRatio;
          const y = (startY + seconds * fallSpeed * pixelRatio) % height;
          const rawX = baseX + Math.sin(seconds * swayRate + phase) * sway + seconds * lateralDrift;
          const x = ((rawX % width) + width) % width;
          const size = hash(column + 67, row + 3);
          const radius = (2.8 + size * 9.6) * pixelRatio;
          const rotation = phase + seconds * (seed > 0.5 ? 1 : -1) * (0.14 + seed * 0.42);
          const colorSeed = hash(column + 29, row + 97);
          const color = colorSeed > 0.97 ? palette.amber : colorSeed > 0.82 ? palette.lavender : palette.ice;
          const alpha = 0.32 + size * 0.46;
          drawSnowflake(x, y, radius, rotation, color, alpha);
        }
      }
    }

    function render(timestamp) {
      const frameInterval = activeBurst
        ? CONFIG.frameInterval.burst
        : CONFIG.frameInterval.idle;
      if (timestamp - previousFrame > frameInterval || reducedMotion.matches) {
        draw(timestamp);
        previousFrame = timestamp;
      }

      drawSnow(timestamp);
      if (!reducedMotion.matches && !document.hidden) {
        animationFrame = requestAnimationFrame(render);
      }
    }

    function handleResize() {
      resize();
      draw(performance.now());
      drawSnow(performance.now());
    }

    function handleMotionChange() {
      cancelAnimationFrame(animationFrame);
      if (reducedMotion.matches) activeBurst = null;
      draw(performance.now());
      drawSnow(performance.now());
      if (!reducedMotion.matches && !document.hidden)
        animationFrame = requestAnimationFrame(render);
    }

    function burstFrom(event) {
      const rect = event.currentTarget.getBoundingClientRect();
      triggerBurst?.({ x: (rect.left + rect.width / 2) / innerWidth, y: (rect.top + rect.height / 2) / innerHeight });
    }
    const triggers = document.querySelectorAll('.brand, #hero-sakura-lottie');
    triggers.forEach(node => {
      node.addEventListener('pointerenter', burstFrom);
      node.addEventListener('click', burstFrom);
    });
    const onBurst = (event) => triggerBurst?.(event.detail);
    window.addEventListener("logo-burst", onBurst);
    window.addEventListener("pointermove", updatePointer, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });
    reducedMotion.addEventListener("change", handleMotionChange);
    document.addEventListener('visibilitychange', handleMotionChange);
    resize();
    draw(performance.now());
    drawSnow(performance.now());
    if (!reducedMotion.matches) animationFrame = requestAnimationFrame(render);

    return () => {
      document.removeEventListener('visibilitychange', handleMotionChange);
      triggers.forEach(node => {
        node.removeEventListener('pointerenter', burstFrom);
        node.removeEventListener('click', burstFrom);
      });
      window.removeEventListener("logo-burst", onBurst);
      triggerBurst = undefined;
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("pointermove", updatePointer);
      window.removeEventListener("resize", handleResize);
      reducedMotion.removeEventListener("change", handleMotionChange);
    };
  }
  window.stopAsciiBackground = startBackground();
})();
