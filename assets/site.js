const CONTENT_PATH = 'content/site.json';
const pageType = document.body?.dataset.page === 'workstation' ? 'work' : 'academic';
// 语言偏好跨页共享：旧版本按页面分了两个 key，读取时兼容，写入只用一个
// 语言只在当前访问会话内记忆：新开的访问一律回到默认语言（学术页英文、服务页中文）
const LANGUAGE_KEY = 'garrylee-language-session';
const DEFAULT_LANGUAGE = pageType === 'academic' ? 'en' : 'zh';

let siteData = null;
let currentLanguage = readLanguage();

function activeCopy() {
  // 文案唯一来源：content/site.json 的 ui.*（构建期校验中英键一致，默认语言在构建期写进 HTML）
  return siteData?.ui?.[currentLanguage] || {};
}

function readLanguage() {
  try {
    const stored = sessionStorage.getItem(LANGUAGE_KEY);
    return stored === 'en' || stored === 'zh' ? stored : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

function writeLanguage(language) {
  try {
    sessionStorage.setItem(LANGUAGE_KEY, language);
  } catch {
    // The language still changes for this page when storage is unavailable.
  }
}

function renderSite(data) {
  applyInterfaceLanguage();
  window.setRenderContext(data, currentLanguage, pageType);
  const title = currentLanguage === 'en' ? data.meta.siteTitleEn : data.meta.siteTitle;
  const description = currentLanguage === 'en' ? data.meta.descriptionEn : data.meta.description;
  document.title = document.body.dataset.page === 'workstation'
    ? (window.activeCopy().workPageTitle || (currentLanguage === 'en' ? 'Jiarui Li | Independent Work' : 'Jiarui Li | 独立合作'))
    : title;
  document.querySelector('meta[name="description"]').setAttribute('content', description);
  document.documentElement.style.setProperty('--accent', data.meta.accent || '#5b4a9e');
  window.applyRenderContent(data);
}

function setLanguage(language) {
  currentLanguage = language === 'en' ? 'en' : 'zh';
  writeLanguage(currentLanguage);
  if (siteData) renderSite(siteData);
}

function colorToRgb(hex, fallback) {
  const normalized = String(hex || '').replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(normalized)) return fallback;
  return [0, 2, 4].map((offset) => Number.parseInt(normalized.slice(offset, offset + 2), 16));
}

/**
 * 流场配色只有一个来源：site.json 的 visual.primaryColor / secondaryColor。
 * 另两种色调由这两个颜色混合而来，避免在 JS 里再硬编码一份调色板。
 */
function auroraPalette(config) {
  const primary = colorToRgb(config?.primaryColor, [123, 104, 200]);
  const secondary = colorToRgb(config?.secondaryColor, [91, 74, 158]);
  const blend = (from, to, ratio) => from.map((value, index) => Math.round(value + (to[index] - value) * ratio));
  return [
    primary,
    secondary,
    blend(primary, secondary, 0.62),
    blend(secondary, [255, 255, 255], 0.3)
  ];
}

function initializeProfileOrb(config) {
  const canvas = document.getElementById('plasma-portrait');
  const context = canvas?.getContext('2d');
  if (!context) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motionEnabled = config.motionEnabled !== false && !reducedMotion;
  // 球面配色跟随 site.json，不再与首页流场各存一份
  const palette = auroraPalette(config);
  const primary = palette[0];
  const secondary = palette[1];
  const particles = Array.from({ length: 84 }, (_, index) => ({
    longitude: (index * 2.399963) % (Math.PI * 2),
    latitude: Math.acos(1 - (2 * (index + 0.5)) / 84),
    size: 0.65 + (index % 5) * 0.16,
    color: index % 4 === 0 ? secondary : primary
  }));
  let size = 0;
  let frameId = 0;

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    const scale = Math.min(devicePixelRatio || 1, 2);
    size = Math.max(1, Math.round(Math.min(bounds.width, bounds.height)));
    canvas.width = Math.round(size * scale);
    canvas.height = Math.round(size * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
  }

  function draw(time) {
    const center = size / 2;
    const radius = size * 0.405;
    const phase = time * 0.00018;
    context.clearRect(0, 0, size, size);
    context.fillStyle = '#f8fafc';
    context.beginPath();
    context.arc(center, center, size * 0.49, 0, Math.PI * 2);
    context.fill();

    context.save();
    context.beginPath();
    context.arc(center, center, radius * 1.06, 0, Math.PI * 2);
    context.clip();

    for (let band = -4; band <= 4; band += 1) {
      const vertical = band / 5;
      const ringWidth = radius * Math.sqrt(Math.max(0.08, 1 - vertical * vertical));
      context.strokeStyle = band % 2 === 0
        ? `rgba(${primary.join(', ')}, 0.46)`
        : `rgba(${secondary.join(', ')}, 0.32)`;
      context.lineWidth = band === 0 ? 1.05 : 0.65;
      context.beginPath();
      for (let step = 0; step <= 72; step += 1) {
        const angle = (step / 72) * Math.PI * 2;
        const wobble = Math.sin(angle * 3 + phase * 5 + band) * radius * 0.018;
        const x = center + Math.cos(angle) * ringWidth;
        const y = center + vertical * radius * 0.82 + Math.sin(angle) * radius * 0.12 + wobble;
        if (step === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.closePath();
      context.stroke();
    }

    particles
      .map((particle) => {
        const longitude = particle.longitude + phase;
        const sinLatitude = Math.sin(particle.latitude);
        const x = sinLatitude * Math.cos(longitude);
        const y = Math.cos(particle.latitude);
        const z = sinLatitude * Math.sin(longitude);
        return { ...particle, x, y, z };
      })
      .sort((a, b) => a.z - b.z)
      .forEach((particle) => {
        const perspective = 0.78 + (particle.z + 1) * 0.11;
        const x = center + particle.x * radius * perspective;
        const y = center + particle.y * radius * 0.88;
        const alpha = 0.34 + (particle.z + 1) * 0.2;
        context.fillStyle = `rgba(${particle.color.join(', ')}, ${alpha})`;
        context.beginPath();
        context.arc(x, y, particle.size * perspective, 0, Math.PI * 2);
        context.fill();
      });

    context.restore();
    context.strokeStyle = `rgba(${primary.join(', ')}, 0.64)`;
    context.lineWidth = 0.7;
    context.beginPath();
    context.arc(center, center, radius * 1.06, 0, Math.PI * 2);
    context.stroke();
  }

  function tick(time) {
    draw(time);
    frameId = requestAnimationFrame(tick);
  }

  resize();
  if (motionEnabled) frameId = requestAnimationFrame(tick);
  else draw(0);

  new ResizeObserver(() => {
    cancelAnimationFrame(frameId);
    resize();
    draw(performance.now());
    if (motionEnabled && !document.hidden) frameId = requestAnimationFrame(tick);
  }).observe(canvas.parentElement);
}

function initializePlasmaBackground(config) {
  const canvas = document.getElementById('plasma-background');
  const context = canvas?.getContext('2d');
  if (!context) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motionEnabled = config.motionEnabled !== false && !reducedMotion;
  const palette = auroraPalette(config);
  const primary = palette[0];
  const secondary = palette[1];
  const density = Math.max(50, Math.min(240, Number(config.particleDensity) || 180));
  const speedFactor = Math.max(0.2, Math.min(1.2, Number(config.flowSpeed) || 0.55));
  let width = 0;
  let height = 0;
  let particles = [];
  let frameId = 0;
  let lastTime = performance.now();
  const pointer = { x: -9999, y: -9999, target: 0, current: 0 };
  const tmpA = [0, 0];
  const tmpB = [0, 0];

  // —— KMAX 式磁镜 FRC 磁场模型 ——
  // 真空轴向均匀场 + 三个轴对称电流环，每个环在截面里 = 一对镜像反平行电流丝：
  //   中央一对：FRC 的环向等离子体电流（在轴上产生反向场与 O 点）
  //   两端各一对：磁镜线圈（轴两端场强翘起，开放场线在镜喉收缩）
  // 场强由电流丝解析叠加；轴向零点（X 点）数值求出——磁镜场会把它们推得稍靠外。
  const coils = [];
  const geom = { cx: 0, cy: 0, a: 0, b: 0, L: 0 };
  const b0 = 1;

  function placeField(w, h) {
    coils.length = 0;
    geom.cx = w * 0.55;
    geom.cy = h * 0.5;
    geom.a = Math.min(w, h) * 0.17;   // 分隔面半长（轴向）
    geom.b = geom.a * 0.5;            // 分隔面半高（径向）——扁长比 2
    // FRC 环向电流（外区开放场线用）：一对镜像反平行电流丝
    const hFrc = geom.b;
    const kFrc = (b0 * (geom.a * geom.a + hFrc * hFrc)) / (2 * hFrc);
    coils.push({ px: geom.cx, py: geom.cy, h: hFrc, k: kFrc, sign: 1 });
    // 两端磁镜线圈：镜比约 2.5，尽量留在画面里
    const span = Math.max(geom.a * 1.9, Math.min(w * 0.3, geom.cx - 40, w - geom.cx - 40));
    geom.L = span;
    const rc = geom.a * 1.2;
    [geom.cx - span, geom.cx + span].forEach((px) => {
      coils.push({ px, py: geom.cy, h: rc, k: 0.75 * b0 * rc, sign: -1 });
    });
  }

  // —— KMAX 式磁镜 FRC 磁场 ——
  // 内区（分隔面椭圆之内）：Solovev 平衡
  //   磁通 ψ = −r²(1 − r²/b² − z²/a²)
  //   B_z = 2(2r²/b² + z²/a² − 1)（轴向，屏幕 x）；B_r = −2rz/a²（径向，屏幕 y）
  //   O 点两个：(z=0, r=±b/√2)——上下各一；闭合磁面分别围绕它们闭合，不穿越几何轴，
  //   于是闭合区被几何轴分成上下两个镜像区域；X 点两个：(z=±a, r=0)，在几何轴上
  // 外区：真空轴向场 + 电流丝叠加（开放场线，两端在镜喉收缩）
  function fieldAt(x, y, out) {
    const z = x - geom.cx;
    const r = y - geom.cy;
    const e = (r * r) / (geom.b * geom.b) + (z * z) / (geom.a * geom.a);
    if (e <= 1) {
      out[0] = 2 * (2 * r * r / (geom.b * geom.b) + z * z / (geom.a * geom.a) - 1);
      out[1] = (-2 * r * z) / (geom.a * geom.a);
      return;
    }
    out[0] = b0;
    out[1] = 0;
    coils.forEach((coil) => {
      const dyL = y - (coil.py - coil.h);
      const dyR = y - (coil.py + coil.h);
      const dx = x - coil.px;
      const r2L = dx * dx + dyL * dyL + 900;
      const r2R = dx * dx + dyR * dyR + 900;
      out[0] += coil.sign * (-(coil.k * dyL) / r2L + (coil.k * dyR) / r2R);
      out[1] += coil.sign * ((coil.k * dx) / r2L - (coil.k * dx) / r2R);
    });
  }
  // 磁力线画在离屏层：只在尺寸/参数变化时重新积分，每帧只做一次贴图
  const staticLayer = document.createElement('canvas');
  const staticCtx = staticLayer.getContext('2d');

  // 从种子点沿磁场方向积分磁力线（RK2 中点法）
  function integrate(sx, sy, direction, maxSteps) {
    let x = sx;
    let y = sy;
    const pts = [x, y];
    const step = 7;
    for (let i = 0; i < maxSteps; i += 1) {
      fieldAt(x, y, tmpA);
      let m = Math.hypot(tmpA[0], tmpA[1]) || 1e-6;
      const midX = x + (tmpA[0] / m) * step * 0.5 * direction;
      const midY = y + (tmpA[1] / m) * step * 0.5 * direction;
      fieldAt(midX, midY, tmpB);
      m = Math.hypot(tmpB[0], tmpB[1]) || 1e-6;
      x += (tmpB[0] / m) * step * direction;
      y += (tmpB[1] / m) * step * direction;
      pts.push(x, y);
      if (x < -80 || x > width + 80 || y < -80 || y > height + 80) break;
      const backX = x - sx;
      const backY = y - sy;
      if (i > 24 && backX * backX + backY * backY < 49) break;
    }
    return pts;
  }

  function renderStaticLayer() {
    const scale = Math.min(devicePixelRatio || 1, 2);
    staticLayer.width = Math.round(width * scale);
    staticLayer.height = Math.round(height * scale);
    staticCtx.setTransform(scale, 0, 0, scale, 0, 0);
    staticCtx.clearRect(0, 0, width, height);
    staticCtx.lineWidth = 1;
    staticCtx.lineJoin = 'round';

    // 芯内闭合磁面：Solovev 通量面——上下两个 O 点（r = ±b/√2）各一套嵌套磁面，
    // 每条磁面绕自己的 O 点闭合、不穿越几何轴；上下两族镜像对称
    staticCtx.strokeStyle = `rgba(${primary.join(', ')}, 0.19)`;
    const psiO = (geom.b * geom.b) / 4;
    for (let k = 0; k < 4; k += 1) {
      const q = 0.15 + 0.25 * k;                  // 通量水平（占 O 点磁通绝对值的比例）
      const root = Math.sqrt(1 - q);
      const rLo = geom.b * Math.sqrt((1 - root) / 2);
      const rHi = geom.b * Math.sqrt((1 + root) / 2);
      [1, -1].forEach((side) => {
        staticCtx.beginPath();
        const steps = 36;
        for (let i = 0; i <= steps; i += 1) {
          const rr = rLo + (rHi - rLo) * (i / steps);
          const zz = geom.a * Math.sqrt(Math.max(0, 1 - (rr * rr) / (geom.b * geom.b) - (q * psiO) / (rr * rr)));
          const px = geom.cx + zz;
          const py = geom.cy + side * rr;
          if (i === 0) staticCtx.moveTo(px, py);
          else staticCtx.lineTo(px, py);
        }
        for (let i = steps; i >= 0; i -= 1) {
          const rr = rLo + (rHi - rLo) * (i / steps);
          const zz = geom.a * Math.sqrt(Math.max(0, 1 - (rr * rr) / (geom.b * geom.b) - (q * psiO) / (rr * rr)));
          staticCtx.lineTo(geom.cx - zz, geom.cy + side * rr);
        }
        staticCtx.closePath();
        staticCtx.stroke();
      });
    }

    // 分隔面（虚线）：过几何轴上两个 X 点的椭圆，包裹上下两个闭合磁面区
    staticCtx.strokeStyle = `rgba(${primary.join(', ')}, 0.3)`;
    staticCtx.setLineDash([6, 6]);
    staticCtx.beginPath();
    staticCtx.ellipse(geom.cx, geom.cy, geom.a, geom.b, 0, 0, Math.PI * 2);
    staticCtx.stroke();
    staticCtx.setLineDash([]);

    // 芯外开放磁力线：真空场 + 电流环的合成场，从种子点数值积分
    const seeds = [];
    const rows = 9;
    for (let i = 0; i < rows; i += 1) seeds.push([-40, (height / (rows + 1)) * (i + 1)]);
    seeds.push([geom.cx, geom.cy - geom.a * 1.4], [geom.cx, geom.cy + geom.a * 1.4]);
    seeds.forEach((seed, index) => {
      const color = index % 2 === 0 ? primary : secondary;
      staticCtx.strokeStyle = `rgba(${color.join(', ')}, ${index % 2 === 0 ? 0.16 : 0.1})`;
      const pts = integrate(seed[0], seed[1], 1, 900);
      staticCtx.beginPath();
      staticCtx.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) staticCtx.lineTo(pts[i], pts[i + 1]);
      staticCtx.stroke();
    });

    // 几何轴（点划线）
    staticCtx.strokeStyle = `rgba(${secondary.join(', ')}, 0.18)`;
    staticCtx.setLineDash([2, 7]);
    staticCtx.beginPath();
    staticCtx.moveTo(0, geom.cy);
    staticCtx.lineTo(width, geom.cy);
    staticCtx.stroke();
    staticCtx.setLineDash([]);
  }

  window.addEventListener('pointermove', (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.target = 1;
  }, { passive: true });

  window.addEventListener('pointerleave', () => {
    pointer.target = 0;
  }, { passive: true });

  function resetParticle(particle) {
    particle.x = Math.random() * width;
    particle.y = Math.random() * height;
    particle.life = 6000 + Math.random() * 14000;
    particle.size = 0.6 + Math.random() * 0.9;
    particle.vpar = 0.6 + Math.random() * 0.7;
    particle.vx = 0;
    particle.vy = 0;
    const roll = Math.random();
    particle.color = roll < 0.55 ? primary : roll < 0.85 ? secondary : palette[3];
    particle.alpha = 0.16 + Math.random() * 0.22;
  }

  function resize() {
    const scale = Math.min(devicePixelRatio || 1, 2);
    width = innerWidth;
    height = innerHeight;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(scale, 0, 0, scale, 0, 0);
    placeField(width, height);
    renderStaticLayer();
    const count = Math.round(density * (width < 700 ? 0.55 : 1));
    particles = Array.from({ length: count }, () => {
      const particle = {};
      resetParticle(particle);
      return particle;
    });
  }

  function drawParticles(time, delta, move) {
    pointer.current += (pointer.target - pointer.current) * 0.08;
    const dt = Math.min(34, delta) / 16.7;
    particles.forEach((particle) => {
      if (move) {
        fieldAt(particle.x, particle.y, tmpA);
        let bx = tmpA[0];
        let by = tmpA[1];
        // 指针 = 局部磁扰动：带电粒子绕行偏转（垂直于径向），而非被直接推开
        const pdx = particle.x - pointer.x;
        const pdy = particle.y - pointer.y;
        const pr2 = pdx * pdx + pdy * pdy;
        if (pointer.current > 0.01 && pr2 < 40000 && pr2 > 1) {
          const fall = pointer.current / (1 + pr2 / 8100);
          const pr = Math.sqrt(pr2);
          bx += (-pdy / pr) * fall * 0.6;
          by += (pdx / pr) * fall * 0.6;
        }
        const m = Math.hypot(bx, by) || 1e-6;
        const v = Math.min(1.7, 0.22 + m * 0.55) * particle.vpar * speedFactor;
        vx = (bx / m) * v;
        vy = (by / m) * v;
        particle.x += vx * dt;
        particle.y += vy * dt;
        particle.life -= delta;
        if (particle.life <= 0 || particle.x < -30 || particle.x > width + 30 || particle.y < -30 || particle.y > height + 30) {
          resetParticle(particle);
        }
        particle.vx = vx;
        particle.vy = vy;
      }
      context.fillStyle = `rgba(${particle.color.join(', ')}, ${particle.alpha})`;
      context.strokeStyle = `rgba(${particle.color.join(', ')}, ${particle.alpha * 0.6})`;
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(particle.x - particle.vx * 5, particle.y - particle.vy * 5);
      context.lineTo(particle.x, particle.y);
      context.stroke();
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      context.fill();
    });
  }

  function draw(time, move = true) {
    const delta = Math.min(34, time - lastTime || 16);
    lastTime = time;
    context.clearRect(0, 0, width, height);
    context.drawImage(staticLayer, 0, 0, width, height);
    drawParticles(time, delta, move);
  }

  function tick(time) {
    draw(time, true);
    frameId = requestAnimationFrame(tick);
  }

  resize();
  if (motionEnabled) frameId = requestAnimationFrame(tick);
  else draw(0, false);

  window.addEventListener('resize', () => {
    cancelAnimationFrame(frameId);
    resize();
    draw(performance.now(), false);
    if (motionEnabled && !document.hidden) frameId = requestAnimationFrame(tick);
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(frameId);
    if (!document.hidden && motionEnabled) {
      lastTime = performance.now();
      frameId = requestAnimationFrame(tick);
    }
  });
}

/**
 * 滚动渐现：只做"点亮"，不藏内容——
 * 只有在 JS 正常、且用户没有关闭动效时才加 has-reveal，任何一步失败内容都直接可见。
 */
function initializeRevealMotion() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;
  const blocks = [...document.querySelectorAll('.content-block')];
  if (!blocks.length) return;
  document.body.classList.add('has-reveal');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  blocks.forEach((block) => observer.observe(block));
}

function initializeNavigation() {
  const links = [...document.querySelectorAll('.site-nav a[href^="#"]')].filter((link) => !link.hidden);
  if (!links.length) return;
  const sections = links.map((link) => document.querySelector(link.getAttribute('href'))).filter(Boolean);
  if (!sections.length) return;

  const observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    links.forEach((link) => {
      const active = link.getAttribute('href') === `#${visible.target.id}`;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }, { rootMargin: '-18% 0px -62% 0px', threshold: [0, 0.2, 0.6] });

  sections.forEach((section) => observer.observe(section));
  links[0].classList.add('is-active');
  links[0].setAttribute('aria-current', 'location');
}

async function loadSite() {
  try {
    const response = await fetch(`${CONTENT_PATH}?v=${Date.now()}`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`Content request failed: ${response.status}`);
    siteData = await response.json();
    renderSite(siteData);
    initializePlasmaBackground(siteData.visual || {});
    if (!String(siteData.profile?.avatar || '').trim()) {
      initializeProfileOrb(siteData.visual || {});
    }
    initializeNavigation();
    initializeRevealMotion();
  } catch (error) {
    console.error(error);
    document.body.classList.add('content-error');
  }
}

document.querySelectorAll('[data-lang-option]').forEach((button) => {
  button.addEventListener('click', () => setLanguage(button.dataset.langOption));
});

loadSite();
