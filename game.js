/**
 * Fjord Periscope — 2D Physics Puzzle Game
 * Modular HTML5 Canvas engine supporting multiple levels.
 */
(() => {
  'use strict';

  /* =========================================================================
   * 1. Constants & Configuration
   * ========================================================================= */
  const CONFIG = {
    width: 960,
    height: 540,
    waterLevel: 365,
    gravity: 480,          // px/s² in air
    waterBuoyancy: 610,    // upward acceleration while submerged
    waterDrag: 0.965,      // velocity damping per 60Hz frame in water
    airDrag: 0.999,        // subtle air drag
    probeRadius: 9,
    minLaunchSpeed: 280,
    maxLaunchSpeed: 840,
    maxBounces: 8,
    fixedDt: 1 / 120,      // sub-stepped physics for crisp reflections
    trailLength: 26,
  };

  /* =========================================================================
   * 2. Level Definitions (easily extensible for phases 3–25)
   * ========================================================================= */
  const LEVELS = [
    {
      id: 1,
      name: 'Calm Inlet',
      par: 1,
      wind: 0, // horizontal acceleration in air (px/s²)
      periscope: { x: 145, y: 392, angleDeg: 42, powerPct: 74 },
      beacon: { x: 825, y: 245, radius: 26, towerHeight: 130 },
      rooms: [
        { label: 'BASIN', x: 16, w: 290 },
        { label: 'MIRROR PASS', x: 320, w: 320 },
        { label: 'BEACON BAY', x: 654, w: 290 },
      ],
      safeRoute: [
        { x: 145, y: 356 },
        { x: 365, y: 215 },
        { x: 625, y: 152 },
        { x: 810, y: 240 },
      ],
      stars: [
        { x: 355, y: 248 },
        { x: 545, y: 175 },
        { x: 735, y: 205 },
      ],
      mirrors: [
        // Angled glacial ice mirror high in the inlet
        { x1: 605, y1: 110, x2: 715, y2: 148, restitution: 0.9, kind: 'ice' },
      ],
      blocks: [
        // Low basalt rock shelf near the water
        { x: 430, y: 345, w: 96, h: 42, kind: 'rock' },
        // Floating ice platform in basin
        { x: 248, y: 352, w: 74, h: 16, kind: 'icePlatform' },
        // Lighthouse stone base
        { x: 785, y: 335, w: 84, h: 205, kind: 'cliff' },
      ],
      sentries: [
        { x: 470, y: 268, minX: 390, maxX: 560, speed: 46, radius: 13, dir: 1 },
      ],
      icebergs: [
        { x: 645, y: 240, w: 46, h: 36, minY: 225, maxY: 270, speed: 18, dir: 1, calving: false },
      ],
      frictionCycle: 0, // manual toggle only in tutorial
    },
    {
      id: 2,
      name: 'High-Pressure Finale',
      par: 2,
      wind: 42, // gentle eastward fjord wind
      periscope: { x: 135, y: 400, angleDeg: 52, powerPct: 80 },
      beacon: { x: 830, y: 195, radius: 25, towerHeight: 155 },
      rooms: [
        { label: 'WEST LOCK', x: 16, w: 270 },
        { label: 'GLACIER NARROWS', x: 300, w: 360 },
        { label: 'EAST POINT', x: 674, w: 270 },
      ],
      safeRoute: [
        { x: 135, y: 360 },
        { x: 315, y: 215 },
        { x: 485, y: 168 },
        { x: 645, y: 258 },
        { x: 815, y: 195 },
      ],
      stars: [
        { x: 310, y: 230 },
        { x: 515, y: 315 },
        { x: 705, y: 135 },
      ],
      mirrors: [
        { x1: 420, y1: 120, x2: 525, y2: 155, restitution: 0.92, kind: 'ice' },
        { x1: 585, y1: 300, x2: 685, y2: 260, restitution: 0.95, kind: 'ice' },
      ],
      blocks: [
        // Floating wooden fjord crate obstacle
        { x: 385, y: 332, w: 72, h: 40, kind: 'wood' },
        // Mid-fjord glacier wall / sea stack
        { x: 505, y: 195, w: 46, h: 68, kind: 'glacier' },
        // Ice platform ledge
        { x: 225, y: 350, w: 68, h: 16, kind: 'icePlatform' },
        // Lighthouse cliff
        { x: 790, y: 320, w: 86, h: 220, kind: 'cliff' },
      ],
      sentries: [
        { x: 345, y: 250, minX: 290, maxX: 430, speed: 78, radius: 13, dir: 1 },
        { x: 650, y: 215, minX: 590, maxX: 735, speed: 68, radius: 13, dir: -1 },
      ],
      icebergs: [
        { x: 465, y: 255, w: 48, h: 44, minY: 165, maxY: 310, speed: 46, dir: 1, calving: true },
      ],
      frictionCycle: 10,
    },
    {
      id: 3,
      name: 'Frozen Fjord',
      par: 2,
      wind: -32,
      periscope: { x: 128, y: 396, angleDeg: 46, powerPct: 78 },
      beacon: { x: 838, y: 175, radius: 24, towerHeight: 170 },
      rooms: [
        { label: 'DRIFT GATE', x: 16, w: 260 },
        { label: 'SENTRY CORRIDOR', x: 290, w: 380 },
        { label: 'ICE SPIRE', x: 684, w: 260 },
      ],
      safeRoute: [
        { x: 128, y: 356 },
        { x: 285, y: 210 },
        { x: 495, y: 145 },
        { x: 690, y: 228 },
        { x: 825, y: 175 },
      ],
      stars: [
        { x: 290, y: 220 },
        { x: 495, y: 140 },
        { x: 695, y: 210 },
      ],
      mirrors: [
        { x1: 355, y1: 118, x2: 465, y2: 142, restitution: 0.94, kind: 'ice' },
        { x1: 610, y1: 278, x2: 718, y2: 240, restitution: 0.96, kind: 'ice' },
      ],
      blocks: [
        { x: 440, y: 255, w: 48, h: 98, kind: 'glacier' },
        { x: 210, y: 348, w: 72, h: 16, kind: 'icePlatform' },
        { x: 798, y: 305, w: 84, h: 235, kind: 'cliff' },
      ],
      sentries: [
        { x: 350, y: 245, minX: 255, maxX: 415, speed: 112, radius: 13, dir: 1 },
        { x: 585, y: 195, minX: 505, maxX: 670, speed: 126, radius: 13, dir: -1 },
      ],
      icebergs: [
        { x: 315, y: 195, w: 42, h: 42, minY: 135, maxY: 295, speed: 68, dir: 1, calving: true },
        { x: 545, y: 245, w: 44, h: 46, minY: 150, maxY: 315, speed: 60, dir: -1, calving: true },
      ],
      frictionCycle: 7.5,
    },
    {
      id: 4,
      name: 'Ultimate Fjord',
      par: 3,
      wind: 56,
      periscope: { x: 120, y: 398, angleDeg: 50, powerPct: 84 },
      beacon: { x: 842, y: 162, radius: 22, towerHeight: 185 },
      rooms: [
        { label: 'BREACH', x: 16, w: 235 },
        { label: 'CALVING ZONE', x: 265, w: 240 },
        { label: 'GAUNTLET', x: 519, w: 210 },
        { label: 'SUMMIT', x: 743, w: 201 },
      ],
      safeRoute: [
        { x: 120, y: 356 },
        { x: 260, y: 195 },
        { x: 430, y: 128 },
        { x: 590, y: 258 },
        { x: 740, y: 165 },
        { x: 830, y: 162 },
      ],
      stars: [
        { x: 270, y: 190 },
        { x: 525, y: 245 },
        { x: 725, y: 120 },
      ],
      mirrors: [
        { x1: 315, y1: 105, x2: 418, y2: 128, restitution: 0.96, kind: 'ice' },
        { x1: 525, y1: 298, x2: 635, y2: 264, restitution: 0.98, kind: 'ice' },
        { x1: 685, y1: 108, x2: 775, y2: 132, restitution: 0.95, kind: 'ice' },
      ],
      blocks: [
        { x: 382, y: 252, w: 42, h: 108, kind: 'glacier' },
        { x: 645, y: 228, w: 44, h: 122, kind: 'glacier' },
        { x: 800, y: 295, w: 86, h: 245, kind: 'cliff' },
      ],
      sentries: [
        { x: 290, y: 235, minX: 225, maxX: 365, speed: 148, radius: 13, dir: 1 },
        { x: 510, y: 185, minX: 435, maxX: 605, speed: 158, radius: 13, dir: -1 },
        { x: 725, y: 220, minX: 660, maxX: 785, speed: 142, radius: 13, dir: 1 },
      ],
      icebergs: [
        { x: 250, y: 175, w: 38, h: 42, minY: 120, maxY: 300, speed: 92, dir: 1, calving: true },
        { x: 475, y: 260, w: 40, h: 46, minY: 135, maxY: 315, speed: 104, dir: -1, calving: true },
        { x: 695, y: 195, w: 38, h: 40, minY: 125, maxY: 290, speed: 96, dir: 1, calving: true },
      ],
      frictionCycle: 5.5,
    },
  ];

  /* =========================================================================
   * 3. AudioManager — Procedural Web Audio API SFX
   * ========================================================================= */
  class AudioManager {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    _ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    playLaunch() {
      const ctx = this._ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.14);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    }

    playSplash() {
      const ctx = this._ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const bufferSize = ctx.sampleRate * 0.18;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(650, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      noise.connect(filter).connect(gain).connect(ctx.destination);
      noise.start(now);
    }

    playBounce(kind = 'ice') {
      const ctx = this._ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'ice' ? 'sine' : 'square';
      const baseFreq = kind === 'ice' ? 760 : 190;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.65, now + 0.12);
      gain.gain.setValueAtTime(kind === 'ice' ? 0.14 : 0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    }

    playStar() {
      const ctx = this._ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [587.33, 880].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const t = now + i * 0.07;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.14, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.26);
      });
    }

    playBeaconWin() {
      const ctx = this._ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const t = now + i * 0.09;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.16, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.52);
      });
    }

    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }
  }

  /* =========================================================================
   * 4. ParticleSystem — Splashes, Sparks, Snow Motes
   * ========================================================================= */
  class ParticleSystem {
    constructor() {
      this.particles = [];
      this.snow = Array.from({ length: 34 }, () => ({
        x: Math.random() * CONFIG.width,
        y: Math.random() * CONFIG.waterLevel,
        r: 1 + Math.random() * 1.8,
        speedY: 10 + Math.random() * 16,
        drift: (Math.random() - 0.5) * 14,
        alpha: 0.25 + Math.random() * 0.45,
      }));
    }

    emitSplash(x, y, count = 14) {
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI * (0.15 + Math.random() * 0.7);
        const speed = 70 + Math.random() * 180;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 2 + Math.random() * 3,
          life: 0.45 + Math.random() * 0.35,
          maxLife: 0.8,
          color: '#bfeaf7',
          gravity: 420,
        });
      }
    }

    emitSparks(x, y, color = '#9be8ff', count = 10) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 55 + Math.random() * 160;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 1.5 + Math.random() * 2.5,
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6,
          color,
          gravity: 160,
        });
      }
    }

    update(dt, wind = 0) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
        }
      }

      for (const s of this.snow) {
        s.x += (s.drift + wind * 0.35) * dt;
        s.y += s.speedY * dt;
        if (s.y > CONFIG.waterLevel) {
          s.y = -4;
          s.x = Math.random() * CONFIG.width;
        }
        if (s.x > CONFIG.width + 6) s.x = -6;
        if (s.x < -6) s.x = CONFIG.width + 6;
      }
    }

    draw(ctx) {
      // Ambient Nordic snow / mist motes
      for (const s of this.snow) {
        ctx.fillStyle = `rgba(220, 240, 252, ${s.alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Active burst particles
      for (const p of this.particles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  /* =========================================================================
   * 5. PhysicsEngine — Gravity, Buoyancy, Wind, Mirrors & Blocks
   * ========================================================================= */
  class PhysicsEngine {
    static launchVelocity(angleDeg, powerPct) {
      const rad = (angleDeg * Math.PI) / 180;
      const t = (powerPct - 25) / 75;
      const speed =
        CONFIG.minLaunchSpeed +
        Math.max(0, Math.min(1, t)) * (CONFIG.maxLaunchSpeed - CONFIG.minLaunchSpeed);
      return {
        vx: Math.cos(rad) * speed,
        vy: -Math.sin(rad) * speed,
      };
    }

    static stepProbe(probe, level, dt, callbacks = {}) {
      const prevSubmerged = probe.y > CONFIG.waterLevel;
      const isSubmerged = probe.y > CONFIG.waterLevel;

      if (isSubmerged) {
        probe.vy += (CONFIG.gravity - CONFIG.waterBuoyancy) * dt;
        const damp = Math.pow(CONFIG.waterDrag, dt * 60);
        probe.vx *= damp;
        probe.vy *= damp;
      } else {
        probe.vx += level.wind * dt;
        probe.vy += CONFIG.gravity * dt;
        const damp = Math.pow(CONFIG.airDrag, dt * 60);
        probe.vx *= damp;
        probe.vy *= damp;
      }

      probe.x += probe.vx * dt;
      probe.y += probe.vy * dt;

      // Water surface crossing event
      const nowSubmerged = probe.y > CONFIG.waterLevel;
      if (prevSubmerged !== nowSubmerged && callbacks.onSplash) {
        callbacks.onSplash(probe.x, CONFIG.waterLevel);
      }

      // Check mirror line-segment collisions
      for (const m of level.mirrors) {
        const hit = this.resolveCircleSegment(probe, m);
        if (hit && callbacks.onBounce) {
          callbacks.onBounce(probe.x, probe.y, m.kind);
        }
      }

      // Check rectangular block collisions
      for (const b of level.blocks) {
        const hit = this.resolveCircleAABB(probe, b);
        if (hit && callbacks.onBounce) {
          callbacks.onBounce(probe.x, probe.y, b.kind);
        }
      }

      // World boundary side/top bounce or out-of-bounds
      if (probe.x < probe.r) {
        probe.x = probe.r;
        probe.vx = Math.abs(probe.vx) * 0.8;
      } else if (probe.x > CONFIG.width - probe.r) {
        probe.x = CONFIG.width - probe.r;
        probe.vx = -Math.abs(probe.vx) * 0.8;
      }
      if (probe.y < probe.r) {
        probe.y = probe.r;
        probe.vy = Math.abs(probe.vy) * 0.7;
      }
    }

    static resolveCircleSegment(probe, seg) {
      const dx = seg.x2 - seg.x1;
      const dy = seg.y2 - seg.y1;
      const lenSq = dx * dx + dy * dy;
      if (lenSq === 0) return false;

      let t = ((probe.x - seg.x1) * dx + (probe.y - seg.y1) * dy) / lenSq;
      t = Math.max(0, Math.min(1, t));

      const cx = seg.x1 + t * dx;
      const cy = seg.y1 + t * dy;
      const distX = probe.x - cx;
      const distY = probe.y - cy;
      const distSq = distX * distX + distY * distY;
      const hitRadius = probe.r + 5; // half-thickness of mirror

      if (distSq < hitRadius * hitRadius) {
        const dist = Math.sqrt(distSq) || 0.001;
        const nx = distX / dist;
        const ny = distY / dist;
        const overlap = hitRadius - dist;
        probe.x += nx * overlap;
        probe.y += ny * overlap;

        const dot = probe.vx * nx + probe.vy * ny;
        if (dot < 0) {
          const e = seg.restitution ?? 0.9;
          probe.vx = (probe.vx - 2 * dot * nx) * e;
          probe.vy = (probe.vy - 2 * dot * ny) * e;
          probe.bounces = (probe.bounces || 0) + 1;
          return true;
        }
      }
      return false;
    }

    static resolveCircleAABB(probe, box) {
      const closestX = Math.max(box.x, Math.min(probe.x, box.x + box.w));
      const closestY = Math.max(box.y, Math.min(probe.y, box.y + box.h));
      const dx = probe.x - closestX;
      const dy = probe.y - closestY;
      const distSq = dx * dx + dy * dy;

      if (distSq < probe.r * probe.r) {
        const dist = Math.sqrt(distSq) || 0.001;
        const nx = dx / dist;
        const ny = dy / dist;
        const overlap = probe.r - dist;
        probe.x += nx * overlap;
        probe.y += ny * overlap;

        const dot = probe.vx * nx + probe.vy * ny;
        if (dot < 0) {
          const e = box.kind === 'wood' ? 0.72 : 0.6;
          probe.vx = (probe.vx - 2 * dot * nx) * e;
          probe.vy = (probe.vy - 2 * dot * ny) * e;
          probe.bounces = (probe.bounces || 0) + 1;
          return true;
        }
      }
      return false;
    }

    static predictTrajectory(level, angleDeg, powerPct, steps = 42) {
      const vel = this.launchVelocity(angleDeg, powerPct);
      const sim = {
        x: level.periscope.x + Math.cos((angleDeg * Math.PI) / 180) * 34,
        y: level.periscope.y - Math.sin((angleDeg * Math.PI) / 180) * 34,
        vx: vel.vx,
        vy: vel.vy,
        r: CONFIG.probeRadius,
        bounces: 0,
      };
      const points = [];
      const dt = 0.032;
      for (let i = 0; i < steps; i++) {
        this.stepProbe(sim, level, dt);
        if (i % 2 === 0) {
          points.push({ x: sim.x, y: sim.y });
        }
        if (sim.y > CONFIG.height + 20) break;
      }
      return points;
    }
  }

  /* =========================================================================
   * 6. Renderer — Atmospheric Nordic Fjord Visuals
   * ========================================================================= */
  class Renderer {
    constructor(ctx) {
      this.ctx = ctx;
      this.time = 0;
    }

    draw(state) {
      const ctx = this.ctx;
      const { level, angleDeg, powerPct, probe, trail, collectedStars, beaconLit, particles } = state;
      this.time += 0.016;

      this._drawSkyAndAurora(ctx);
      this._drawGlaciersAndMountains(ctx);
      this._drawSnowyShoresAndPines(ctx);
      this._drawChannelGuides(ctx, level);
      this._drawTrajectory(ctx, level, angleDeg, powerPct, !probe);
      this._drawBlocks(ctx, level.blocks);
      this._drawIcebergs(ctx, state.icebergs || []);
      this._drawMirrors(ctx, level.mirrors);
      this._drawSentries(ctx, state.sentries || []);
      this._drawBeacon(ctx, level.beacon, beaconLit);
      this._drawStars(ctx, level.stars, collectedStars);
      this._drawIceFloes(ctx);
      this._drawWater(ctx, level.wind);
      this._drawPeriscope(ctx, level.periscope, angleDeg);
      if (probe) {
        this._drawTrail(ctx, trail);
        this._drawProbe(ctx, probe);
      }
      particles.draw(ctx);
    }

    _drawSkyAndAurora(ctx) {
      const sky = ctx.createLinearGradient(0, 0, 0, CONFIG.waterLevel);
      sky.addColorStop(0, '#061423');
      sky.addColorStop(0.45, '#123654');
      sky.addColorStop(0.8, '#26617c');
      sky.addColorStop(1, '#589db2');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, CONFIG.width, CONFIG.waterLevel);

      // Crisp Arctic sky stars
      const skyStars = [
        [68, 42], [142, 86], [218, 34], [295, 72], [388, 28], [462, 64],
        [548, 38], [634, 78], [712, 26], [790, 62], [872, 44], [924, 88],
        [104, 132], [340, 118], [592, 124], [835, 112],
      ];
      for (let i = 0; i < skyStars.length; i++) {
        const [sx, sy] = skyStars[i];
        const twinkle = 0.45 + 0.55 * Math.sin(this.time * 2.2 + i * 1.9);
        ctx.fillStyle = `rgba(235, 248, 255, ${twinkle * 0.75})`;
        ctx.beginPath();
        ctx.arc(sx, sy, i % 3 === 0 ? 1.7 : 1.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Pale Arctic moon & halo
      const moonX = 165;
      const moonY = 82;
      const halo = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 74);
      halo.addColorStop(0, 'rgba(220, 244, 255, 0.35)');
      halo.addColorStop(1, 'rgba(220, 244, 255, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 74, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#edf8ff';
      ctx.beginPath();
      ctx.arc(moonX, moonY, 18, 0, Math.PI * 2);
      ctx.fill();

      // Layered northern lights ribbons
      const drawRibbon = (yBase, amp, freq, speed, alpha, colorA, colorB) => {
        ctx.save();
        ctx.globalAlpha = alpha;
        const grad = ctx.createLinearGradient(0, yBase - 40, CONFIG.width, yBase + 60);
        grad.addColorStop(0, 'rgba(84, 224, 185, 0)');
        grad.addColorStop(0.3, colorA);
        grad.addColorStop(0.7, colorB);
        grad.addColorStop(1, 'rgba(110, 198, 230, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, yBase);
        for (let x = 0; x <= CONFIG.width; x += 48) {
          const y = yBase + Math.sin(x * freq + this.time * speed) * amp;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(CONFIG.width, yBase + 72);
        ctx.lineTo(0, yBase + 72);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };
      drawRibbon(76, 22, 0.007, 0.6, 0.24, 'rgba(88, 236, 192, 0.85)', 'rgba(110, 198, 230, 0.65)');
      drawRibbon(112, 16, 0.009, -0.45, 0.16, 'rgba(130, 225, 255, 0.7)', 'rgba(98, 240, 195, 0.5)');
    }

    _drawGlaciersAndMountains(ctx) {
      // Distant snowy fjord range
      ctx.fillStyle = '#193b54';
      ctx.beginPath();
      ctx.moveTo(0, CONFIG.waterLevel);
      ctx.lineTo(115, 215);
      ctx.lineTo(245, 290);
      ctx.lineTo(405, 152);
      ctx.lineTo(565, 275);
      ctx.lineTo(735, 182);
      ctx.lineTo(960, 260);
      ctx.lineTo(960, CONFIG.waterLevel);
      ctx.closePath();
      ctx.fill();

      // Sunlit snow caps on distant peaks
      const drawCap = (px, py, lx, ly, rx, ry) => {
        ctx.fillStyle = 'rgba(225, 244, 255, 0.34)';
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(lx, ly);
        ctx.lineTo((lx + rx) * 0.5, ly - 10);
        ctx.lineTo(rx, ry);
        ctx.closePath();
        ctx.fill();
      };
      drawCap(405, 152, 352, 200, 456, 198);
      drawCap(735, 182, 692, 220, 782, 216);
      drawCap(115, 215, 76, 254, 158, 250);

      // Left crystalline glacier wall
      ctx.fillStyle = '#6ec2dd';
      ctx.beginPath();
      ctx.moveTo(-10, CONFIG.waterLevel);
      ctx.lineTo(-10, 268);
      ctx.lineTo(68, 242);
      ctx.lineTo(148, 276);
      ctx.lineTo(212, 326);
      ctx.lineTo(246, CONFIG.waterLevel);
      ctx.closePath();
      ctx.fill();

      // Left glacier shaded facets
      ctx.fillStyle = '#3c8eb0';
      ctx.beginPath();
      ctx.moveTo(68, 242);
      ctx.lineTo(148, 276);
      ctx.lineTo(126, CONFIG.waterLevel);
      ctx.lineTo(42, CONFIG.waterLevel);
      ctx.closePath();
      ctx.fill();

      // Left glacier snow rim
      ctx.fillStyle = '#e6f6fc';
      ctx.beginPath();
      ctx.moveTo(-10, 268);
      ctx.lineTo(68, 242);
      ctx.lineTo(148, 276);
      ctx.lineTo(138, 286);
      ctx.lineTo(68, 254);
      ctx.lineTo(-10, 278);
      ctx.closePath();
      ctx.fill();

      // Right distant glacier mass
      ctx.fillStyle = '#5bb0cf';
      ctx.beginPath();
      ctx.moveTo(620, CONFIG.waterLevel);
      ctx.lineTo(676, 296);
      ctx.lineTo(758, 268);
      ctx.lineTo(848, 290);
      ctx.lineTo(960, 248);
      ctx.lineTo(960, CONFIG.waterLevel);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#e2f4fc';
      ctx.beginPath();
      ctx.moveTo(676, 296);
      ctx.lineTo(758, 268);
      ctx.lineTo(848, 290);
      ctx.lineTo(842, 298);
      ctx.lineTo(758, 278);
      ctx.lineTo(682, 304);
      ctx.closePath();
      ctx.fill();
    }

    _drawSnowyShoresAndPines(ctx) {
      // Near dark slate ridge with frosted top
      ctx.fillStyle = '#122f43';
      ctx.beginPath();
      ctx.moveTo(0, CONFIG.waterLevel);
      ctx.lineTo(190, 336);
      ctx.lineTo(355, 344);
      ctx.lineTo(525, 326);
      ctx.lineTo(695, 348);
      ctx.lineTo(960, 322);
      ctx.lineTo(960, CONFIG.waterLevel);
      ctx.closePath();
      ctx.fill();

      // Snowy pine silhouettes along the fjord banks
      const drawPine = (x, y, h) => {
        ctx.fillStyle = '#0f303e';
        ctx.beginPath();
        ctx.moveTo(x, y - h);
        ctx.lineTo(x - h * 0.34, y);
        ctx.lineTo(x + h * 0.34, y);
        ctx.closePath();
        ctx.fill();
        // Snow dusting on tree tip
        ctx.fillStyle = 'rgba(228, 246, 255, 0.55)';
        ctx.beginPath();
        ctx.moveTo(x, y - h);
        ctx.lineTo(x - h * 0.16, y - h * 0.52);
        ctx.lineTo(x + h * 0.16, y - h * 0.52);
        ctx.closePath();
        ctx.fill();
      };
      drawPine(34, 344, 34);
      drawPine(54, 348, 26);
      drawPine(74, 352, 22);
      drawPine(894, 336, 30);
      drawPine(916, 332, 38);
      drawPine(938, 336, 26);
    }

    _drawIceFloes(ctx) {
      const floes = [
        { x: 275, w: 68, h: 10, phase: 0.4 },
        { x: 645, w: 82, h: 11, phase: 2.1 },
      ];
      for (const f of floes) {
        const bob = Math.sin(this.time * 1.6 + f.phase) * 2.5;
        const y = CONFIG.waterLevel + bob - 2;
        ctx.fillStyle = 'rgba(130, 212, 236, 0.55)';
        ctx.beginPath();
        ctx.roundRect(f.x, y + 3, f.w, f.h, 4);
        ctx.fill();
        ctx.fillStyle = '#e7f8ff';
        ctx.beginPath();
        ctx.roundRect(f.x + 2, y, f.w - 4, 6, 3);
        ctx.fill();
      }
    }

    _drawWater(ctx, wind) {
      const grad = ctx.createLinearGradient(0, CONFIG.waterLevel, 0, CONFIG.height);
      grad.addColorStop(0, 'rgba(34, 122, 154, 0.72)');
      grad.addColorStop(0.35, 'rgba(18, 76, 108, 0.86)');
      grad.addColorStop(1, 'rgba(6, 26, 44, 0.96)');
      ctx.fillStyle = grad;

      ctx.beginPath();
      ctx.moveTo(0, CONFIG.height);
      for (let x = 0; x <= CONFIG.width; x += 24) {
        const wave =
          Math.sin(x * 0.025 + this.time * (1.8 + wind * 0.015)) * 4 +
          Math.cos(x * 0.05 - this.time * 1.1) * 1.8;
        ctx.lineTo(x, CONFIG.waterLevel + wave);
      }
      ctx.lineTo(CONFIG.width, CONFIG.height);
      ctx.closePath();
      ctx.fill();

      // Subtle subsurface glacial light rays
      ctx.save();
      ctx.globalAlpha = 0.09;
      ctx.fillStyle = '#9be8ff';
      for (let i = 0; i < 4; i++) {
        const rx = 140 + i * 220 + Math.sin(this.time * 0.4 + i) * 18;
        ctx.beginPath();
        ctx.moveTo(rx, CONFIG.waterLevel + 4);
        ctx.lineTo(rx + 42, CONFIG.waterLevel + 4);
        ctx.lineTo(rx + 88, CONFIG.height);
        ctx.lineTo(rx - 18, CONFIG.height);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Frosted icy water surface shimmer line
      ctx.strokeStyle = 'rgba(205, 242, 255, 0.72)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let x = 0; x <= CONFIG.width; x += 24) {
        const wave =
          Math.sin(x * 0.025 + this.time * (1.8 + wind * 0.015)) * 4 +
          Math.cos(x * 0.05 - this.time * 1.1) * 1.8;
        if (x === 0) ctx.moveTo(x, CONFIG.waterLevel + wave);
        else ctx.lineTo(x, CONFIG.waterLevel + wave);
      }
      ctx.stroke();
    }

    _drawPeriscope(ctx, periscope, angleDeg) {
      const rad = (angleDeg * Math.PI) / 180;
      ctx.save();
      ctx.translate(periscope.x, periscope.y);

      // Alignment protractor arc (shows valid 10°–82° sweep)
      ctx.strokeStyle = 'rgba(130, 224, 248, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 56, -(82 * Math.PI) / 180, -(10 * Math.PI) / 180);
      ctx.stroke();

      // Degree tick marks along the alignment arc
      for (let a = 15; a <= 80; a += 15) {
        const tr = (a * Math.PI) / 180;
        const inner = a % 30 === 0 ? 50 : 53;
        ctx.strokeStyle = a % 30 === 0 ? 'rgba(205, 244, 255, 0.65)' : 'rgba(130, 224, 248, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(Math.cos(tr) * inner, -Math.sin(tr) * inner);
        ctx.lineTo(Math.cos(tr) * 59, -Math.sin(tr) * 59);
        ctx.stroke();
      }

      // Vertical glacier-flow rig base & brass stem
      ctx.fillStyle = '#2d5b72';
      ctx.beginPath();
      ctx.roundRect(-22, 6, 44, 18, 6);
      ctx.fill();
      ctx.fillStyle = '#9be8ff';
      ctx.fillRect(-16, 10, 32, 3);

      ctx.fillStyle = '#a47936';
      ctx.fillRect(-10, -2, 20, CONFIG.height - periscope.y + 2);
      ctx.fillStyle = '#e0ad5c';
      ctx.fillRect(-6, -2, 6, CONFIG.height - periscope.y + 2);

      // Rotating prism stalk & head
      ctx.save();
      ctx.rotate(-rad);

      // Direction alignment laser line
      ctx.strokeStyle = 'rgba(142, 240, 255, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(34, 0);
      ctx.lineTo(68, 0);
      ctx.stroke();
      ctx.setLineDash([]);

      // Prism stalk body
      ctx.fillStyle = '#c89445';
      ctx.beginPath();
      ctx.roundRect(-12, -11, 42, 22, 6);
      ctx.fill();

      ctx.fillStyle = '#f2cc7e';
      ctx.beginPath();
      ctx.roundRect(-6, -8, 28, 6, 3);
      ctx.fill();

      // Crystalline prism lens
      ctx.fillStyle = '#8ef0ff';
      ctx.beginPath();
      ctx.moveTo(26, -9);
      ctx.lineTo(35, 0);
      ctx.lineTo(26, 9);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // On-rig direction angle readout badge
      ctx.fillStyle = 'rgba(7, 24, 38, 0.82)';
      ctx.strokeStyle = 'rgba(142, 240, 255, 0.5)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(-24, 28, 48, 18, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#c8f2ff';
      ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${Math.round(angleDeg)}°`, 0, 37);

      ctx.restore();
    }

    _drawTrajectory(ctx, level, angleDeg, powerPct, visible) {
      if (!visible) return;
      const pts = PhysicsEngine.predictTrajectory(level, angleDeg, powerPct);
      for (let i = 0; i < pts.length; i++) {
        const alpha = (1 - i / pts.length) * 0.72;
        ctx.fillStyle = `rgba(255, 226, 138, ${alpha})`;
        ctx.beginPath();
        ctx.arc(pts[i].x, pts[i].y, 3.2 - i * 0.08, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    _drawMirrors(ctx, mirrors) {
      for (const m of mirrors) {
        ctx.save();
        ctx.lineCap = 'round';
        // Outer frost glow
        ctx.strokeStyle = 'rgba(130, 232, 255, 0.35)';
        ctx.lineWidth = 16;
        ctx.beginPath();
        ctx.moveTo(m.x1, m.y1);
        ctx.lineTo(m.x2, m.y2);
        ctx.stroke();

        // Crisp ice body
        ctx.strokeStyle = '#9ee7f8';
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(m.x1, m.y1);
        ctx.lineTo(m.x2, m.y2);
        ctx.stroke();

        // Specular highlight
        ctx.strokeStyle = '#e8fbff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(m.x1, m.y1);
        ctx.lineTo(m.x2, m.y2);
        ctx.stroke();
        ctx.restore();
      }
    }

    _drawChannelGuides(ctx, level) {
      // Playable area boundary frame
      ctx.save();
      ctx.strokeStyle = 'rgba(130, 224, 248, 0.28)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(10, 10, CONFIG.width - 20, CONFIG.height - 20);
      ctx.setLineDash([]);

      // Room section dividers & subtle labels
      if (Array.isArray(level.rooms)) {
        ctx.font = '600 10px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        for (let i = 0; i < level.rooms.length; i++) {
          const room = level.rooms[i];
          if (i > 0) {
            ctx.strokeStyle = 'rgba(175, 232, 250, 0.2)';
            ctx.setLineDash([4, 6]);
            ctx.beginPath();
            ctx.moveTo(room.x - 7, 18);
            ctx.lineTo(room.x - 7, CONFIG.waterLevel - 6);
            ctx.stroke();
            ctx.setLineDash([]);
          }
          ctx.fillStyle = 'rgba(200, 238, 252, 0.55)';
          ctx.fillText(room.label, room.x + room.w * 0.5, 28);
        }
      }

      // Safe navigation route guide path
      if (Array.isArray(level.safeRoute) && level.safeRoute.length > 1) {
        ctx.strokeStyle = 'rgba(92, 232, 210, 0.32)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 8]);
        ctx.beginPath();
        level.safeRoute.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();
        ctx.setLineDash([]);

        // Route waypoint dots
        ctx.fillStyle = 'rgba(128, 245, 224, 0.5)';
        for (const pt of level.safeRoute) {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    _drawIcebergs(ctx, icebergs) {
      for (const ice of icebergs) {
        ctx.save();
        ctx.fillStyle = ice.calving ? '#52b8d8' : '#73cce6';
        ctx.beginPath();
        ctx.roundRect(ice.x, ice.y, ice.w, ice.h, 6);
        ctx.fill();

        // Faceted crystalline highlight
        ctx.fillStyle = 'rgba(225, 248, 255, 0.45)';
        ctx.beginPath();
        ctx.moveTo(ice.x + 3, ice.y + 3);
        ctx.lineTo(ice.x + ice.w * 0.62, ice.y + 3);
        ctx.lineTo(ice.x + ice.w * 0.35, ice.y + ice.h - 4);
        ctx.lineTo(ice.x + 3, ice.y + ice.h - 4);
        ctx.closePath();
        ctx.fill();

        // Snow top cap
        ctx.fillStyle = '#effaff';
        ctx.fillRect(ice.x + 2, ice.y, ice.w - 4, 6);
        ctx.restore();
      }
    }

    _drawSentries(ctx, sentries) {
      for (const s of sentries) {
        ctx.save();
        // Sweeping searchlight cone
        const coneGrad = ctx.createRadialGradient(s.x, s.y, 4, s.x, s.y, 58);
        coneGrad.addColorStop(0, 'rgba(255, 110, 92, 0.42)');
        coneGrad.addColorStop(1, 'rgba(255, 110, 92, 0)');
        ctx.fillStyle = coneGrad;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 58, 0, Math.PI * 2);
        ctx.fill();

        // Sentry body
        ctx.fillStyle = '#361d24';
        ctx.strokeStyle = '#ff7b6b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Glowing eye
        ctx.fillStyle = '#ff9887';
        ctx.beginPath();
        ctx.arc(s.x, s.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    _drawBlocks(ctx, blocks) {
      for (const b of blocks) {
        if (b.kind === 'wood') {
          ctx.fillStyle = '#8b5e3c';
          ctx.strokeStyle = '#4e331f';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(b.x, b.y, b.w, b.h, 5);
          ctx.fill();
          ctx.stroke();
          // Plank detail
          ctx.strokeStyle = 'rgba(255, 214, 170, 0.2)';
          ctx.beginPath();
          ctx.moveTo(b.x + 4, b.y + b.h * 0.5);
          ctx.lineTo(b.x + b.w - 4, b.y + b.h * 0.5);
          ctx.stroke();
        } else if (b.kind === 'icePlatform') {
          ctx.fillStyle = '#5bb8d6';
          ctx.beginPath();
          ctx.roundRect(b.x, b.y, b.w, b.h, 5);
          ctx.fill();
          ctx.fillStyle = '#e7f8ff';
          ctx.beginPath();
          ctx.roundRect(b.x + 1, b.y, b.w - 2, 6, 3);
          ctx.fill();
        } else if (b.kind === 'glacier') {
          ctx.fillStyle = '#3f96b8';
          ctx.beginPath();
          ctx.roundRect(b.x, b.y, b.w, b.h, 6);
          ctx.fill();
          ctx.fillStyle = '#87d8f0';
          ctx.beginPath();
          ctx.moveTo(b.x + 4, b.y + 4);
          ctx.lineTo(b.x + b.w * 0.55, b.y + 4);
          ctx.lineTo(b.x + b.w * 0.3, b.y + b.h - 4);
          ctx.lineTo(b.x + 4, b.y + b.h - 4);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = 'rgba(235, 250, 255, 0.85)';
          ctx.fillRect(b.x + 2, b.y, b.w - 4, 6);
        } else {
          ctx.fillStyle = b.kind === 'cliff' ? '#253947' : '#314957';
          ctx.beginPath();
          ctx.roundRect(b.x, b.y, b.w, b.h, 6);
          ctx.fill();
          // Snow cap
          ctx.fillStyle = 'rgba(218, 240, 250, 0.35)';
          ctx.fillRect(b.x + 2, b.y, b.w - 4, 6);
        }
      }
    }

    _drawBeacon(ctx, beacon, lit) {
      // Tower body
      ctx.fillStyle = '#dde6eb';
      ctx.beginPath();
      ctx.moveTo(beacon.x - 16, beacon.y + 18);
      ctx.lineTo(beacon.x + 16, beacon.y + 18);
      ctx.lineTo(beacon.x + 24, beacon.y + beacon.towerHeight);
      ctx.lineTo(beacon.x - 24, beacon.y + beacon.towerHeight);
      ctx.closePath();
      ctx.fill();

      // Nordic red stripes
      ctx.fillStyle = '#b94136';
      ctx.fillRect(beacon.x - 17, beacon.y + 42, 34, 22);
      ctx.fillRect(beacon.x - 20, beacon.y + 88, 40, 22);

      // Lantern glow
      const pulse = 0.85 + Math.sin(this.time * 4) * 0.15;
      const glowRadius = lit ? beacon.radius * 3.1 : beacon.radius * 1.9 * pulse;
      const glow = ctx.createRadialGradient(
        beacon.x,
        beacon.y,
        4,
        beacon.x,
        beacon.y,
        glowRadius
      );
      glow.addColorStop(0, lit ? 'rgba(255, 245, 175, 0.95)' : 'rgba(255, 214, 102, 0.72)');
      glow.addColorStop(1, 'rgba(255, 214, 102, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(beacon.x, beacon.y, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      // Target ring
      ctx.strokeStyle = lit ? '#fff5b8' : '#ffd566';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(beacon.x, beacon.y, beacon.radius, 0, Math.PI * 2);
      ctx.stroke();

      // Lantern core
      ctx.fillStyle = lit ? '#fffbe0' : '#ffcf54';
      ctx.beginPath();
      ctx.arc(beacon.x, beacon.y, 11, 0, Math.PI * 2);
      ctx.fill();
    }

    _drawStars(ctx, stars, collected) {
      stars.forEach((s, idx) => {
        if (collected.has(idx)) return;
        const bob = Math.sin(this.time * 3 + idx * 1.7) * 4;
        ctx.save();
        ctx.translate(s.x, s.y + bob);
        ctx.rotate(this.time * 0.6 + idx);
        ctx.fillStyle = '#ffe07d';
        ctx.shadowColor = 'rgba(255, 224, 125, 0.7)';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const outer = (i * 2 * Math.PI) / 5 - Math.PI / 2;
          const inner = outer + Math.PI / 5;
          if (i === 0) ctx.moveTo(Math.cos(outer) * 11, Math.sin(outer) * 11);
          else ctx.lineTo(Math.cos(outer) * 11, Math.sin(outer) * 11);
          ctx.lineTo(Math.cos(inner) * 5, Math.sin(inner) * 5);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });
    }

    _drawTrail(ctx, trail) {
      for (let i = 0; i < trail.length; i++) {
        const pt = trail[i];
        const ratio = i / trail.length;
        ctx.fillStyle = `rgba(142, 240, 255, ${ratio * 0.45})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 2 + ratio * 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    _drawProbe(ctx, probe) {
      ctx.save();
      ctx.translate(probe.x, probe.y);
      const grad = ctx.createRadialGradient(-2, -2, 1, 0, 0, probe.r + 1);
      grad.addColorStop(0, '#fff7cf');
      grad.addColorStop(0.55, '#e8b354');
      grad.addColorStop(1, '#8c5d1c');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, probe.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }
  }

  /* =========================================================================
   * 7. Game Controller — State Machine, Input, HUD & Loop
   * ========================================================================= */
  class Game {
    constructor() {
      this.canvas = document.getElementById('gameCanvas');
      this.ctx = this.canvas.getContext('2d');
      this.audio = new AudioManager();
      this.particles = new ParticleSystem();
      this.renderer = new Renderer(this.ctx);

      this.mode = 'MENU'; // MENU | PLAYING | LEVEL_COMPLETE
      this.levelIndex = 0;
      this.level = LEVELS[0];
      this.angleDeg = this.level.periscope.angleDeg;
      this.powerPct = this.level.periscope.powerPct;
      this.shots = 0;
      this.probe = null;
      this.trail = [];
      this.collectedStars = new Set();
      this.beaconLit = false;
      this.isDragging = false;
      this.frictionMode = 'HIGH'; // HIGH | ZERO
      this.frictionTimer = 0;
      this.sentries = [];
      this.icebergs = [];
      this.lastTime = 0;

      this._bindUI();
      this._bindInput();
      this._resizeCanvas();
      window.addEventListener('resize', () => this._resizeCanvas());
      this._syncHUD();
      requestAnimationFrame((t) => this._loop(t));
    }

    _resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(CONFIG.width * dpr);
      const targetH = Math.round(CONFIG.height * dpr);
      if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
        this.canvas.width = targetW;
        this.canvas.height = targetH;
      }
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    _bindUI() {
      this.ui = {
        levelName: document.getElementById('levelName'),
        hudLevel: document.getElementById('hudLevel'),
        hudShots: document.getElementById('hudShots'),
        hudStars: document.getElementById('hudStars'),
        hudWind: document.getElementById('hudWind'),
        menuOverlay: document.getElementById('menuOverlay'),
        completeOverlay: document.getElementById('completeOverlay'),
        resultStars: document.getElementById('resultStars'),
        resultSummary: document.getElementById('resultSummary'),
        angleSlider: document.getElementById('angleSlider'),
        powerSlider: document.getElementById('powerSlider'),
        angleVal: document.getElementById('angleVal'),
        powerVal: document.getElementById('powerVal'),
        btnFire: document.getElementById('btnFire'),
        btnReset: document.getElementById('btnReset'),
        btnMute: document.getElementById('btnMute'),
        btnMenuMute: document.getElementById('btnMenuMute'),
        btnPlay: document.getElementById('btnPlay'),
        btnOpenLevels: document.getElementById('btnOpenLevels'),
        btnOpenInstructions: document.getElementById('btnOpenInstructions'),
        btnLevelsBack: document.getElementById('btnLevelsBack'),
        btnInstructionsBack: document.getElementById('btnInstructionsBack'),
        menuMainView: document.getElementById('menuMainView'),
        menuLevelsView: document.getElementById('menuLevelsView'),
        menuInstructionsView: document.getElementById('menuInstructionsView'),
        btnRotateCCW: document.getElementById('btnRotateCCW'),
        btnRotateCW: document.getElementById('btnRotateCW'),
        btnPlayLevel1: document.getElementById('btnPlayLevel1'),
        btnPlayLevel2: document.getElementById('btnPlayLevel2'),
        btnPlayLevel3: document.getElementById('btnPlayLevel3'),
        btnPlayLevel4: document.getElementById('btnPlayLevel4'),
        btnFriction: document.getElementById('btnFriction'),
        hudFriction: document.getElementById('hudFriction'),
        frictionPill: document.getElementById('frictionPill'),
        btnReplay: document.getElementById('btnReplay'),
        btnNext: document.getElementById('btnNext'),
      };

      const showMenuView = (view) => {
        this.ui.menuMainView.hidden = view !== 'main';
        this.ui.menuLevelsView.hidden = view !== 'levels';
        this.ui.menuInstructionsView.hidden = view !== 'instructions';
      };

      const syncMuteUI = (muted) => {
        this.ui.btnMute.textContent = muted ? 'Sound: Off' : 'Sound: On';
        this.ui.btnMute.setAttribute('aria-pressed', String(muted));
        if (this.ui.btnMenuMute) {
          this.ui.btnMenuMute.textContent = muted ? '🔇 Sound: Off' : '🔊 Sound: On';
          this.ui.btnMenuMute.setAttribute('aria-pressed', String(muted));
        }
      };

      if (this.ui.btnPlay) {
        this.ui.btnPlay.addEventListener('click', () => this.loadLevel(this.levelIndex));
      }
      if (this.ui.btnOpenLevels) {
        this.ui.btnOpenLevels.addEventListener('click', () => showMenuView('levels'));
      }
      if (this.ui.btnOpenInstructions) {
        this.ui.btnOpenInstructions.addEventListener('click', () => showMenuView('instructions'));
      }
      if (this.ui.btnLevelsBack) {
        this.ui.btnLevelsBack.addEventListener('click', () => showMenuView('main'));
      }
      if (this.ui.btnInstructionsBack) {
        this.ui.btnInstructionsBack.addEventListener('click', () => showMenuView('main'));
      }

      this.ui.btnPlayLevel1.addEventListener('click', () => this.loadLevel(0));
      this.ui.btnPlayLevel2.addEventListener('click', () => this.loadLevel(1));
      if (this.ui.btnPlayLevel3) {
        this.ui.btnPlayLevel3.addEventListener('click', () => this.loadLevel(2));
      }
      if (this.ui.btnPlayLevel4) {
        this.ui.btnPlayLevel4.addEventListener('click', () => this.loadLevel(3));
      }
      if (this.ui.btnFriction) {
        this.ui.btnFriction.addEventListener('click', () => this.toggleFriction());
      }
      this.ui.btnReplay.addEventListener('click', () => this.loadLevel(this.levelIndex));
      this.ui.btnNext.addEventListener('click', () => {
        const nextIdx = (this.levelIndex + 1) % LEVELS.length;
        this.loadLevel(nextIdx);
      });
      this.ui.btnReset.addEventListener('click', () => this.loadLevel(this.levelIndex));
      this.ui.btnFire.addEventListener('click', () => this.fire());
      this.ui.btnMute.addEventListener('click', () => {
        syncMuteUI(this.audio.toggleMute());
      });
      if (this.ui.btnMenuMute) {
        this.ui.btnMenuMute.addEventListener('click', () => {
          syncMuteUI(this.audio.toggleMute());
        });
      }
      if (this.ui.btnRotateCCW) {
        this.ui.btnRotateCCW.addEventListener('click', () => this.rotatePrism(4));
      }
      if (this.ui.btnRotateCW) {
        this.ui.btnRotateCW.addEventListener('click', () => this.rotatePrism(-4));
      }

      this.ui.angleSlider.addEventListener('input', () => {
        this.angleDeg = Number(this.ui.angleSlider.value);
        this.ui.angleVal.textContent = `${this.angleDeg}°`;
      });

      this.ui.powerSlider.addEventListener('input', () => {
        this.powerPct = Number(this.ui.powerSlider.value);
        this.ui.powerVal.textContent = `${this.powerPct}%`;
      });
    }

    _bindInput() {
      const toCanvasCoords = (evt) => {
        const rect = this.canvas.getBoundingClientRect();
        return {
          x: ((evt.clientX - rect.left) / rect.width) * CONFIG.width,
          y: ((evt.clientY - rect.top) / rect.height) * CONFIG.height,
        };
      };

      const updateAimFromPointer = (pt) => {
        const dx = pt.x - this.level.periscope.x;
        const dy = this.level.periscope.y - pt.y;
        const rawAngle = (Math.atan2(dy, dx) * 180) / Math.PI;
        this.angleDeg = Math.round(Math.max(10, Math.min(82, rawAngle)));
        const dist = Math.hypot(dx, dy);
        this.powerPct = Math.round(Math.max(25, Math.min(100, dist / 4.2)));
        this._syncSliders();
      };

      this.canvas.addEventListener('pointerdown', (e) => {
        if (this.mode !== 'PLAYING' || this.probe) return;
        this.isDragging = true;
        this.canvas.setPointerCapture(e.pointerId);
        updateAimFromPointer(toCanvasCoords(e));
      });

      this.canvas.addEventListener('pointermove', (e) => {
        if (!this.isDragging) return;
        updateAimFromPointer(toCanvasCoords(e));
      });

      this.canvas.addEventListener('pointerup', (e) => {
        if (!this.isDragging) return;
        this.isDragging = false;
        this.canvas.releasePointerCapture(e.pointerId);
        this.fire();
      });

      window.addEventListener('keydown', (e) => {
        if (this.mode === 'MENU') return;
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          this.angleDeg = Math.min(82, this.angleDeg + 2);
          this._syncSliders();
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          this.angleDeg = Math.max(10, this.angleDeg - 2);
          this._syncSliders();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          this.powerPct = Math.min(100, this.powerPct + 3);
          this._syncSliders();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          this.powerPct = Math.max(25, this.powerPct - 3);
          this._syncSliders();
        } else if (e.key === ' ' && this.mode === 'PLAYING') {
          e.preventDefault();
          this.fire();
        } else if (e.key.toLowerCase() === 'r') {
          this.loadLevel(this.levelIndex);
        } else if (e.key.toLowerCase() === 'm') {
          this.ui.btnMute.click();
        }
      });
    }

    loadLevel(index) {
      this.levelIndex = index;
      this.level = LEVELS[index];
      this.angleDeg = this.level.periscope.angleDeg;
      this.powerPct = this.level.periscope.powerPct;
      this.shots = 0;
      this.probe = null;
      this.trail = [];
      this.collectedStars = new Set();
      this.beaconLit = false;
      this.frictionMode = 'HIGH';
      this.frictionTimer = 0;
      this.sentries = (this.level.sentries || []).map((s) => ({ ...s }));
      this.icebergs = (this.level.icebergs || []).map((ice) => ({ ...ice }));
      this.mode = 'PLAYING';

      this.ui.menuOverlay.classList.remove('visible');
      this.ui.completeOverlay.classList.remove('visible');
      this._syncSliders();
      this._syncHUD();
    }

    toggleFriction() {
      this.frictionMode = this.frictionMode === 'HIGH' ? 'ZERO' : 'HIGH';
      this._syncHUD();
    }

    rotatePrism(deltaDeg) {
      this.angleDeg = Math.round(Math.max(10, Math.min(82, this.angleDeg + deltaDeg)));
      this._syncSliders();
    }

    fire() {
      if (this.mode !== 'PLAYING' || this.probe) return;
      const rad = (this.angleDeg * Math.PI) / 180;
      const vel = PhysicsEngine.launchVelocity(this.angleDeg, this.powerPct);
      this.probe = {
        x: this.level.periscope.x + Math.cos(rad) * 34,
        y: this.level.periscope.y - Math.sin(rad) * 34,
        vx: vel.vx,
        vy: vel.vy,
        r: CONFIG.probeRadius,
        bounces: 0,
        age: 0,
      };
      this.trail = [];
      this.shots += 1;
      this.audio.playLaunch();
      this._syncHUD();
    }

    _syncSliders() {
      this.ui.angleSlider.value = String(this.angleDeg);
      this.ui.powerSlider.value = String(this.powerPct);
      this.ui.angleVal.textContent = `${this.angleDeg}°`;
      this.ui.powerVal.textContent = `${this.powerPct}%`;
    }

    _syncHUD() {
      this.ui.levelName.textContent = `Level ${this.level.id} · ${this.level.name}`;
      this.ui.hudLevel.textContent = `${this.level.id} / ${LEVELS.length}`;
      this.ui.hudShots.textContent = String(this.shots);
      const count = this.collectedStars.size;
      this.ui.hudStars.textContent = '★'.repeat(count) + '☆'.repeat(3 - count);
      if (this.level.wind === 0) {
        this.ui.hudWind.textContent = 'Calm';
      } else {
        const dir = this.level.wind > 0 ? '→' : '←';
        this.ui.hudWind.textContent = `${dir} ${Math.abs(this.level.wind)}`;
      }
      if (this.ui.hudFriction) {
        this.ui.hudFriction.textContent = this.frictionMode;
      }
      if (this.ui.frictionPill) {
        this.ui.frictionPill.classList.toggle('friction-zero', this.frictionMode === 'ZERO');
        this.ui.frictionPill.classList.toggle('friction-high', this.frictionMode === 'HIGH');
      }
      if (this.ui.btnFriction) {
        this.ui.btnFriction.textContent =
          this.frictionMode === 'ZERO' ? 'Friction: Zero' : 'Friction: High';
      }
    }

    _completeLevel() {
      this.beaconLit = true;
      this.mode = 'LEVEL_COMPLETE';
      this.probe = null;
      this.audio.playBeaconWin();
      this.particles.emitSparks(this.level.beacon.x, this.level.beacon.y, '#ffe88a', 26);

      const count = this.collectedStars.size;
      this.ui.resultStars.textContent = '★'.repeat(count) + '☆'.repeat(3 - count);
      const shotWord = this.shots === 1 ? 'shot' : 'shots';
      this.ui.resultSummary.textContent =
        `Cleared Level ${this.level.id} (${this.level.name}) in ${this.shots} ${shotWord} with ${count}/3 stars.`;
      this.ui.btnNext.textContent =
        this.levelIndex < LEVELS.length - 1 ? 'Next Level' : 'Play Level 1';
      this.ui.completeOverlay.classList.add('visible');
      this._syncHUD();
    }

    _update(dt) {
      this.particles.update(dt, this.level.wind);

      // Update patrolling sentries
      for (const s of this.sentries) {
        s.x += s.speed * s.dir * dt;
        if (s.x >= s.maxX) {
          s.x = s.maxX;
          s.dir = -1;
        } else if (s.x <= s.minX) {
          s.x = s.minX;
          s.dir = 1;
        }
      }

      // Update moving / calving icebergs
      for (const ice of this.icebergs) {
        ice.y += ice.speed * ice.dir * dt;
        if (ice.y >= ice.maxY) {
          ice.y = ice.maxY;
          ice.dir = -1;
        } else if (ice.y <= ice.minY) {
          ice.y = ice.minY;
          ice.dir = 1;
        }
      }

      // Optional automatic room friction cycling on higher levels
      if (this.mode === 'PLAYING' && this.level.frictionCycle > 0) {
        this.frictionTimer += dt;
        if (this.frictionTimer >= this.level.frictionCycle) {
          this.frictionTimer = 0;
          this.toggleFriction();
        }
      }

      if (!this.probe) return;
      this.probe.age += dt;

      const subSteps = 2;
      const subDt = dt / subSteps;
      for (let i = 0; i < subSteps; i++) {
        if (!this.probe) break;
        PhysicsEngine.stepProbe(this.probe, this.level, subDt, {
          onSplash: (x, y) => {
            this.audio.playSplash();
            this.particles.emitSplash(x, y, 14);
          },
          onBounce: (x, y, kind) => {
            this.audio.playBounce(kind);
            this.particles.emitSparks(x, y, kind === 'ice' ? '#9ee7f8' : '#e0b084', 10);
          },
        });

        // Star pickup checks
        this.level.stars.forEach((s, idx) => {
          if (!this.collectedStars.has(idx) && this.probe) {
            if (Math.hypot(this.probe.x - s.x, this.probe.y - s.y) < 22) {
              this.collectedStars.add(idx);
              this.audio.playStar();
              this.particles.emitSparks(s.x, s.y, '#ffe07d', 14);
              this._syncHUD();
            }
          }
        });

        // Apply extra drag in HIGH friction mode
        if (this.probe && this.frictionMode === 'HIGH') {
          this.probe.vx *= 0.996;
          this.probe.vy *= 0.998;
        }

        // Iceberg collision checks
        if (this.probe) {
          for (const ice of this.icebergs) {
            if (PhysicsEngine.resolveCircleAABB(this.probe, ice)) {
              this.audio.playBounce('ice');
              this.particles.emitSparks(this.probe.x, this.probe.y, '#9ee7f8', 10);
            }
          }
        }

        // Sentry hit check (resets probe with warning sparks)
        if (this.probe) {
          for (const s of this.sentries) {
            if (Math.hypot(this.probe.x - s.x, this.probe.y - s.y) <= s.radius + this.probe.r) {
              this.audio.playBounce('rock');
              this.particles.emitSparks(this.probe.x, this.probe.y, '#ff7b6b', 18);
              this.probe = null;
              this.trail = [];
              break;
            }
          }
        }

        // Beacon hit check
        if (this.probe) {
          const b = this.level.beacon;
          if (Math.hypot(this.probe.x - b.x, this.probe.y - b.y) <= b.radius + this.probe.r) {
            this._completeLevel();
            return;
          }
        }
      }

      if (this.probe) {
        this.trail.push({ x: this.probe.x, y: this.probe.y });
        if (this.trail.length > CONFIG.trailLength) this.trail.shift();

        // Reset probe when it leaves bounds, settles too long, or exceeds bounce cap
        const speed = Math.hypot(this.probe.vx, this.probe.vy);
        if (
          this.probe.y > CONFIG.height + 40 ||
          this.probe.bounces > CONFIG.maxBounces ||
          (this.probe.age > 0.8 && speed < 32) ||
          this.probe.age > 7
        ) {
          this.probe = null;
          this.trail = [];
        }
      }
    }

    _loop(timestamp) {
      if (!this.lastTime) this.lastTime = timestamp;
      const dt = Math.min(0.033, (timestamp - this.lastTime) / 1000);
      this.lastTime = timestamp;

      this._update(dt);
      this.renderer.draw({
        level: this.level,
        angleDeg: this.angleDeg,
        powerPct: this.powerPct,
        probe: this.probe,
        trail: this.trail,
        collectedStars: this.collectedStars,
        beaconLit: this.beaconLit,
        particles: this.particles,
        sentries: this.sentries,
        icebergs: this.icebergs,
      });

      requestAnimationFrame((t) => this._loop(t));
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    window.fjordPeriscope = new Game();
  });
})();
