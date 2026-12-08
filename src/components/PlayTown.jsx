import { useEffect, useRef, useState } from 'react';
import aldwinImg from '../assets/aldwin.png';
import quizforgeDashboard from '../assets/quizforge-dashboard.png';
import quizforgeLogin from '../assets/quizforge-login.png';
import residenciaDashboard from '../assets/residencia-dashboard.png';
import residenciaLogin from '../assets/residencia-login.png';
import './PlayTown.css';

const WORLD_W = 2200;
const WORLD_H = 1400;
const FACADE_H = 44;
const CAR_RADIUS = 24;

const BUILDINGS = [
  { id: 'quizforge', n: 'QuizForge', x: 420, y: 170, w: 420, h: 200, c: '#1A3FD1' },
  { id: 'residencia', n: 'Residencia', x: 1000, y: 170, w: 420, h: 200, c: '#2F7D4F' },
  { id: 'contact', n: 'Contact', x: 1580, y: 170, w: 360, h: 200, c: '#D99A1E' },
  { id: 'tools', n: 'Skills', x: 420, y: 840, w: 420, h: 200, c: '#0F6E7A' },
  { id: 'background', n: 'About', x: 1000, y: 840, w: 420, h: 200, c: '#D9622B' },
  { id: 'mindset', n: 'How I work', x: 1580, y: 840, w: 360, h: 200, c: '#44566C' },
].map((b) => ({
  ...b,
  sol: [b.x, b.y, b.w, b.h + FACADE_H],
  door: [b.x + b.w / 2 - 45, b.y + b.h + FACADE_H, 90, 64],
}));

const ROADS = [
  [0, 470, WORLD_W, 100],
  [0, 1140, WORLD_W, 100],
  [110, 470, 100, 770],
  [1990, 470, 100, 770],
];

const BILLBOARD = [1500, 640, 440, 140];
const POND = [1580, 830, 380, 220];
const TXT_RECT = [140, 620, 1300, 200];
const PADDY = [230, 1255, 1720, 145];
const SOLIDS = [...BUILDINGS.map((b) => b.sol), BILLBOARD];

const TRICYCLE_LOOP = [
  [135, 495],
  [2065, 495],
  [2065, 1215],
  [135, 1215],
];

function inRect(x, y, r, m) {
  return x > r[0] - m && x < r[0] + r[2] + m && y > r[1] - m && y < r[1] + r[3] + m;
}

function isBlocked(x, y, m) {
  const zones = [
    ...ROADS,
    POND,
    TXT_RECT,
    PADDY,
    BILLBOARD,
    ...BUILDINGS.map((b) => b.sol),
    ...BUILDINGS.map((b) => b.door),
  ];
  return zones.some((r) => inRect(x, y, r, m));
}

function drawRoundedRect(g, x, y, w, h, r) {
  g.beginPath();
  if (g.roundRect) {
    g.roundRect(x, y, w, h, r);
  } else {
    g.rect(x, y, w, h);
  }
}

/** Interactive 2D jeepney town view rendered at /play with building dialogs and Portfolio view return. */
export default function PlayTown({ onExit }) {
  const canvasRef = useRef(null);
  const miniRef = useRef(null);
  const closeBtnRef = useRef(null);

  const [openId, setOpenId] = useState(null);
  const [visited, setVisited] = useState({});
  const [introGone, setIntroGone] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [night, setNight] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches,
  );

  const stateRef = useRef({
    openId: null,
    night: false,
    visitedCount: 0,
    toasted: false,
    car: { x: 330, y: 520, a: 0, v: 0 },
    lastIn: null,
    moved: false,
  });

  useEffect(() => {
    stateRef.current.openId = openId;
  }, [openId]);

  useEffect(() => {
    stateRef.current.night = night;
  }, [night]);

  const markVisited = (id) => {
    setVisited((prev) => {
      if (prev[id]) return prev;
      const next = { ...prev, [id]: true };
      stateRef.current.visitedCount = Object.keys(next).length;
      return next;
    });
  };

  const openPanel = (id) => {
    markVisited(id);
    setOpenId(id);
    window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 0);
  };

  const closePanel = () => {
    if (!stateRef.current.openId) return;
    if (stateRef.current.visitedCount === 6 && !stateRef.current.toasted) {
      stateRef.current.toasted = true;
      setShowToast(true);
    }
    setOpenId(null);
    canvasRef.current?.focus();
  };

  const driveTo = (id) => {
    if (stateRef.current.openId) closePanel();
    const building = BUILDINGS.find((b) => b.id === id);
    if (!building) return;
    const car = stateRef.current.car;
    car.x = building.door[0] + 45;
    car.y = building.door[1] + 40;
    car.a = Math.PI / 2;
    car.v = 0;
    stateRef.current.lastIn = id;
    stateRef.current.moved = true;
    setIntroGone(true);
    openPanel(id);
  };

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return undefined;
    const ctx = cv.getContext('2d');
    if (!ctx) return undefined;

    const st = document.createElement('canvas');
    st.width = WORLD_W;
    st.height = WORLD_H;

    const tk = document.createElement('canvas');
    tk.width = WORLD_W;
    tk.height = WORLD_H;

    const ov = document.createElement('canvas');
    const portrait = new Image();
    let animId = 0;
    let alive = true;

    let seed = 7;
    const rnd = () => {
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    const drawPalm = (g, x, y, s) => {
      g.fillStyle = 'rgba(0,0,0,.12)';
      g.beginPath();
      g.ellipse(x + 10, y + 12, s * 0.9, s * 0.7, 0, 0, 7);
      g.fill();
      for (let i = 0; i < 8; i++) {
        g.save();
        g.translate(x, y);
        g.rotate((i * Math.PI) / 4 + rnd() * 0.3);
        g.fillStyle = i % 2 ? '#4E8A45' : '#5FA054';
        g.beginPath();
        g.ellipse(s * 0.55, 0, s * 0.62, s * 0.16, 0, 0, 7);
        g.fill();
        g.restore();
      }
      g.fillStyle = '#8A6A3E';
      g.beginPath();
      g.arc(x, y, s * 0.14, 0, 7);
      g.fill();
    };

    const drawBush = (g, x, y, s) => {
      g.fillStyle = 'rgba(0,0,0,.1)';
      g.beginPath();
      g.ellipse(x + 6, y + 8, s, s * 0.8, 0, 0, 7);
      g.fill();
      g.fillStyle = '#6C9B4C';
      g.beginPath();
      g.arc(x, y, s, 0, 7);
      g.fill();
      g.fillStyle = '#86B261';
      g.beginPath();
      g.arc(x - s * 0.25, y - s * 0.25, s * 0.6, 0, 7);
      g.fill();
    };

    const buildStaticWorld = () => {
      const g = st.getContext('2d');
      if (!g) return;
      g.fillStyle = '#D3E2B4';
      g.fillRect(0, 0, WORLD_W, WORLD_H);
      g.fillStyle = 'rgba(255,255,255,.07)';
      for (let i = 0; i < WORLD_H; i += 120) g.fillRect(0, i, WORLD_W, 60);

      seed = 3;
      g.fillStyle = 'rgba(60,110,60,.2)';
      for (let i = 0; i < 800; i++) g.fillRect(rnd() * WORLD_W, rnd() * WORLD_H, 2, 6);

      g.fillStyle = '#BFD58A';
      g.fillRect(PADDY[0] + 10, PADDY[1] + 20, PADDY[2] - 20, PADDY[3] - 20);
      for (let i = 0; i < 5; i++) {
        g.fillStyle = i % 2 ? '#A9C777' : '#B7D083';
        g.fillRect(PADDY[0] + 10, PADDY[1] + 26 + i * 22, PADDY[2] - 20, 16);
      }
      g.fillStyle = 'rgba(255,255,255,.35)';
      for (let i = 0; i < 9; i++) g.fillRect(260 + i * 190, PADDY[1] + 30, 90, 3);

      ROADS.forEach((r) => {
        g.fillStyle = '#D9D3C5';
        g.fillRect(r[0] - (r[0] ? 12 : 0), r[1] - 12, r[2] + 24, r[3] + 24);
      });
      ROADS.forEach((r) => {
        g.fillStyle = '#43474E';
        g.fillRect(r[0], r[1], r[2], r[3]);
      });

      g.strokeStyle = '#F2E7B8';
      g.lineWidth = 4;
      g.setLineDash([30, 26]);
      g.beginPath();
      g.moveTo(0, 520);
      g.lineTo(WORLD_W, 520);
      g.moveTo(0, 1190);
      g.lineTo(WORLD_W, 1190);
      g.moveTo(160, 470);
      g.lineTo(160, 1240);
      g.moveTo(2040, 470);
      g.lineTo(2040, 1240);
      g.stroke();
      g.setLineDash([]);

      BUILDINGS.forEach((b) => {
        const cx = b.x + b.w / 2;
        const ry = b.y < 500 ? 470 : 1140;
        g.fillStyle = 'rgba(255,255,255,.85)';
        for (let j = 0; j < 6; j++) g.fillRect(cx - 48 + j * 17, ry + 8, 9, 84);
      });

      for (let i = 300; i < 2000; i += 260) {
        [452, 1126].forEach((ly) => {
          g.fillStyle = 'rgba(255,236,160,.3)';
          g.beginPath();
          g.arc(i, ly + 4, 30, 0, 7);
          g.fill();
          g.fillStyle = '#55585E';
          g.beginPath();
          g.arc(i, ly + 4, 5, 0, 7);
          g.fill();
        });
      }

      g.fillStyle = 'rgba(255,255,255,.92)';
      g.font = '800 88px Archivo, sans-serif';
      g.fillText('Aldwin F. De Castro Jr.', 160, 730);
      g.font = '600 30px Archivo, sans-serif';
      g.fillText('Build. Learn. Improve. Drive up to a building to open it.', 166, 790);

      seed = 7;
      for (let i = 0, k = 0; i < 500 && k < 95; i++) {
        const x = rnd() * WORLD_W;
        const y = rnd() * WORLD_H;
        if (isBlocked(x, y, 50)) continue;
        k++;
        if (rnd() < 0.62) drawPalm(g, x, y, 34 + rnd() * 14);
        else drawBush(g, x, y, 16 + rnd() * 10);
      }

      const o = BILLBOARD;
      g.fillStyle = 'rgba(0,0,0,.15)';
      g.fillRect(o[0] + 12, o[1] + 14, o[2], o[3]);
      g.fillStyle = '#7A5B3A';
      g.fillRect(o[0] + 50, o[1] + o[3] - 8, 16, 24);
      g.fillRect(o[0] + o[2] - 66, o[1] + o[3] - 8, 16, 24);
      g.fillStyle = '#1A3FD1';
      drawRoundedRect(g, o[0], o[1], o[2], o[3] - 6, 10);
      g.fill();

      if (portrait.complete && portrait.naturalWidth) {
        g.save();
        drawRoundedRect(g, o[0] + 12, o[1] + 12, 100, 100, 8);
        g.clip();
        g.drawImage(portrait, o[0] + 12, o[1] + 12, 100, 100);
        g.restore();
      }

      g.fillStyle = '#F6EEEA';
      g.font = '800 26px Archivo, sans-serif';
      g.fillText('Aldwin F.', o[0] + 128, o[1] + 48);
      g.fillText('De Castro Jr.', o[0] + 128, o[1] + 78);
      g.font = '600 15px Archivo, sans-serif';
      g.fillText('BSIT 2027 · Open to OJT', o[0] + 128, o[1] + 104);

      BUILDINGS.forEach((b) => {
        const { x, y, w, h, door: d } = b;
        g.save();
        g.shadowColor = 'rgba(20,30,10,.3)';
        g.shadowBlur = 24;
        g.shadowOffsetX = 16;
        g.shadowOffsetY = 18;
        g.fillStyle = b.c;
        g.fillRect(x, y, w, h + FACADE_H);
        g.restore();

        g.fillStyle = b.c;
        g.fillRect(x, y, w, h);
        g.strokeStyle = 'rgba(0,0,0,.09)';
        g.lineWidth = 2;
        for (let k = 14; k < h; k += 18) {
          g.beginPath();
          g.moveTo(x, y + k);
          g.lineTo(x + w, y + k);
          g.stroke();
        }
        g.fillStyle = 'rgba(255,255,255,.14)';
        g.fillRect(x, y, w, 8);
        g.fillStyle = 'rgba(0,0,0,.18)';
        g.fillRect(x, y + h - 8, w, 8);
        g.strokeStyle = 'rgba(0,0,0,.25)';
        g.lineWidth = 6;
        g.strokeRect(x + 3, y + 3, w - 6, h - 6);

        g.fillStyle = '#F6EEEA';
        drawRoundedRect(g, x + w / 2 - 150, y + h / 2 - 30, 300, 60, 10);
        g.fill();
        g.fillStyle = b.c;
        g.textAlign = 'center';
        g.font = '800 36px Archivo, sans-serif';
        g.fillText(b.n, x + w / 2, y + h / 2 + 13);
        g.textAlign = 'left';

        g.fillStyle = 'rgba(0,0,0,.34)';
        g.fillRect(x, y + h, w, FACADE_H);
        for (let k = 0; k < 8; k++) {
          g.fillStyle = k % 2 ? '#F6EEEA' : b.c;
          g.fillRect(x + w / 2 - 48 + k * 12, y + h + 2, 12, 20);
        }
        g.fillStyle = '#2B2223';
        g.fillRect(x + w / 2 - 16, y + h + 25, 32, FACADE_H - 25);

        for (let k = 0; k < 3; k++) {
          [x + 28 + k * 52, x + w - 28 - 34 - k * 52].forEach((wx) => {
            g.fillStyle = '#BFE0EA';
            g.fillRect(wx, y + h + 10, 34, 24);
            g.strokeStyle = 'rgba(0,0,0,.4)';
            g.lineWidth = 2;
            g.strokeRect(wx, y + h + 10, 34, 24);
          });
        }

        if (b.id === 'quizforge' || b.id === 'residencia') {
          const fx = x + w - 44;
          const fy = y + 24;
          g.fillStyle = '#DDDDDD';
          g.fillRect(fx, fy, 3, 64);
          g.fillStyle = '#0038A8';
          g.fillRect(fx + 3, fy, 32, 10);
          g.fillStyle = '#F2B418';
          g.fillRect(fx + 3, fy + 10, 32, 10);
          g.fillStyle = '#FFFFFF';
          g.beginPath();
          g.moveTo(fx + 3, fy);
          g.lineTo(fx + 3, fy + 20);
          g.lineTo(fx + 17, fy + 10);
          g.fill();
        }

        if (b.id === 'tools') {
          [
            [x + w - 52, y + 42],
            [x + w - 52, y + 86],
            [x + w - 100, y + 64],
          ].forEach((p) => {
            g.fillStyle = '#222222';
            g.beginPath();
            g.arc(p[0], p[1], 19, 0, 7);
            g.fill();
            g.fillStyle = '#666666';
            g.beginPath();
            g.arc(p[0], p[1], 8, 0, 7);
            g.fill();
          });
        }

        if (b.id === 'background') {
          g.fillStyle = '#8A5A3C';
          g.fillRect(x + 36, y + 24, 30, 30);
          g.fillStyle = 'rgba(255,255,255,.55)';
          g.beginPath();
          g.arc(x + 52, y + 14, 9, 0, 7);
          g.arc(x + 64, y + 4, 7, 0, 7);
          g.fill();
        }

        if (b.id === 'contact') {
          g.fillStyle = '#F2B418';
          g.fillRect(d[0] + d[2] + 14, d[1] + 12, 18, 26);
          g.fillStyle = '#FFFFFF';
          g.fillRect(d[0] + d[2] + 18, d[1] + 18, 10, 3);
        }

        g.fillStyle = '#E6DFCB';
        drawRoundedRect(g, d[0], d[1], d[2], d[3], 8);
        g.fill();
        g.fillStyle = '#8A836B';
        g.textAlign = 'center';
        g.font = '700 15px Archivo, sans-serif';
        g.fillText('Park here', d[0] + 45, d[1] + 40);
        g.textAlign = 'left';
      });
    };

    portrait.onload = buildStaticWorld;
    portrait.src = aldwinImg;
    buildStaticWorld();
    if (document.fonts?.load) {
      document.fonts.load('800 40px Archivo').then(() => {
        if (alive) buildStaticWorld();
      });
    }

    const tricycles = [
      { s: 0, d: 300, c: '#2E7D6B', x: 0, y: 0, a: 0 },
      { s: 2, d: 900, c: '#D9A21E', x: 0, y: 0, a: 0 },
    ];

    const stepTricycle = (tr, dt) => {
      let a = TRICYCLE_LOOP[tr.s];
      let b = TRICYCLE_LOOP[(tr.s + 1) % 4];
      let len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      tr.d += dt * 140;
      if (tr.d >= len) {
        tr.d -= len;
        tr.s = (tr.s + 1) % 4;
        a = TRICYCLE_LOOP[tr.s];
        b = TRICYCLE_LOOP[(tr.s + 1) % 4];
        len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      }
      const f = tr.d / len;
      tr.x = a[0] + (b[0] - a[0]) * f;
      tr.y = a[1] + (b[1] - a[1]) * f;
      tr.a = Math.atan2(b[1] - a[1], b[0] - a[0]);
    };
    tricycles.forEach((tr) => stepTricycle(tr, 0));

    let dpr = 1;
    let dt0 = 0;
    let dtg = 0.016;
    let dustT = 0;
    let honkT = 0;
    let audioCtx = null;
    let dust = [];
    const keys = {};
    let ptr = null;
    const cam = { x: 0, y: 0, fx: 0, fy: 0, z: 1, s: false };

    const honk = () => {
      honkT = 1;
      try {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        audioCtx = audioCtx || new Audio();
        [330, 262].forEach((f) => {
          const o = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          o.type = 'square';
          o.frequency.value = f;
          g.gain.value = 0.05;
          o.connect(g);
          g.connect(audioCtx.destination);
          o.start();
          o.stop(audioCtx.currentTime + 0.22);
        });
      } catch {
        // Ignore audio restrictions in browsers without user gesture
      }
    };

    // Size the drawing buffer from the canvas's real CSS size, not window.inner*,
    // so it stays correct when mobile browser bars show or hide.
    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.max(1, Math.round(cv.clientWidth * dpr));
      cv.height = Math.max(1, Math.round(cv.clientHeight * dpr));
    };
    resize();

    const drawCar = () => {
      const car = stateRef.current.car;
      ctx.save();
      ctx.translate(car.x, car.y);
      ctx.rotate(car.a);
      ctx.fillStyle = 'rgba(0,0,0,.22)';
      drawRoundedRect(ctx, -46, -12, 104, 40, 12);
      ctx.fill();

      ctx.fillStyle = '#1C1C1C';
      [
        [-32, -25],
        [22, -25],
        [-32, 19],
        [22, 19],
      ].forEach((w) => ctx.fillRect(w[0], w[1], 18, 7));

      ctx.fillStyle = '#F2B418';
      drawRoundedRect(ctx, -50, -20, 100, 40, 10);
      ctx.fill();

      ctx.fillStyle = '#F7C84A';
      drawRoundedRect(ctx, 24, -15, 26, 30, 8);
      ctx.fill();

      ctx.fillStyle = '#1A3FD1';
      ctx.fillRect(-50, -17, 76, 3);
      ctx.fillRect(-50, 14, 76, 3);
      ctx.fillStyle = '#1F4FA8';
      ctx.fillRect(-50, -13, 76, 2);
      ctx.fillRect(-50, 11, 76, 2);

      ctx.fillStyle = '#EFE7D3';
      drawRoundedRect(ctx, -44, -14, 62, 28, 6);
      ctx.fill();

      ctx.strokeStyle = 'rgba(0,0,0,.12)';
      ctx.lineWidth = 1.5;
      for (let k = -36; k <= 14; k += 10) {
        ctx.beginPath();
        ctx.moveTo(k, -13);
        ctx.lineTo(k, 13);
        ctx.stroke();
      }

      ctx.fillStyle = '#27394A';
      drawRoundedRect(ctx, 20, -12, 7, 24, 2);
      ctx.fill();
      ctx.fillStyle = '#CFCFCF';
      ctx.fillRect(49, -8, 3, 16);
      ctx.fillStyle = '#FFE27A';
      ctx.fillRect(48, -15, 4, 6);
      ctx.fillRect(48, 9, 4, 6);
      ctx.fillStyle = '#222222';
      ctx.fillRect(24, -24, 5, 4);
      ctx.fillRect(24, 20, 5, 4);
      ctx.restore();
    };

    const drawTricycle = (tr) => {
      ctx.save();
      ctx.translate(tr.x, tr.y);
      ctx.rotate(tr.a);
      ctx.fillStyle = 'rgba(0,0,0,.2)';
      drawRoundedRect(ctx, -30, -8, 64, 42, 8);
      ctx.fill();

      ctx.fillStyle = '#1C1C1C';
      [
        [-22, -22],
        [16, -6],
        [-22, 14],
      ].forEach((w) => ctx.fillRect(w[0], w[1], 12, 6));

      ctx.fillStyle = tr.c;
      drawRoundedRect(ctx, -30, -4, 34, 30, 8);
      ctx.fill();
      ctx.fillStyle = '#EFE7D3';
      drawRoundedRect(ctx, -26, 0, 24, 22, 6);
      ctx.fill();
      ctx.fillStyle = '#2B2B2B';
      drawRoundedRect(ctx, 4, -12, 30, 14, 6);
      ctx.fill();
      ctx.fillStyle = '#FFE27A';
      ctx.fillRect(33, -9, 3, 8);
      ctx.restore();
    };

    const drawNightOverlay = (z, cx, cy) => {
      const car = stateRef.current.car;
      const hx = car.x + Math.cos(car.a) * 120;
      const hy = car.y + Math.sin(car.a) * 120;
      const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, 190);
      g.addColorStop(0, 'rgba(255,238,170,.38)');
      g.addColorStop(1, 'rgba(255,238,170,0)');
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(hx, hy, 190, 0, 7);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';

      if (ov.width !== cv.width || ov.height !== cv.height) {
        ov.width = cv.width;
        ov.height = cv.height;
      }
      const o = ov.getContext('2d');
      if (!o) return;
      o.setTransform(1, 0, 0, 1, 0, 0);
      o.globalCompositeOperation = 'source-over';
      o.clearRect(0, 0, ov.width, ov.height);
      o.fillStyle = 'rgba(9,14,42,.64)';
      o.fillRect(0, 0, ov.width, ov.height);
      o.globalCompositeOperation = 'destination-out';

      const punchHole = (x, y, r, alpha) => {
        const sx = (x - cx) * z * dpr;
        const sy = (y - cy) * z * dpr;
        const rad = r * z * dpr;
        const q = o.createRadialGradient(sx, sy, 0, sx, sy, rad);
        q.addColorStop(0, `rgba(0,0,0,${alpha})`);
        q.addColorStop(1, 'rgba(0,0,0,0)');
        o.fillStyle = q;
        o.beginPath();
        o.arc(sx, sy, rad, 0, 7);
        o.fill();
      };

      punchHole(hx, hy, 200, 0.95);
      punchHole(car.x, car.y, 90, 0.8);
      for (let i = 300; i < 2000; i += 260) {
        punchHole(i, 456, 150, 0.9);
        punchHole(i, 1130, 150, 0.9);
      }
      BUILDINGS.forEach((b) => {
        punchHole(b.x + b.w / 2, b.y + b.h + FACADE_H, 170, 0.75);
        punchHole(b.x + b.w / 2, b.y + b.h / 2, 120, 0.35);
      });
      punchHole(BILLBOARD[0] + BILLBOARD[2] / 2, BILLBOARD[1] + BILLBOARD[3] / 2, 260, 0.75);
      tricycles.forEach((tr) => punchHole(tr.x, tr.y, 90, 0.7));

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(ov, 0, 0);
    };

    const drawMinimap = () => {
      const mm = miniRef.current;
      if (!mm) return;
      const g = mm.getContext('2d');
      if (!g) return;
      const car = stateRef.current.car;
      const k = mm.width / WORLD_W;
      g.clearRect(0, 0, mm.width, mm.height);
      g.drawImage(st, 0, 0, mm.width, mm.height);
      g.fillStyle = '#F2B418';
      g.beginPath();
      g.arc(car.x * k, car.y * k, 5, 0, 7);
      g.fill();
      g.strokeStyle = '#FFFFFF';
      g.lineWidth = 2;
      g.stroke();
      g.strokeRect(
        cam.x * k,
        cam.y * k,
        (cv.clientWidth / cam.z) * k,
        (cv.clientHeight / cam.z) * k,
      );
    };

    const step = (dt) => {
      const car = stateRef.current.car;
      tricycles.forEach((tr) => {
        stepTricycle(tr, dt);
        const dx = car.x - tr.x;
        const dy = car.y - tr.y;
        const d = Math.hypot(dx, dy);
        if (d < 46 && d > 0.01) {
          car.x += (dx / d) * (46 - d);
          car.y += (dy / d) * (46 - d);
          car.v *= 0.6;
        }
      });

      let th = 0;
      let sd = 0;
      if (!stateRef.current.openId) {
        if (keys.ArrowUp || keys.w) th = 1;
        if (keys.ArrowDown || keys.s) th = -0.6;
        if (keys.ArrowLeft || keys.a) sd = -1;
        if (keys.ArrowRight || keys.d) sd = 1;
        if (ptr) {
          const px = cam.x + ptr.x / cam.z;
          const py = cam.y + ptr.y / cam.z;
          const dx = px - car.x;
          const dy = py - car.y;
          const d = Math.hypot(dx, dy);
          if (d > 36) {
            let df = Math.atan2(dy, dx) - car.a;
            df = Math.atan2(Math.sin(df), Math.cos(df));
            sd = Math.max(-1, Math.min(1, df * 2.5));
            th = Math.min(1, d / 220);
          }
        }
      }

      car.v += th * 640 * dt;
      car.v -= car.v * 2.4 * dt;
      car.v = Math.max(-240, Math.min(440, car.v));
      car.a +=
        sd *
        2.8 *
        dt *
        Math.max(0.3, Math.min(1, Math.abs(car.v) / 140)) *
        (car.v < -5 ? -1 : 1);
      car.x += Math.cos(car.a) * car.v * dt;
      car.y += Math.sin(car.a) * car.v * dt;

      if (Math.abs(car.v) > 110) {
        const tg = tk.getContext('2d');
        if (tg) {
          tg.fillStyle = 'rgba(25,20,15,.1)';
          [-1, 1].forEach((s) => {
            tg.beginPath();
            tg.arc(
              car.x - Math.cos(car.a) * 30 - Math.sin(car.a) * s * 16,
              car.y - Math.sin(car.a) * 30 + Math.cos(car.a) * s * 16,
              3.2,
              0,
              7,
            );
            tg.fill();
          });
        }
      }

      car.x = Math.max(30, Math.min(WORLD_W - 30, car.x));
      car.y = Math.max(30, Math.min(WORLD_H - 30, car.y));

      SOLIDS.forEach((r) => {
        const cx = Math.max(r[0], Math.min(car.x, r[0] + r[2]));
        const cy = Math.max(r[1], Math.min(car.y, r[1] + r[3]));
        const dx = car.x - cx;
        const dy = car.y - cy;
        const d = Math.hypot(dx, dy);
        if (d < CAR_RADIUS) {
          if (d < 0.01) car.y = r[1] + r[3] + CAR_RADIUS;
          else {
            car.x += (dx / d) * (CAR_RADIUS - d);
            car.y += (dy / d) * (CAR_RADIUS - d);
          }
          car.v *= 0.7;
        }
      });

      if (Math.abs(car.v) > 40 && !stateRef.current.moved) {
        stateRef.current.moved = true;
        setIntroGone(true);
      }

      dustT -= dt;
      if (Math.abs(car.v) > 130 && dustT <= 0) {
        dustT = 0.05;
        dust.push({
          x: car.x - Math.cos(car.a) * 34,
          y: car.y - Math.sin(car.a) * 34,
          l: 1,
        });
      }
      dust.forEach((p) => {
        p.l -= dt * 1.6;
      });
      dust = dust.filter((p) => p.l > 0);

      let inside = null;
      BUILDINGS.forEach((b) => {
        if (inRect(car.x, car.y, b.door, 0)) inside = b.id;
      });
      if (inside && inside !== stateRef.current.lastIn && !stateRef.current.openId) {
        openPanel(inside);
      }
      stateRef.current.lastIn = inside;
    };

    const draw = (t) => {
      const car = stateRef.current.car;
      const W = cv.clientWidth;
      const H = cv.clientHeight;
      const z = Math.min(1, Math.max(0.62, W / 1000));
      const vw = W / z;
      const vh = H / z;
      const targetX = vw >= WORLD_W ? (WORLD_W - vw) / 2 : Math.max(0, Math.min(WORLD_W - vw, car.x - vw / 2));
      const targetY = vh >= WORLD_H ? (WORLD_H - vh) / 2 : Math.max(0, Math.min(WORLD_H - vh, car.y - vh / 2));
      if (!cam.s) {
        cam.fx = targetX;
        cam.fy = targetY;
        cam.s = true;
      }
      cam.fx += (targetX - cam.fx) * Math.min(1, dtg * 5);
      cam.fy += (targetY - cam.fy) * Math.min(1, dtg * 5);
      cam.x = cam.fx;
      cam.y = cam.fy;
      cam.z = z;

      ctx.setTransform(dpr * z, 0, 0, dpr * z, -cam.x * dpr * z, -cam.y * dpr * z);
      ctx.fillStyle = '#D3E2B4';
      ctx.fillRect(cam.x - 60, cam.y - 60, vw + 120, vh + 120);
      ctx.drawImage(st, 0, 0);
      ctx.drawImage(tk, 0, 0);

      const pulse = 0.45 + 0.55 * Math.sin(t / 260);
      BUILDINGS.forEach((b) => {
        const d = b.door;
        ctx.globalAlpha = pulse;
        ctx.strokeStyle = b.c;
        ctx.lineWidth = 5;
        ctx.setLineDash([14, 10]);
        ctx.strokeRect(d[0] + 5, d[1] + 5, d[2] - 10, d[3] - 10);
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
      });

      dust.forEach((p) => {
        ctx.fillStyle = `rgba(120,105,80,${p.l * 0.35})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 6 + (1 - p.l) * 10, 0, 7);
        ctx.fill();
      });

      tricycles.forEach(drawTricycle);
      drawCar();

      if (honkT > 0) {
        honkT -= dtg * 2.2;
        const r = 20 + (1 - honkT) * 90;
        ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, honkT)})`;
        ctx.lineWidth = 3;
        [0, 22].forEach((offset) => {
          ctx.beginPath();
          ctx.arc(
            car.x + Math.cos(car.a) * 50,
            car.y + Math.sin(car.a) * 50,
            r + offset,
            car.a - 0.6,
            car.a + 0.6,
          );
          ctx.stroke();
        });
      }

      if (stateRef.current.night) drawNightOverlay(z, cam.x, cam.y);
      drawMinimap();
    };

    const loop = (t) => {
      if (!alive) return;
      if (!dt0) dt0 = t;
      const dt = Math.min(0.05, (t - dt0) / 1000 || 0);
      dt0 = t;
      dtg = dt;
      step(dt);
      draw(t);
      animId = window.requestAnimationFrame(loop);
    };

    animId = window.requestAnimationFrame(loop);
    cv.focus();

    const onKeyDown = (e) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (e.key === 'Escape') {
        closePanel();
        return;
      }
      if (stateRef.current.openId) return;
      if (k === 'h' || k === ' ') {
        honk();
        e.preventDefault();
        return;
      }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(k)) {
        keys[k] = true;
        e.preventDefault();
      }
    };

    const onKeyUp = (e) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      keys[k] = false;
    };

    const onPointerDown = (e) => {
      ptr = { x: e.clientX, y: e.clientY };
      cv.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e) => {
      if (ptr) ptr = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = () => {
      ptr = null;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', resize);
    cv.addEventListener('pointerdown', onPointerDown);
    cv.addEventListener('pointermove', onPointerMove);
    cv.addEventListener('pointerup', onPointerUp);
    cv.addEventListener('pointercancel', onPointerUp);

    return () => {
      alive = false;
      window.cancelAnimationFrame(animId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', resize);
      window.removeEventListener('orientationchange', resize);
      cv.removeEventListener('pointerdown', onPointerDown);
      cv.removeEventListener('pointermove', onPointerMove);
      cv.removeEventListener('pointerup', onPointerUp);
      cv.removeEventListener('pointercancel', onPointerUp);
    };
  }, []);

  const visitedCount = Object.keys(visited).length;

  return (
    <div className="play-root">
      <canvas
        ref={canvasRef}
        id="c"
        tabIndex={0}
        onContextMenu={(e) => e.preventDefault()}
        aria-label="Interactive map of Aldwin's work. Drive the jeepney with arrow keys to a building to open a project."
      />

      <header className="play-hud">
        <a
          href="/"
          className="play-brand"
          aria-label="Aldwin F. De Castro Jr., back to portfolio"
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            onExit();
          }}
        >
          <span className="play-logo" aria-hidden="true">
            A
          </span>
          <span className="play-brand-name">Aldwin F. De Castro Jr.</span>
        </a>

        <nav className="play-places" aria-label="Places">
          {[
            { id: 'background', label: 'About', color: '#D9622B' },
            { id: 'quizforge', label: 'QuizForge', color: '#1A3FD1' },
            { id: 'residencia', label: 'Residencia', color: '#2F7D4F' },
            { id: 'tools', label: 'Skills', color: '#0F6E7A' },
            { id: 'mindset', label: 'How I work', color: '#44566C' },
            { id: 'contact', label: 'Contact', color: '#D99A1E' },
          ].map((place) => (
            <button
              key={place.id}
              type="button"
              style={{ '--c': place.color }}
              className={visited[place.id] ? 'done' : undefined}
              onClick={() => driveTo(place.id)}
            >
              {place.label}
            </button>
          ))}
        </nav>

        <div className="play-ctrl">
          <span className="play-chip" aria-live="polite">
            {visitedCount} of 6 visited
          </span>
          <button type="button" onClick={() => setNight((n) => !n)}>
            {night ? 'Day' : 'Night'}
          </button>
          <button type="button" onClick={onExit}>
            Portfolio view
          </button>
        </div>
      </header>

      <canvas
        ref={miniRef}
        className={`play-mm${introGone ? '' : ' hide'}`}
        width={360}
        height={229}
        aria-hidden="true"
      />

      <div className={`play-intro${introGone ? ' gone' : ''}`}>
        <p className="kick">Hi, I’m</p>
        <h1>
          Aldwin F.
          <br />
          De Castro Jr.
        </h1>
        <p className="role">Frontend developer</p>
        <p className="blurb">
          I build modern web applications that solve real problems, combining Laravel, React,
          relational databases, and AI integration.
        </p>
        <p className="how">
          Arrow keys or WASD to drive, H to honk. On touch, press and hold where you want to go.
        </p>
        <div className="play-btns">
          <button className="play-btn main" type="button" onClick={() => driveTo('quizforge')}>
            View projects
          </button>
          <a className="play-btn" href="mailto:decastroaldwin0@gmail.com">
            Email Aldwin
          </a>
          <button className="play-btn" type="button" onClick={onExit}>
            Portfolio view
          </button>
        </div>
      </div>

      <div className={`play-toast${showToast ? ' show' : ''}`} role="status">
        <b>You’ve seen everything.</b>
        <a href="mailto:decastroaldwin0@gmail.com">Email Aldwin</a>
        <button type="button" onClick={() => setShowToast(false)}>
          Dismiss
        </button>
      </div>

      {openId === 'background' && (
        <article
          className="play-panel open"
          style={{ '--c': '#D9622B' }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="t-background"
        >
          <div className="play-in">
            <div className="play-ph">
              <h2 id="t-background">About me</h2>
              <button
                ref={closeBtnRef}
                className="play-x"
                type="button"
                onClick={closePanel}
                aria-label="Close"
              >
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                  <path
                    d="M6 6l12 12M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>
              </button>
            </div>
            <p className="play-lede">Turning ideas into real solutions.</p>
            <p>
              I’m a BS Information Technology student at CCDI Sorsogon Campus. Most of my development
              experience comes from building academic and personal projects with Laravel, React,
              Node.js, relational databases, REST APIs, and AI APIs.
            </p>
            <h3>Practical experience over theory</h3>
            <p>
              While I don’t have formal corporate experience yet, I have hands-on experience
              building functional, end-to-end web applications. I take ownership of the entire
              workflow, from designing relational database schemas and API controllers to crafting
              clean, accessible frontends. My goal is to move from my academic foundation into an
              On-the-Job Training (OJT) position where I can contribute to real software products
              and learn alongside experienced engineering teams.
            </p>
            <ul className="play-list cols">
              <li>Laravel MVC</li>
              <li>React and Vite</li>
              <li>MySQL and PostgreSQL</li>
              <li>Groq AI and RAG</li>
            </ul>
            <h3>Academic and development journey</h3>
            <ol className="play-path">
              <li>
                <time>2023</time>
                <span>
                  <b>Started BS Information Technology.</b> CCDI Sorsogon Campus. Began formal IT
                  education, mastering programming fundamentals in C++ and database basics.
                </span>
              </li>
              <li>
                <time>2024–25</time>
                <span>
                  <b>Built web applications and systems.</b> Academic and local projects. Developed
                  complete CRUD systems with Laravel, MySQL, and REST APIs, including Residencia
                  for Barangay San Francisco.
                </span>
              </li>
              <li>
                <time>2026</time>
                <span>
                  <b>React, backend and AI integration.</b> QuizForge and an advanced stack.
                  Expanded into React with Vite, Express.js, PostgreSQL on Neon, and a Groq AI and
                  RAG pipeline for assessment generation.
                </span>
              </li>
              <li>
                <time>2027</time>
                <span>
                  <b>Expected BSIT graduation.</b> Completing degree requirements while preparing
                  for industry roles as a junior web or backend developer.
                </span>
              </li>
            </ol>
            <h3>Education</h3>
            <p>
              <b>Bachelor of Science in Information Technology</b>, CCDI Sorsogon Campus, 2023 to
              present. Expected graduation: 2027. A comprehensive IT education focused on software
              development, database architecture, network fundamentals, and full-stack web
              applications.
            </p>
            <p>
              <b>Currently focused on:</b> web development, backend development, database systems,
              software engineering, and AI-assisted applications.
            </p>
          </div>
        </article>
      )}

      {openId === 'quizforge' && (
        <article
          className="play-panel open"
          style={{ '--c': '#1A3FD1' }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="t-quizforge"
        >
          <div className="play-in">
            <div className="play-ph">
              <h2 id="t-quizforge">QuizForge</h2>
              <button
                ref={closeBtnRef}
                className="play-x"
                type="button"
                onClick={closePanel}
                aria-label="Close"
              >
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                  <path
                    d="M6 6l12 12M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>
              </button>
            </div>
            <span className="play-tag">Featured project · In development</span>
            <p className="play-lede">AI-driven exam generation and assessment platform.</p>
            <p>
              A web platform designed to help teachers generate assessments from uploaded learning
              materials using Retrieval-Augmented Generation.
            </p>
            <ul className="play-list cols">
              <li>PDF and DOCX learning material uploads</li>
              <li>AI-assisted exam generation (RAG)</li>
              <li>Retrieval-Augmented Generation</li>
              <li>Teacher-generated access codes</li>
            </ul>
            <img
              className="play-shot"
              src={quizforgeDashboard}
              alt="QuizForge editor: a PDF on the left and the question generator on the right"
              width={1024}
              height={467}
            />
            <div className="play-duo">
              <div>
                <h3>RAG assessment architecture</h3>
                <ol className="play-list">
                  <li>
                    <b>Course upload.</b> PDF and DOCX parsing and chunking.
                  </li>
                  <li>
                    <b>RAG context.</b> Grounded text embeddings.
                  </li>
                  <li>
                    <b>Groq Llama-3.</b> JSON-validated exam items.
                  </li>
                  <li>
                    <b>Code portal.</b> Timed entry and auto-scoring.
                  </li>
                </ol>
                <p className="play-stack">An end-to-end grounded question generation flow.</p>
              </div>
              <img
                className="play-shot"
                src={quizforgeLogin}
                alt="ExamGen login screen"
                width={1024}
                height={468}
              />
            </div>
            <p className="play-stack">
              <b>Built with</b> React, Vite, Express.js, Node.js, PostgreSQL, Neon, Groq API, RAG
            </p>
          </div>
        </article>
      )}

      {openId === 'residencia' && (
        <article
          className="play-panel open"
          style={{ '--c': '#2F7D4F' }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="t-residencia"
        >
          <div className="play-in">
            <div className="play-ph">
              <h2 id="t-residencia">Residencia</h2>
              <button
                ref={closeBtnRef}
                className="play-x"
                type="button"
                onClick={closePanel}
                aria-label="Close"
              >
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                  <path
                    d="M6 6l12 12M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>
              </button>
            </div>
            <span className="play-tag">Project #2 · Developed</span>
            <p className="play-lede">Barangay population monitoring system.</p>
            <p>
              An AI-capable resident and household management system designed for Barangay San
              Francisco, Bulusan, Sorsogon.
            </p>
            <ul className="play-list cols">
              <li>Resident and household management</li>
              <li>Population monitoring dashboard</li>
              <li>AI chatbot and automated report narratives</li>
              <li>Household summaries and age grouping</li>
            </ul>
            <img
              className="play-shot"
              src={residenciaDashboard}
              alt="Residencia population dashboard with resident, voter and household counts"
              width={1024}
              height={467}
            />
            <div className="play-duo">
              <p className="play-stack">
                <b>Built with</b> Laravel, PHP, MySQL, Groq API, Chart.js, Blade
              </p>
              <img
                className="play-shot"
                src={residenciaLogin}
                alt="Residencia sign-in screen"
                width={1024}
                height={467}
              />
            </div>
          </div>
        </article>
      )}

      {openId === 'tools' && (
        <article
          className="play-panel open"
          style={{ '--c': '#0F6E7A' }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="t-tools"
        >
          <div className="play-in">
            <div className="play-ph">
              <h2 id="t-tools">Technologies I work with</h2>
              <button
                ref={closeBtnRef}
                className="play-x"
                type="button"
                onClick={closePanel}
                aria-label="Close"
              >
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                  <path
                    d="M6 6l12 12M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>
              </button>
            </div>
            <h3>Backend and frameworks</h3>
            <p>Laravel, PHP, Eloquent ORM, Blade, MySQL, REST APIs, Node.js, Express.js</p>
            <h3>Frontend</h3>
            <p>React, Vite, Tailwind CSS, Bootstrap, Alpine.js, HTML5, CSS3, JavaScript</p>
            <h3>Tools and platforms</h3>
            <p>Git, GitHub, Laragon, Herd, VS Code, Groq API, Chart.js, PostgreSQL, Neon</p>
            <h3>Other</h3>
            <p>C++, C#, Windows Forms</p>
            <p className="play-stack">
              <b>Windows Forms:</b> designed graphical user interfaces and desktop form controls for
              Windows applications.
            </p>
          </div>
        </article>
      )}

      {openId === 'mindset' && (
        <article
          className="play-panel open"
          style={{ '--c': '#44566C' }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="t-mindset"
        >
          <div className="play-in">
            <div className="play-ph">
              <h2 id="t-mindset">How I approach development</h2>
              <button
                ref={closeBtnRef}
                className="play-x"
                type="button"
                onClick={closePanel}
                aria-label="Close"
              >
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                  <path
                    d="M6 6l12 12M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>
              </button>
            </div>
            <p className="play-lede">Core engineering principles guiding every line of code I write.</p>
            <h3>Build to learn</h3>
            <p className="play-quote">“I learn best by turning concepts into working applications.”</p>
            <p>
              Instead of just reading documentation, I create CRUD projects, design database tables,
              and wire up APIs to solidify my technical understanding.
            </p>
            <h3>Solve real problems</h3>
            <p className="play-quote">“I focus on building software that has a practical purpose.”</p>
            <p>
              Whether automating barangay resident records or simplifying teacher exam generation, I
              prioritize tools that solve genuine administrative and academic needs.
            </p>
            <h3>Keep improving</h3>
            <p className="play-quote">
              “I actively refine my understanding of frontend, backend, and system architecture.”
            </p>
            <p>
              I continually refine my patterns, progressing from structured Laravel MVC and PHP to
              React components, cloud databases, and AI integration.
            </p>
            <h3>Soft skills and core strengths</h3>
            <ul className="play-list cols">
              <li>Communication</li>
              <li>Teamwork</li>
              <li>Problem solving</li>
              <li>Adaptability</li>
              <li>Time management</li>
              <li>Fast learning</li>
            </ul>
            <p className="play-stack">
              <b>Fast learning:</b> eagerly researching documentation and building practical projects
              to master new technologies efficiently.
            </p>
          </div>
        </article>
      )}

      {openId === 'contact' && (
        <article
          className="play-panel open"
          style={{ '--c': '#D99A1E', '--on': '#1A1415' }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="t-contact"
        >
          <div className="play-in">
            <div className="play-ph">
              <h2 id="t-contact">Get in touch</h2>
              <button
                ref={closeBtnRef}
                className="play-x"
                type="button"
                onClick={closePanel}
                aria-label="Close"
              >
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                  <path
                    d="M6 6l12 12M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>
              </button>
            </div>
            <span className="play-tag">OJT and internship opportunities</span>
            <p className="play-lede">Let’s build something useful.</p>
            <p>
              I’m currently looking for an On-the-Job Training (OJT) opportunity where I can
              contribute my technical skills, learn from an experienced team, and gain real-world
              development experience.
            </p>
            <a className="play-mail" href="mailto:decastroaldwin0@gmail.com">
              decastroaldwin0@gmail.com
            </a>
            <p className="play-stack">
              GitHub: <a href="https://github.com/decastroaldwin0">github.com/decastroaldwin0</a>
              <br />
              Location: Sorsogon, Bicol Region, Philippines
            </p>
            <div className="play-btns">
              <a className="play-btn main" href="mailto:decastroaldwin0@gmail.com">
                Email me directly
              </a>
              <a className="play-btn" href="https://github.com/decastroaldwin0">
                View GitHub profile
              </a>
              <a className="play-btn" href="mailto:decastroaldwin0@gmail.com?subject=CV%20request">
                Request my CV
              </a>
            </div>
          </div>
        </article>
      )}
    </div>
  );
}