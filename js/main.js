document.addEventListener('DOMContentLoaded', () => {
  const preloader = document.getElementById('preloader');
  const countEl = document.getElementById('preloader-count');
  const barEl = document.getElementById('preloader-bar');
  let progress = 0;

  const loaderInterval = setInterval(() => {
    progress += Math.floor(Math.random() * 14) + 9;
    if (progress >= 100) {
      progress = 100;
      countEl.textContent = '100%';
      barEl.style.width = '100%';
      clearInterval(loaderInterval);
      setTimeout(() => {
        preloader.classList.add('loaded');
      }, 220);
    } else {
      countEl.textContent = String(progress).padStart(2, '0') + '%';
      barEl.style.width = progress + '%';
    }
  }, 38);

  const isFinePointer = window.matchMedia('(pointer: fine)').matches;
  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');
  const cursorLabel = document.getElementById('cursor-label');

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;

  if (isFinePointer) {
    document.body.classList.add('custom-cursor-ready');

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      document.body.classList.add('cursor-visible');
      cursorDot.style.left = mouseX + 'px';
      cursorDot.style.top = mouseY + 'px';
    });

    document.addEventListener('mouseleave', () => {
      document.body.classList.remove('cursor-visible');
    });

    const animateCursor = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      cursorRing.style.left = ringX + 'px';
      cursorRing.style.top = ringY + 'px';
      requestAnimationFrame(animateCursor);
    };
    animateCursor();

    const bindCursorTargets = () => {
      document.querySelectorAll('a, button, .interactive').forEach((el) => {
        el.addEventListener('mouseenter', () => {
          const label = el.getAttribute('data-cursor') || 'EXPLORE';
          cursorLabel.textContent = label;
          document.body.classList.add('cursor-active');
        });
        el.addEventListener('mouseleave', () => {
          document.body.classList.remove('cursor-active');
        });
      });
    };
    bindCursorTargets();
  }

  const clockDesktop = document.getElementById('ist-clock');
  const clockMobile = document.getElementById('ist-clock-mobile');
  const clockFooter = document.getElementById('ist-clock-footer');

  const updateISTClock = () => {
    let timeStr = '';
    try {
      timeStr = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).format(new Date());
    } catch {
      timeStr = new Date().toTimeString().slice(0, 8);
    }
    if (clockDesktop) clockDesktop.textContent = timeStr;
    if (clockMobile) clockMobile.textContent = timeStr + ' IST';
    if (clockFooter) clockFooter.textContent = timeStr + ' IST';
  };
  updateISTClock();
  setInterval(updateISTClock, 1000);

  let audioCtx = null;
  let masterGain = null;
  let isAudioPlaying = false;

  const audioToggleDesktop = document.getElementById('audio-toggle');
  const audioDotDesktop = document.getElementById('audio-dot');
  const audioLabelDesktop = document.getElementById('audio-label');

  const audioToggleMobile = document.getElementById('audio-toggle-mobile');
  const audioDotMobile = document.getElementById('audio-dot-mobile');
  const audioLabelMobile = document.getElementById('audio-label-mobile');

  const initAmbientSynth = () => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();

    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    masterGain.connect(audioCtx.destination);

    const lowpass = audioCtx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(240, audioCtx.currentTime);
    lowpass.connect(masterGain);

    const freqs = [55.0, 82.41, 138.59];
    const gains = [0.55, 0.3, 0.15];
    freqs.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const oscGain = audioCtx.createGain();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      oscGain.gain.setValueAtTime(gains[i], audioCtx.currentTime);
      osc.connect(oscGain);
      oscGain.connect(lowpass);
      osc.start();
    });
  };

  const syncAudioUI = () => {
    const text = isAudioPlaying ? 'SOUND ON' : 'SOUND OFF';
    audioLabelDesktop.textContent = text;
    audioLabelMobile.textContent = text;
    audioToggleDesktop.setAttribute('aria-pressed', String(isAudioPlaying));

    [audioDotDesktop, audioDotMobile].forEach((dot) => {
      if (isAudioPlaying) {
        dot.classList.remove('bg-muted');
        dot.classList.add('bg-glacier', 'pulse-dot');
      } else {
        dot.classList.add('bg-muted');
        dot.classList.remove('bg-glacier', 'pulse-dot');
      }
    });
  };

  const toggleAudio = () => {
    try {
      if (!audioCtx) initAmbientSynth();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      isAudioPlaying = !isAudioPlaying;
      const now = audioCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      if (isAudioPlaying) {
        masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.0001), now);
        masterGain.gain.exponentialRampToValueAtTime(0.055, now + 0.6);
      } else {
        masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.0001), now);
        masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      }
      syncAudioUI();
    } catch {
      // Graceful fallback
    }
  };

  audioToggleDesktop.addEventListener('click', toggleAudio);
  audioToggleMobile.addEventListener('click', toggleAudio);

  const mobileMenu = document.getElementById('mobile-menu');
  const mobileMenuOpen = document.getElementById('mobile-menu-open');
  const mobileMenuClose = document.getElementById('mobile-menu-close');

  const openMobileMenu = () => {
    mobileMenu.classList.add('open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeMobileMenu = () => {
    mobileMenu.classList.remove('open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  mobileMenuOpen.addEventListener('click', openMobileMenu);
  mobileMenuClose.addEventListener('click', closeMobileMenu);
  mobileMenu.addEventListener('click', (e) => {
    if (e.target === mobileMenu) closeMobileMenu();
  });
  document.querySelectorAll('.mobile-nav-link').forEach((link) => {
    link.addEventListener('click', closeMobileMenu);
  });

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, idx) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            entry.target.classList.add('visible');
          }, idx * 55);
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );
  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  function setupRetinaCanvas(canvasId) {
    const canvas = document.getElementById(canvasId);
    const ctx = canvas.getContext('2d');
    const state = { canvas, ctx, width: 0, height: 0 };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      state.width = rect.width;
      state.height = rect.height;
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);
    return state;
  }

  const heroState = setupRetinaCanvas('hero-canvas');
  let targetParallaxX = 0;
  let targetParallaxY = 0;
  let parallaxX = 0;
  let parallaxY = 0;
  let heroTime = 0;

  window.addEventListener('mousemove', (e) => {
    targetParallaxY = (e.clientX / window.innerWidth - 0.5) * 1.3;
    targetParallaxX = (e.clientY / window.innerHeight - 0.5) * 1.1;
  });

  const orbitalNodes = Array.from({ length: 18 }, (_, i) => ({
    angle: (i / 18) * Math.PI * 2,
    tilt: (i % 3 - 1) * 0.55,
    radiusFactor: 1.32 + (i % 4) * 0.14,
    speed: 0.004 + (i % 5) * 0.0012,
    accent: i % 3 === 0,
  }));

  function renderHeroTorus() {
    const { ctx, width: w, height: h } = heroState;
    if (w > 0 && h > 0) {
      ctx.clearRect(0, 0, w, h);
      heroTime += 0.0065;
      parallaxX += (targetParallaxX - parallaxX) * 0.05;
      parallaxY += (targetParallaxY - parallaxY) * 0.05;

      const R = Math.min(w, h) * (w < 640 ? 0.28 : 0.27);
      const r = R * 0.37;
      const uSteps = 34;
      const vSteps = 16;
      const fov = 720;
      const cx = w < 768 ? w * 0.54 : w * 0.68;
      const cy = h * 0.5;

      const rotX = heroTime * 0.55 + parallaxX;
      const rotY = heroTime * 0.85 + parallaxY;
      const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);

      const project = (x0, y0, z0) => {
        const y1 = y0 * cosX - z0 * sinX;
        const z1 = y0 * sinX + z0 * cosX;
        const x2 = x0 * cosY + z1 * sinY;
        const z2 = -x0 * sinY + z1 * cosY;
        const scale = fov / (fov + z2 + 340);
        return { x: cx + x2 * scale, y: cy + y1 * scale, z: z2, scale };
      };

      const mesh = [];
      for (let i = 0; i < uSteps; i++) {
        const u = (i / uSteps) * Math.PI * 2;
        const ring = [];
        for (let j = 0; j < vSteps; j++) {
          const v = (j / vSteps) * Math.PI * 2;
          const x0 = (R + r * Math.cos(v)) * Math.cos(u);
          const y0 = (R + r * Math.cos(v)) * Math.sin(u);
          const z0 = r * Math.sin(v);
          ring.push(project(x0, y0, z0));
        }
        mesh.push(ring);
      }

      ctx.lineWidth = 0.75;
      for (let i = 0; i < uSteps; i++) {
        const nextI = (i + 1) % uSteps;
        for (let j = 0; j < vSteps; j++) {
          const nextJ = (j + 1) % vSteps;
          const p = mesh[i][j];
          const pU = mesh[nextI][j];
          const pV = mesh[i][nextJ];
          const alpha = Math.max(0.06, Math.min(0.4, (p.scale - 0.45) * 0.88));

          ctx.strokeStyle = `rgba(243, 238, 227, ${alpha})`;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(pU.x, pU.y);
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(pV.x, pV.y);
          ctx.stroke();

          if (i % 5 === 0 && j % 4 === 0 && p.z < 10) {
            ctx.fillStyle = `rgba(98, 167, 234, ${Math.min(0.95, alpha + 0.5)})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 2.0, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      const projectedNodes = orbitalNodes.map((n) => {
        n.angle += n.speed;
        const orbitR = R * n.radiusFactor;
        const ox = Math.cos(n.angle) * orbitR;
        const oy = Math.sin(n.angle) * orbitR * Math.cos(n.tilt);
        const oz = Math.sin(n.angle) * orbitR * Math.sin(n.tilt);
        return { ...project(ox, oy, oz), accent: n.accent };
      });

      ctx.lineWidth = 0.65;
      for (let i = 0; i < projectedNodes.length; i++) {
        const a = projectedNodes[i];
        const b = projectedNodes[(i + 1) % projectedNodes.length];
        ctx.strokeStyle = 'rgba(98, 167, 234, 0.18)';
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        ctx.fillStyle = a.accent ? '#62A7EA' : 'rgba(243, 238, 227, 0.65)';
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.accent ? 2.6 : 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    requestAnimationFrame(renderHeroTorus);
  }
  renderHeroTorus();

  const drvState = setupRetinaCanvas('canvas-driver');
  let tDrv = 0;
  function renderDriverCanvas() {
    const { ctx, width: w, height: h } = drvState;
    if (w > 0 && h > 0) {
      ctx.clearRect(0, 0, w, h);
      tDrv += 0.028;

      ctx.strokeStyle = 'rgba(243, 238, 227, 0.06)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 28) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = 0; y < h; y += 28) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      const cx = w * 0.31;
      const cy = h * 0.52;
      const headRx = Math.min(w, h) * 0.17;
      const headRy = headRx * 1.25;
      const driftX = Math.sin(tDrv * 0.6) * 5;
      const driftY = Math.cos(tDrv * 0.7) * 4;

      ctx.strokeStyle = 'rgba(243, 238, 227, 0.34)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx + driftX, cy + driftY, headRx, headRy, 0, 0, Math.PI * 2);
      ctx.stroke();

      const eyeOffsetX = headRx * 0.42;
      const eyeY = cy + driftY - headRy * 0.14;
      const blinkPhase = Math.sin(tDrv * 1.35);
      const isDrowsy = blinkPhase > 0.72;
      const eyeOpenH = isDrowsy ? 2.5 : 8;

      [-1, 1].forEach((dir) => {
        const ex = cx + driftX + dir * eyeOffsetX;
        ctx.strokeStyle = isDrowsy ? '#62A7EA' : '#F3EEE3';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(ex, eyeY, 13, eyeOpenH, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(98, 167, 234, 0.72)';
        ctx.lineWidth = 1;
        ctx.strokeRect(ex - 18, eyeY - 12, 36, 24);
      });

      const scanR = headRy * 1.28;
      ctx.strokeStyle = 'rgba(243, 238, 227, 0.16)';
      ctx.beginPath();
      ctx.arc(cx, cy, scanR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#62A7EA';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, scanR, tDrv * 0.9, tDrv * 0.9 + 1.05);
      ctx.stroke();

      const gx = w * 0.55;
      const gw = w * 0.39;
      const gy = h * 0.58;

      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(98, 167, 234, 0.62)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(gx, gy - 12);
      ctx.lineTo(gx + gw, gy - 12);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = 'rgba(243, 238, 227, 0.2)';
      ctx.beginPath();
      ctx.moveTo(gx, gy + 16);
      ctx.lineTo(gx + gw, gy + 16);
      ctx.stroke();

      ctx.strokeStyle = isDrowsy ? '#62A7EA' : '#F3EEE3';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i <= 44; i++) {
        const px = gx + (i / 44) * gw;
        const wave = Math.sin(i * 0.32 + tDrv * 2.1) * 14 + Math.cos(i * 0.15 - tDrv) * 6;
        const py = gy - Math.abs(wave) + 12;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(243, 238, 227, 0.72)';
      ctx.fillText('EAR_THRESHOLD // 0.25', gx, gy - 32);
      ctx.fillStyle = isDrowsy ? '#62A7EA' : '#F3EEE3';
      ctx.fillText(isDrowsy ? 'ALERT: DROWSINESS [SMS+BEEP]' : 'STATUS: DRIVER ATTENTIVE', gx, gy + 36);
    }
    requestAnimationFrame(renderDriverCanvas);
  }
  renderDriverCanvas();

  const cpuState = setupRetinaCanvas('canvas-cpu');
  let tCpu = 0;
  const cpuRows = [
    { algo: 'FCFS', pid: 'P1', start: 0.0, len: 0.22, accent: true },
    { algo: 'SJF ', pid: 'P2', start: 0.24, len: 0.16, accent: false },
    { algo: 'SRTF', pid: 'P3', start: 0.42, len: 0.21, accent: true },
    { algo: 'PRIO', pid: 'P4', start: 0.65, len: 0.14, accent: false },
    { algo: 'RR  ', pid: 'P5', start: 0.81, len: 0.17, accent: true },
  ];

  function renderCpuCanvas() {
    const { ctx, width: w, height: h } = cpuState;
    if (w > 0 && h > 0) {
      ctx.clearRect(0, 0, w, h);
      tCpu = (tCpu + 0.0024) % 1;

      const leftPad = 24;
      const trackX = 88;
      const trackW = w - trackX - 24;
      const topPad = 48;
      const rowH = (h - topPad - 34) / cpuRows.length;

      ctx.font = '9px "JetBrains Mono", monospace';
      for (let t = 0; t <= 4; t++) {
        const tx = trackX + (t / 4) * trackW;
        ctx.strokeStyle = 'rgba(243, 238, 227, 0.08)';
        ctx.beginPath();
        ctx.moveTo(tx, topPad - 8);
        ctx.lineTo(tx, h - 28);
        ctx.stroke();

        ctx.fillStyle = 'rgba(243, 238, 227, 0.72)';
        ctx.fillText(`t=${t * 5}ms`, tx - 10, h - 12);
      }

      cpuRows.forEach((row, idx) => {
        const y = topPad + idx * rowH;
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillStyle = '#F3EEE3';
        ctx.fillText(`${row.algo}`, leftPad, y + rowH * 0.56);

        ctx.strokeStyle = 'rgba(243, 238, 227, 0.16)';
        ctx.strokeRect(trackX, y + 5, trackW, rowH - 12);

        const bx = trackX + ((row.start + tCpu) % 1) * trackW;
        const bw = row.len * trackW;
        ctx.fillStyle = row.accent ? '#62A7EA' : 'rgba(243, 238, 227, 0.86)';

        const drawBlock = (xPos, widthVal) => {
          ctx.fillRect(xPos, y + 8, widthVal, rowH - 18);
          if (widthVal > 24) {
            ctx.fillStyle = '#0F1B3D';
            ctx.fillText(row.pid, xPos + 6, y + rowH * 0.56);
            ctx.fillStyle = row.accent ? '#62A7EA' : 'rgba(243, 238, 227, 0.86)';
          }
        };

        if (bx + bw <= trackX + trackW) {
          drawBlock(bx, bw);
        } else {
          const partA = trackX + trackW - bx;
          drawBlock(bx, partA);
          drawBlock(trackX, bw - partA);
        }
      });

      const cursorX = trackX + tCpu * trackW;
      ctx.strokeStyle = '#62A7EA';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cursorX, topPad - 10);
      ctx.lineTo(cursorX, h - 26);
      ctx.stroke();
    }
    requestAnimationFrame(renderCpuCanvas);
  }
  renderCpuCanvas();

  const sndState = setupRetinaCanvas('canvas-soundspace');
  let tSnd = 0;
  const constellation = Array.from({ length: 10 }, (_, i) => ({
    angle: (i / 10) * Math.PI * 2,
    orbit: 0.22 + (i % 3) * 0.11,
    speed: 0.005 + (i % 4) * 0.002,
  }));

  function renderSoundCanvas() {
    const { ctx, width: w, height: h } = sndState;
    if (w > 0 && h > 0) {
      ctx.clearRect(0, 0, w, h);
      tSnd += 0.03;

      const cx = w * 0.5;
      const cy = h * 0.48;
      const maxR = Math.min(w, h) * 0.4;

      ctx.lineWidth = 1.4;
      for (let layer = 0; layer < 2; layer++) {
        ctx.strokeStyle = layer === 0 ? 'rgba(98, 167, 234, 0.72)' : 'rgba(243, 238, 227, 0.26)';
        ctx.beginPath();
        for (let x = 24; x <= w - 24; x += 6) {
          const norm = (x - 24) / (w - 48);
          const env = Math.sin(norm * Math.PI);
          const amp = (layer === 0 ? 22 : 14) * env;
          const y = cy + Math.sin(norm * 14 + tSnd * (layer === 0 ? 1.8 : -1.2)) * amp;
          if (x === 24) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      for (let i = 1; i <= 3; i++) {
        ctx.strokeStyle = 'rgba(243, 238, 227, 0.14)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, (maxR / 3) * i + Math.sin(tSnd - i) * 3, 0, Math.PI * 2);
        ctx.stroke();
      }

      const pts = constellation.map((n) => {
        n.angle += n.speed;
        return {
          x: cx + Math.cos(n.angle) * (maxR * n.orbit * 2.3),
          y: cy + Math.sin(n.angle) * (maxR * n.orbit * 1.85),
        };
      });

      ctx.strokeStyle = 'rgba(243, 238, 227, 0.24)';
      ctx.lineWidth = 0.8;
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dist = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
          if (dist < maxR * 0.95) {
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
      }

      pts.forEach((p, idx) => {
        ctx.fillStyle = idx % 3 === 0 ? '#62A7EA' : '#F3EEE3';
        ctx.beginPath();
        ctx.arc(p.x, p.y, idx % 3 === 0 ? 3.5 : 2.3, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(243, 238, 227, 0.72)';
      ctx.fillText('MATCH_INDEX // 94.8% SYNC', 24, h - 18);
    }
    requestAnimationFrame(renderSoundCanvas);
  }
  renderSoundCanvas();

  const asifState = setupRetinaCanvas('canvas-asif');
  let tAsif = 0;

  const phi = (1 + Math.sqrt(5)) / 2;
  const rawVerts = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
  ];
  const polyEdges = [];
  for (let i = 0; i < rawVerts.length; i++) {
    for (let j = i + 1; j < rawVerts.length; j++) {
      const d = Math.hypot(
        rawVerts[i][0] - rawVerts[j][0],
        rawVerts[i][1] - rawVerts[j][1],
        rawVerts[i][2] - rawVerts[j][2]
      );
      if (d < 2.1) polyEdges.push([i, j]);
    }
  }

  function renderAsifCanvas() {
    const { ctx, width: w, height: h } = asifState;
    if (w > 0 && h > 0) {
      ctx.clearRect(0, 0, w, h);
      tAsif += 0.014;

      const cx = w * 0.5;
      const cy = h * 0.52;
      const scaleBase = Math.min(w, h) * 0.19;
      const fov = 420;

      const cosX = Math.cos(tAsif * 0.7), sinX = Math.sin(tAsif * 0.7);
      const cosY = Math.cos(tAsif), sinY = Math.sin(tAsif);

      const project3D = (vx, vy, vz) => {
        const y1 = vy * cosX - vz * sinX;
        const z1 = vy * sinX + vz * cosX;
        const x2 = vx * cosY + z1 * sinY;
        const z2 = -vx * sinY + z1 * cosY;
        const s = fov / (fov + z2 * scaleBase + 220);
        return { x: cx + x2 * scaleBase * s, y: cy + y1 * scaleBase * s, z: z2 };
      };

      const origin = project3D(0, 0, 0);
      const axes = [
        { pt: project3D(2.3, 0, 0), label: 'X', color: '#62A7EA' },
        { pt: project3D(0, -2.3, 0), label: 'Y', color: 'rgba(243, 238, 227, 0.6)' },
        { pt: project3D(0, 0, 2.3), label: 'Z', color: 'rgba(243, 238, 227, 0.6)' },
      ];
      ctx.font = '10px "JetBrains Mono", monospace';
      axes.forEach((ax) => {
        ctx.strokeStyle = ax.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(origin.x, origin.y);
        ctx.lineTo(ax.pt.x, ax.pt.y);
        ctx.stroke();
        ctx.fillStyle = ax.color;
        ctx.fillText(ax.label, ax.pt.x + 5, ax.pt.y + 3);
      });

      const projected = rawVerts.map(([x, y, z]) => project3D(x, y, z));

      ctx.lineWidth = 1.1;
      polyEdges.forEach(([a, b]) => {
        const pa = projected[a];
        const pb = projected[b];
        const front = (pa.z + pb.z) < 0;
        ctx.strokeStyle = front ? 'rgba(243, 238, 227, 0.78)' : 'rgba(98, 167, 234, 0.24)';
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      });

      projected.forEach((p, idx) => {
        ctx.fillStyle = idx % 3 === 0 ? '#62A7EA' : '#F3EEE3';
        ctx.beginPath();
        ctx.arc(p.x, p.y, idx % 3 === 0 ? 3 : 2, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = 'rgba(243, 238, 227, 0.72)';
      ctx.fillText('SPATIAL_WEBGL // R3F + GSAP', 24, h - 18);
    }
    requestAnimationFrame(renderAsifCanvas);
  }
  renderAsifCanvas();

  const projectCatalog = {
    'driver-monitoring': {
      index: 'PROJECT 01 / 04',
      title: 'Driver Monitoring System',
      status: 'OPEN SOURCE',
      inDev: false,
      description:
        'The Driver Monitoring System is an intelligent real-time computer vision application designed to detect driver drowsiness and phone usage while driving. It uses machine learning and image processing techniques to keep drivers safe by sending instant alerts (audio beeps + SMS notifications) when dangerous behavior is detected.',
      highlights: [
        'Real-time facial landmark tracking and drowsiness detection pipeline.',
        'Automated phone usage identification to curb distracted driving.',
        'Instant multi-channel safety alert system combining local audio beeps and SMS notifications.',
      ],
      tags: ['Computer Vision', 'Python', 'OpenCV', 'Machine Learning', 'Real-Time Alerts'],
      github: 'https://github.com/noorainsiddiqa/driver-monitoring-system',
    },
    'cpu-simulator': {
      index: 'PROJECT 02 / 04',
      title: 'CPU-Simulator',
      status: 'OPEN SOURCE',
      inDev: false,
      description:
        'This project presents a desktop-based CPU Scheduling Simulator developed using Python. The simulator demonstrates classical CPU scheduling algorithms, including FCFS, SJF, SRTF, Priority, and Round Robin.',
      highlights: [
        'Implements five classical operating system scheduling strategies: FCFS, SJF, SRTF, Priority, and Round Robin.',
        'Visualizes process execution order and scheduling behavior in a desktop application.',
        'Built in Python to make OS process management concepts interactive and easy to compare.',
      ],
      tags: ['Python', 'OS Scheduling', 'FCFS / SJF / SRTF', 'Priority & Round Robin', 'Desktop App'],
      github: 'https://github.com/noorainsiddiqa/CPU-Simulator',
    },
    'soundspace': {
      index: 'PROJECT 03 / 04',
      title: 'SoundSpace',
      status: 'OPEN SOURCE',
      inDev: false,
      description:
        'SoundSpace is a campus-exclusive, AI-powered friendship discovery platform that connects students based on music taste compatibility using Spotify listening data.',
      highlights: [
        'Leverages Spotify listening data to compute music taste compatibility across campus peers.',
        'AI-driven discovery engine tailored for authentic student community connections.',
        'Full-stack web platform engineered for clean onboarding and social interaction.',
      ],
      tags: ['Full Stack', 'AI Matching', 'Spotify API', 'Web Platform'],
      github: 'https://github.com/noorainsiddiqa/SoundSpaceweb',
    },
    'asif-portfolio': {
      index: 'PROJECT 04 / 04',
      title: 'Asif Ali Ahmed Portfolio',
      status: 'IN DEVELOPMENT',
      inDev: true,
      description:
        'Currently in active development — an interactive 3D web developer portfolio pushing the limits of modern web technologies by blending spatial WebGL computing, complex React ecosystems, and highly optimized frontend engineering.',
      highlights: [
        'Spatial WebGL & Three.js scenes integrated seamlessly with React architecture.',
        'Choreographed GSAP motion design tuned for smooth 60fps interaction.',
        'Active client build focused on high-performance frontend craft and visual storytelling.',
      ],
      tags: ['React', 'Three.js', 'WebGL', 'GSAP', 'Frontend Engineering'],
      github: null,
    },
  };

  const drawer = document.getElementById('project-drawer');
  const closeDrawerBtn = document.getElementById('close-drawer');

  const openProjectDrawer = (key) => {
    const item = projectCatalog[key];
    if (!item) return;

    document.getElementById('drawer-index').textContent = item.index;
    document.getElementById('drawer-title').textContent = item.title;
    document.getElementById('drawer-description').textContent = item.description;

    document.getElementById('drawer-status-wrap').innerHTML = item.inDev
      ? `<span class="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-glacier/50 bg-glacier/15 font-mono text-[11px] uppercase tracking-widest text-glacier"><span class="w-2 h-2 rounded-full bg-glacier pulse-dot"></span>IN DEVELOPMENT</span>`
      : `<span class="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-hairline bg-surface font-mono text-[11px] uppercase tracking-widest text-muted">${item.status}</span>`;

    document.getElementById('drawer-highlights').innerHTML = item.highlights
      .map(
        (pt, i) =>
          `<li class="flex items-start gap-3"><span class="font-mono text-xs text-glacier mt-1">0${i + 1}</span><span>${pt}</span></li>`
      )
      .join('');

    document.getElementById('drawer-tags').innerHTML = item.tags
      .map(
        (tag) =>
          `<span class="px-3 py-1.5 rounded-full border border-hairline bg-surface font-mono text-xs text-cream">${tag}</span>`
      )
      .join('');

    const footerEl = document.getElementById('drawer-footer');
    if (item.github) {
      footerEl.innerHTML = `
        <a href="${item.github}" target="_blank" rel="noopener noreferrer" class="block w-full text-center px-6 py-4 rounded-full bg-glacier text-navy font-mono text-xs font-medium uppercase tracking-widest hover:bg-cream transition-colors">
          VIEW REPOSITORY ON GITHUB ↗
        </a>
      `;
    } else {
      footerEl.innerHTML = `
        <div class="w-full text-center px-6 py-4 rounded-full border border-glacier/50 bg-glacier/15 text-glacier font-mono text-xs uppercase tracking-widest">
          ● IN DEVELOPMENT — ACTIVE BUILD
        </div>
      `;
    }

    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeProjectDrawer = () => {
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('.project-card').forEach((card) => {
    card.addEventListener('click', () => {
      openProjectDrawer(card.getAttribute('data-project'));
    });
  });

  document.querySelectorAll('[data-open-project]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openProjectDrawer(btn.getAttribute('data-open-project'));
    });
  });

  closeDrawerBtn.addEventListener('click', closeProjectDrawer);
  drawer.addEventListener('click', (e) => {
    if (e.target === drawer) closeProjectDrawer();
  });

  const filterBtns = document.querySelectorAll('.stack-filter-btn');
  const stackCards = document.querySelectorAll('.stack-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.getAttribute('data-filter');

      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('bg-glacier', active);
        b.classList.toggle('text-navy', active);
        b.classList.toggle('border-glacier', active);
        b.classList.toggle('font-medium', active);

        b.classList.toggle('bg-surface', !active);
        b.classList.toggle('text-muted', !active);
        b.classList.toggle('border-hairline', !active);
      });

      stackCards.forEach((card) => {
        const match = selected === 'all' || card.getAttribute('data-category') === selected;
        card.classList.toggle('hidden', !match);
      });
    });
  });

  const copyEmailBtn = document.getElementById('copy-email-btn');
  const toastEl = document.getElementById('toast');
  const toastText = document.getElementById('toast-text');
  let toastTimer = null;

  const showToast = (msg) => {
    toastText.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2400);
  };

  copyEmailBtn.addEventListener('click', () => {
    const email = 'noorainsiddiqa@gmail.com';
    const textarea = document.createElement('textarea');
    textarea.value = email;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();

    try {
      document.execCommand('copy');
      showToast('EMAIL COPIED');
    } catch {
      showToast('COPY UNAVAILABLE');
    }
    document.body.removeChild(textarea);
  });

  document.getElementById('back-to-top').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeProjectDrawer();
      closeMobileMenu();
    }
  });
});