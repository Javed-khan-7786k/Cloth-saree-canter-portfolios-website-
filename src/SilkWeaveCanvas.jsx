import { useEffect, useRef } from 'react';

const PALETTE_MAP = {
  'sv-1': ['#f5ebd4', '#d8ab4e', '#fffaf0', '#b78428'],
  'sv-2': ['#1b3f87', '#3f6fc0', '#e5be6a', '#142d61'],
  'sv-3': ['#cf3e26', '#e8b938', '#267d4a', '#a82a18'],
  'sv-4': ['#b91654', '#e84582', '#f3d078', '#860e3b'],
  'sv-5': ['#105437', '#248c5f', '#e5be6a', '#0b3b26'],
  'sv-6': ['#890d20', '#c41e39', '#f2cc78', '#5b0714'],
  'sv-7': ['#531a64', '#8933a4', '#e5be6a', '#391046'],
  'sv-8': ['#d38d12', '#f7c348', '#fff5d4', '#a56907'],
  'sv-9': ['#0e5a63', '#198996', '#e5be6a', '#093f45'],
  'sv-10': ['#c44f0b', '#ef8126', '#fae096', '#913805'],
};

export default function SilkWeaveCanvas({ silks }) {
  const canvasRef = useRef(null);
  const animStateRef = useRef({
    unfurl: [0, 0, 0],
    prevIds: ['', '', ''],
    braid: 0,
    started: false,
  });

  useEffect(() => {
    const state = animStateRef.current;
    [0, 1, 2].forEach((i) => {
      const id = silks[i]?.id || '';
      if (id && id !== state.prevIds[i]) {
        state.unfurl[i] = 0.02;
      } else if (!id) {
        state.unfurl[i] = 0;
      }
      state.prevIds[i] = id;
    });
  }, [silks]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId = 0;
    let t = 0;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !animStateRef.current.started) {
          animStateRef.current.started = true;
          animStateRef.current.unfurl = silks.map((_, i) => -i * 0.25);
        }
      },
      { threshold: 0.25 }
    );
    io.observe(canvas);

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(300, Math.floor(rect.width * dpr));
      canvas.height = Math.max(200, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize);

    function drawGuideThread(w, h, idx, braid) {
      const cy = h * 0.5 + (idx - 1) * (34 * (1 - braid * 0.72));
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const p = i / 80;
        const x = p * w;
        const y = cy + Math.sin(p * Math.PI * (2.2 + braid * 2.4) + idx * 2.1) * (12 + braid * 28);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(130, 118, 108, 0.28)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();
    }

    function getRibbonPoint(w, h, idx, p, braid) {
      const cy = h * 0.5 + (idx - 1) * (32 * (1 - braid * 0.88));
      const freq = 2.2 + braid * 2.4;
      const amp = 16 + braid * 36;
      const phase = t * (0.7 + braid * 0.34) + idx * ((Math.PI * 2) / 3);
      const angle = p * Math.PI * freq + phase;
      const y = cy + Math.sin(angle) * amp;
      const z = Math.cos(angle);
      const halfThick = (16 + braid * 4) * (0.72 + 0.28 * Math.abs(Math.sin(angle * 0.5 + idx)));
      return { x: p * w, y, z, halfThick };
    }

    function drawContinuousArch(w, h, idx, pStart, pEnd, braid, colors, isFront) {
      const samples = 36;
      const pts = [];
      for (let i = 0; i <= samples; i++) {
        const p = pStart + ((pEnd - pStart) * i) / samples;
        pts.push(getRibbonPoint(w, h, idx, p, braid));
      }
      if (pts.length < 2) return;

      ctx.save();
      ctx.beginPath();
      pts.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(pt.x, pt.y - pt.halfThick);
        else ctx.lineTo(pt.x, pt.y - pt.halfThick);
      });
      for (let i = pts.length - 1; i >= 0; i--) {
        const pt = pts[i];
        ctx.lineTo(pt.x, pt.y + pt.halfThick);
      }
      ctx.closePath();

      ctx.shadowColor = isFront ? 'rgba(24, 14, 10, 0.24)' : 'rgba(24, 14, 10, 0.08)';
      ctx.shadowBlur = isFront ? 14 : 5;
      ctx.shadowOffsetY = isFront ? 5 : 2;

      const hGrad = ctx.createLinearGradient(0, 0, w, 0);
      hGrad.addColorStop(0, colors[0]);
      hGrad.addColorStop(0.28, colors[1]);
      hGrad.addColorStop(0.55, colors[2]);
      hGrad.addColorStop(0.8, colors[3]);
      hGrad.addColorStop(1, colors[0]);
      ctx.fillStyle = hGrad;
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.clip();

      // Cylindrical silk highlight & soft shadow
      const midPt = pts[Math.floor(pts.length / 2)];
      const vGrad = ctx.createLinearGradient(0, midPt.y - 24, 0, midPt.y + 24);
      vGrad.addColorStop(0, 'rgba(255, 250, 236, 0.45)');
      vGrad.addColorStop(0.32, 'rgba(255, 255, 255, 0.16)');
      vGrad.addColorStop(0.65, 'rgba(0, 0, 0, 0)');
      vGrad.addColorStop(1, 'rgba(24, 10, 6, 0.28)');
      ctx.fillStyle = vGrad;
      ctx.fillRect(pts[0].x - 2, 0, pts[pts.length - 1].x - pts[0].x + 4, h);

      // Fine silk warp fibers running naturally along the ribbon
      ctx.strokeStyle = 'rgba(255, 248, 232, 0.2)';
      ctx.lineWidth = 0.7;
      for (const offset of [-0.45, 0, 0.45]) {
        ctx.beginPath();
        pts.forEach((pt, i) => {
          const fy = pt.y + pt.halfThick * offset;
          if (i === 0) ctx.moveTo(pt.x, fy);
          else ctx.lineTo(pt.x, fy);
        });
        ctx.stroke();
      }

      // Soft crossing depth fade (0 at crossings -> zero seam!)
      const xStart = pts[0].x;
      const xEnd = pts[pts.length - 1].x;
      if (xEnd > xStart + 1) {
        const dGrad = ctx.createLinearGradient(xStart, 0, xEnd, 0);
        dGrad.addColorStop(0, 'rgba(20, 10, 6, 0)');
        dGrad.addColorStop(0.5, isFront ? 'rgba(255, 250, 240, 0.08)' : 'rgba(20, 10, 6, 0.22)');
        dGrad.addColorStop(1, 'rgba(20, 10, 6, 0)');
        ctx.fillStyle = dGrad;
        ctx.fillRect(xStart - 2, 0, xEnd - xStart + 4, h);
      }

      // Gold zari selvedge borders
      ctx.strokeStyle = 'rgba(229, 190, 106, 0.88)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      pts.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(pt.x, pt.y - pt.halfThick + 0.5);
        else ctx.lineTo(pt.x, pt.y - pt.halfThick + 0.5);
      });
      ctx.stroke();

      ctx.beginPath();
      pts.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(pt.x, pt.y + pt.halfThick - 0.5);
        else ctx.lineTo(pt.x, pt.y + pt.halfThick - 0.5);
      });
      ctx.stroke();

      ctx.restore();
    }

    function frame() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      const st = animStateRef.current;
      const allThreeReady = silks.length === 3 && st.unfurl.every((u) => u >= 0.85);
      const targetBraid = allThreeReady ? 1 : 0;
      st.braid += (targetBraid - st.braid) * 0.05;

      [0, 1, 2].forEach((idx) => {
        drawGuideThread(w, h, idx, st.braid);
      });

      silks.forEach((_, idx) => {
        if (reduced) {
          st.unfurl[idx] = 1;
        } else if (st.unfurl[idx] < 1) {
          st.unfurl[idx] = Math.min(1, st.unfurl[idx] + 0.028);
        }
      });

      const freq = 2.2 + st.braid * 2.4;
      const queue = [];
      silks.forEach((silk, idx) => {
        const prog = Math.min(1, st.unfurl[idx]);
        if (prog <= 0) return;
        const phase = t * (0.7 + st.braid * 0.34) + idx * ((Math.PI * 2) / 3);
        const breaks = [0];
        const kMin = Math.floor((phase - Math.PI / 2) / Math.PI) - 1;
        const kMax = Math.ceil((prog * Math.PI * freq + phase - Math.PI / 2) / Math.PI) + 1;
        for (let k = kMin; k <= kMax; k++) {
          const pBreak = (k * Math.PI + Math.PI / 2 - phase) / (Math.PI * freq);
          if (pBreak > 0.005 && pBreak < prog - 0.005) {
            breaks.push(pBreak);
          }
        }
        breaks.push(prog);
        for (let b = 0; b < breaks.length - 1; b++) {
          const p0 = breaks[b];
          const p1 = breaks[b + 1];
          const mid = getRibbonPoint(w, h, idx, (p0 + p1) * 0.5, st.braid);
          queue.push({ silk, idx, p0, p1, z: mid.z });
        }
      });

      queue.sort((a, b) => a.z - b.z);
      queue.forEach((item) => {
        const colors = PALETTE_MAP[item.silk.id] || ['#8b1a2e', '#c21d38', '#e5be6a', '#5e0b1a'];
        drawContinuousArch(w, h, item.idx, item.p0, item.p1, st.braid, colors, item.z >= 0);
      });

      if (!reduced) {
        t += 0.016;
        rafId = requestAnimationFrame(frame);
      }
    }

    frame();
    return () => {
      io.disconnect();
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [silks]);

  return <canvas ref={canvasRef} className="weave-canvas" />;
}
