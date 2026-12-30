import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Gift } from 'lucide-react';
import LanguageToggle from '../components/LanguageToggle';
import { useLanguage } from '../i18n/LanguageContext';

const GOLD_BLUE_PALETTE = [
  '#f6d365',
  '#ffe58f',
  '#d4a548',
  '#60a5fa',
  '#38bdf8',
  '#93c5fd',
  '#ffffff',
  '#fbbf24'
];

export default function NewYearCelebration({
  initialPhase = 'fireworks', // 'fireworks' | 'new-year'
  onFireworksPhaseDone,
  onEnterNewYear
}) {
  const { tr } = useLanguage();
  const canvasRef = useRef(null);
  const [phase, setPhase] = useState(initialPhase);

  // Transition automatically from pure fireworks showcase to HAPPY NEW YEAR 2027 reveal
  useEffect(() => {
    if (phase !== 'fireworks') return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const timer = window.setTimeout(() => {
      setPhase('new-year');
      if (onFireworksPhaseDone) onFireworksPhaseDone();
    }, prefersReduced ? 500 : 2300);

    return () => window.clearTimeout(timer);
  }, [phase, onFireworksPhaseDone]);

  // High-FPS Canvas Fireworks, Starfield & Confetti Simulation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animId = null;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize);

    // Twinkling stars
    const stars = Array.from({ length: 85 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.78,
      r: 0.7 + Math.random() * 1.9,
      phase: Math.random() * Math.PI * 2,
      speed: 0.02 + Math.random() * 0.035
    }));

    // Confetti particles
    const confetti = Array.from({ length: 65 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height - height,
      w: 5 + Math.random() * 6,
      h: 3 + Math.random() * 4,
      vy: 1.1 + Math.random() * 1.9,
      vx: (Math.random() - 0.5) * 0.9,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.14,
      color: GOLD_BLUE_PALETTE[Math.floor(Math.random() * GOLD_BLUE_PALETTE.length)]
    }));

    const rockets = [];
    const sparks = [];

    function createBurst(x, y, baseColor) {
      const count = 58 + Math.floor(Math.random() * 28);
      const secondaryColor = GOLD_BLUE_PALETTE[Math.floor(Math.random() * GOLD_BLUE_PALETTE.length)];
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.12;
        const speed = 1.8 + Math.random() * 5.2;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.012,
          radius: 1.6 + Math.random() * 2.1,
          color: i % 3 === 0 ? secondaryColor : baseColor,
          trail: []
        });
      }
    }

    function launchRocket(targetX, targetY) {
      const startX = targetX ?? width * (0.14 + Math.random() * 0.72);
      const peakY = targetY ?? height * (0.14 + Math.random() * 0.36);
      const color = GOLD_BLUE_PALETTE[Math.floor(Math.random() * GOLD_BLUE_PALETTE.length)];
      rockets.push({
        x: startX,
        y: height + 10,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -(8.5 + Math.random() * 3.8),
        peakY,
        color
      });
    }

    // Immediate opening salvo
    launchRocket(width * 0.25, height * 0.28);
    launchRocket(width * 0.5, height * 0.22);
    launchRocket(width * 0.75, height * 0.3);

    function handleCanvasClick(event) {
      createBurst(
        event.clientX,
        event.clientY,
        GOLD_BLUE_PALETTE[Math.floor(Math.random() * GOLD_BLUE_PALETTE.length)]
      );
    }
    canvas.addEventListener('pointerdown', handleCanvasClick);

    let frame = 0;

    function drawStaticSky() {
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#040b18');
      grad.addColorStop(0.55, '#0a1933');
      grad.addColorStop(1, '#132d54');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      for (const s of stars) {
        ctx.fillStyle = 'rgba(248, 232, 184, 0.85)';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (prefersReduced) {
      drawStaticSky();
      return () => {
        window.removeEventListener('resize', resize);
        canvas.removeEventListener('pointerdown', handleCanvasClick);
      };
    }

    function tick() {
      frame += 1;

      // Soft night-sky trail clear for luminous fireworks arcs
      ctx.fillStyle = 'rgba(6, 15, 32, 0.22)';
      ctx.fillRect(0, 0, width, height);

      // Stars
      for (const s of stars) {
        s.phase += s.speed;
        const alpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.fillStyle = `rgba(255, 244, 206, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Periodically launch rockets
      if (frame % 26 === 0) {
        launchRocket();
      }
      if (frame % 68 === 0) {
        launchRocket(width * 0.22, height * 0.26);
        launchRocket(width * 0.78, height * 0.26);
      }

      // Update rockets
      for (let i = rockets.length - 1; i >= 0; i -= 1) {
        const r = rockets[i];
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.08;

        ctx.fillStyle = '#fff3c4';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.6, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.peakY || r.vy >= -1.5) {
          createBurst(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      // Update sparks
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const p = sparks[i];
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 5) p.trail.shift();

        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.045;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        if (p.trail.length >= 2) {
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = Math.max(0, p.alpha * 0.55);
          ctx.lineWidth = p.radius * 0.85;
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x, p.trail[0].y);
          for (let j = 1; j < p.trail.length; j += 1) {
            ctx.lineTo(p.trail[j].x, p.trail[j].y);
          }
          ctx.stroke();
        }

        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Update confetti
      for (const c of confetti) {
        c.x += c.vx + Math.sin(frame * 0.02 + c.rot) * 0.4;
        c.y += c.vy;
        c.rot += c.vRot;
        if (c.y > height + 20) {
          c.y = -15;
          c.x = Math.random() * width;
        }
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = c.color;
        ctx.globalAlpha = 0.82;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      animId = window.requestAnimationFrame(tick);
    }

    // Initial deep midnight sky fill
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#040b18');
    grad.addColorStop(0.55, '#0a1933');
    grad.addColorStop(1, '#132d54');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    animId = window.requestAnimationFrame(tick);

    return () => {
      if (animId) window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', handleCanvasClick);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-[#050d1c] flex flex-col items-center justify-center">
      {/* Live Canvas Fireworks + Confetti + Starfield */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full cursor-crosshair" />

      {/* Top-Right Language Switcher */}
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20">
        <LanguageToggle variant="dark" />
      </div>

      {/* Center Content Overlay */}
      <div className="relative z-10 max-w-3xl mx-auto px-6 text-center pointer-events-none">
        {phase === 'fireworks' ? (
          <div className="space-y-4 animate-fade-in">
            <p className="text-xs sm:text-sm font-semibold tracking-widest text-[#f6d365] uppercase">
              {tr('Jahreswechsel · Silvester-Feuerwerk', "New Year's Eve · Fireworks")}
            </p>
            <h1 className="font-display text-4xl sm:text-6xl font-semibold text-white drop-shadow-[0_4px_24px_rgba(246,211,101,0.35)]">
              {tr('Auf ein großartiges Jahr 2027 …', 'Here is to a great 2027 …')}
            </h1>
            <p className="text-xs sm:text-sm text-[#cbdcf0]">
              {tr(
                'Tipp: Klicke in den Nachthimmel für zusätzliche Feuerwerksraketen',
                'Tip: Click anywhere in the night sky to launch extra fireworks'
              )}
            </p>
          </div>
        ) : (
          <div className="space-y-6 pointer-events-auto newyear-reveal">
            <h1 className="font-display text-5xl sm:text-7xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-[#fff5cc] via-[#f6d365] to-[#d4a548] drop-shadow-[0_6px_32px_rgba(246,211,101,0.38)] leading-none">
              HAPPY NEW YEAR 2027!
            </h1>

            <p className="text-base sm:text-xl text-[#e8f2fc] leading-relaxed max-w-2xl mx-auto drop-shadow-[0_2px_10px_rgba(5,13,28,0.8)]">
              {tr(
                'Ein neues Jahr, neue Ziele und viele neue Erkenntnisse. Lass uns gemeinsam weitermachen!',
                "A new year, new goals, and lots of new insights. Let's keep going together!"
              )}
            </p>

            {/* +5 Neujahrs-Geschenkpunkte Reward Callout */}
            <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl bg-[#d4a548]/20 border border-[#f6d365]/60 text-[#fff3c4] text-sm sm:text-base font-semibold shadow-md">
              <Gift className="w-5 h-5 text-[#f6d365] shrink-0" aria-hidden="true" />
              <span>
                {tr('Willkommensgeschenk 2027: ', 'New Year Gift 2027: ')}
                <strong className="font-mono-tabular text-[#ffe58f]">
                  {tr('+5 Geschenkpunkte', '+5 bonus points')}
                </strong>
                {tr(' für dich!', ' for you!')}
              </span>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={onEnterNewYear}
                className="inline-flex items-center gap-2.5 min-h-[52px] px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#d4a548] via-[#e8be63] to-[#d4a548] hover:brightness-105 text-[#08162b] text-base font-bold shadow-[0_12px_34px_rgba(212,165,72,0.42)] cursor-pointer whitespace-nowrap transition-transform hover:scale-[1.02]"
              >
                <span>
                  {tr(
                    'Ins neue Jahr starten (+5 Punkte sichern)',
                    'Start the New Year (Claim +5 Points)'
                  )}
                </span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Subtle Skip Button during initial fireworks phase */}
      {phase === 'fireworks' && (
        <button
          type="button"
          onClick={() => {
            setPhase('new-year');
            if (onFireworksPhaseDone) onFireworksPhaseDone();
          }}
          className="absolute bottom-6 right-6 z-20 min-h-[40px] px-4 py-2 rounded-lg bg-white/12 hover:bg-white/22 text-white border border-white/25 text-xs font-medium cursor-pointer"
        >
          {tr('Überspringen', 'Skip')}
        </button>
      )}
    </div>
  );
}
