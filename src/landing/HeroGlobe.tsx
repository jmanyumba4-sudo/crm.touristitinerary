import React, { useEffect, useRef } from 'react';

interface GlobeCity {
  lat: number;
  lon: number;
  accent?: boolean;
}

interface OrbitalFlight {
  inclinationDeg: number;
  ascendingDeg: number;
  radius: number;
  phase: number;
  speed: number; // radians/sec (negative reverses direction cleanly)
  amber: boolean;
}

interface MapDot {
  vec: [number, number, number];
  isIndia: boolean;
}

const DEG = Math.PI / 180;

// Clean glowing travel hub pins on map surface
const CITIES: GlobeCity[] = [
  { lat: 28.6, lon: 77.2 }, // Delhi
  { lat: 26.7, lon: 88.3, accent: true }, // Bagdogra / Sikkim
  { lat: 15.4, lon: 73.8 }, // Goa
  { lat: 9.9, lon: 76.3, accent: true }, // Kochi
  { lat: 25.2, lon: 55.3 }, // Dubai
  { lat: 1.35, lon: 103.8 }, // Singapore
  { lat: 51.5, lon: -0.1 }, // London
  { lat: 40.7, lon: -74.0 }, // New York
];

// 4 well-spaced 360° great-circle orbital flights circling the whole globe smoothly
const ORBITS: OrbitalFlight[] = [
  { inclinationDeg: 24, ascendingDeg: 18, radius: 1.12, phase: 0.4, speed: 0.42, amber: true },
  { inclinationDeg: -38, ascendingDeg: 82, radius: 1.15, phase: 2.1, speed: 0.36, amber: false },
  { inclinationDeg: 14, ascendingDeg: -60, radius: 1.1, phase: 3.9, speed: -0.34, amber: false },
  { inclinationDeg: 60, ascendingDeg: -22, radius: 1.14, phase: 5.2, speed: 0.38, amber: true },
];

type Polygon = Array<[number, number]>; // [lat, lon]

const INDIA_POLYGON: Polygon = [
  [35.2, 74.2],
  [35.5, 78.2],
  [32.5, 79.0],
  [29.8, 81.0],
  [28.0, 88.2],
  [27.8, 92.2],
  [28.4, 96.5],
  [25.2, 94.8],
  [22.5, 92.8],
  [21.6, 88.2],
  [19.2, 85.0],
  [16.0, 81.2],
  [13.0, 80.3],
  [9.3, 78.8],
  [8.1, 77.5],
  [10.2, 76.1],
  [15.2, 73.9],
  [20.2, 72.7],
  [22.4, 68.9],
  [24.3, 68.5],
  [27.5, 70.1],
  [31.5, 74.4],
];

const WORLD_POLYGONS: Polygon[] = [
  // Europe
  [
    [36, -9], [43, -9], [44, 2], [49, 2], [54, 9], [60, 5], [70, 22], [66, 38],
    [55, 36], [46, 30], [41, 28], [38, 22], [41, 15], [43, 5], [36, -5],
  ],
  // Africa
  [
    [35, -6], [37, 10], [32, 15], [31, 32], [22, 37], [12, 44], [11, 51], [2, 45],
    [-11, 40], [-26, 33], [-34, 24], [-34, 18], [-22, 14], [-6, 12], [4, 9],
    [5, -4], [14, -17], [26, -14],
  ],
  // Madagascar
  [[-12, 49], [-16, 50], [-25, 47], [-25, 44], [-16, 45]],
  // Arabian Peninsula & Asia
  [
    [30, 35], [37, 36], [42, 42], [55, 38], [68, 45], [72, 80], [70, 130],
    [65, 170], [54, 140], [42, 130], [34, 121], [22, 114], [18, 108], [10, 104],
    [2, 103], [10, 98], [18, 95], [22, 92], [28, 88], [30, 81], [35, 75],
    [32, 69], [25, 62], [26, 56], [23, 59], [16, 53], [13, 44], [20, 40],
  ],
  // Sri Lanka
  [[9.7, 80], [8.2, 81.6], [6.1, 81.1], [6.1, 80], [8, 79.8]],
  // Japan
  [[32, 130], [36, 140], [44, 144], [43, 140], [35, 135]],
  // Indonesia & Borneo
  [[6, 115], [1, 118], [-3, 116], [-3, 109], [2, 109]],
  [[4, 96], [-6, 105], [-7, 114], [-8, 105], [1, 98]],
  // Australia
  [
    [-12, 131], [-12, 136], [-15, 145], [-25, 153], [-37, 150], [-38, 141],
    [-33, 134], [-34, 115], [-22, 114], [-15, 124],
  ],
  // North America
  [
    [70, -162], [71, -135], [68, -95], [60, -78], [53, -56], [45, -66], [40, -74],
    [30, -81], [25, -80], [29, -90], [21, -97], [18, -88], [10, -84], [15, -93],
    [23, -106], [32, -117], [48, -124], [60, -148],
  ],
  // South America
  [
    [10, -75], [11, -62], [5, -52], [-5, -35], [-14, -39], [-23, -43], [-34, -53],
    [-42, -65], [-54, -68], [-50, -75], [-35, -72], [-18, -70], [-5, -81], [4, -77],
  ],
  // Greenland
  [[82, -35], [76, -20], [61, -44], [68, -54], [78, -68]],
];

function pointInPolygon(lat: number, lon: number, poly: Polygon): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [yi, xi] = poly[i];
    const [yj, xj] = poly[j];
    const intersect =
      yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function toSpherePoint(latDeg: number, lonDeg: number, radius = 1): [number, number, number] {
  const lat = latDeg * DEG;
  const lon = lonDeg * DEG;
  const cosLat = Math.cos(lat);
  return [
    radius * cosLat * Math.sin(lon),
    radius * Math.sin(lat),
    radius * cosLat * Math.cos(lon),
  ];
}

function orbitPoint(orbit: OrbitalFlight, theta: number): [number, number, number] {
  const inc = orbit.inclinationDeg * DEG;
  const asc = orbit.ascendingDeg * DEG;
  const r = orbit.radius;

  // Circle in XZ plane
  const x0 = r * Math.cos(theta);
  const y0 = 0;
  const z0 = r * Math.sin(theta);

  // Tilt by inclination around X
  const y1 = y0 * Math.cos(inc) - z0 * Math.sin(inc);
  const z1 = y0 * Math.sin(inc) + z0 * Math.cos(inc);

  // Rotate ascending node around Y
  const x2 = x0 * Math.cos(asc) + z1 * Math.sin(asc);
  const z2 = -x0 * Math.sin(asc) + z1 * Math.cos(asc);

  return [x2, y1, z2];
}

function generateMapDots(): MapDot[] {
  const dots: MapDot[] = [];

  for (let lat = 8; lat <= 36; lat += 1.9) {
    for (let lon = 68; lon <= 97; lon += 1.9) {
      if (pointInPolygon(lat, lon, INDIA_POLYGON)) {
        dots.push({ vec: toSpherePoint(lat, lon, 1), isIndia: true });
      }
    }
  }

  for (let lat = -58; lat <= 80; lat += 3.8) {
    const lonStep = Math.max(3.8, 3.8 / Math.max(0.35, Math.cos(lat * DEG)));
    for (let lon = -178; lon <= 178; lon += lonStep) {
      if (
        lat >= 8 &&
        lat <= 36 &&
        lon >= 68 &&
        lon <= 97 &&
        pointInPolygon(lat, lon, INDIA_POLYGON)
      ) {
        continue;
      }
      for (const poly of WORLD_POLYGONS) {
        if (pointInPolygon(lat, lon, poly)) {
          dots.push({ vec: toSpherePoint(lat, lon, 1), isIndia: false });
          break;
        }
      }
    }
  }

  return dots;
}

const PRECOMPUTED_MAP_DOTS = generateMapDots();
const INDIA_OUTLINE_VECS = INDIA_POLYGON.map(([lat, lon]) => toSpherePoint(lat, lon, 1));

function projectPoint(
  x: number,
  y: number,
  z: number,
  rotY: number,
  tiltX: number,
  cx: number,
  cy: number,
  R: number
): { sx: number; sy: number; z: number } {
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const x1 = x * cosY + z * sinY;
  const z1 = -x * sinY + z * cosY;

  const cosX = Math.cos(tiltX);
  const sinX = Math.sin(tiltX);
  const y2 = y * cosX - z1 * sinX;
  const z2 = y * sinX + z1 * cosX;

  return {
    sx: cx + x1 * R,
    sy: cy - y2 * R,
    z: z2,
  };
}

function drawAirplane(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  scale: number,
  fill: string,
  glowColor: string,
  alpha = 1
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  ctx.shadowColor = glowColor;
  ctx.shadowBlur = 12;
  ctx.fillStyle = fill;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.lineWidth = 1.1;
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(13, 0);
  ctx.lineTo(3.5, -2.0);
  ctx.lineTo(-3.2, -11.8);
  ctx.lineTo(-6.2, -11.8);
  ctx.lineTo(-3.0, -2.0);
  ctx.lineTo(-9.2, -1.6);
  ctx.lineTo(-12.2, -5.6);
  ctx.lineTo(-14.2, -5.6);
  ctx.lineTo(-12.2, 0);
  ctx.lineTo(-14.2, 5.6);
  ctx.lineTo(-12.2, 5.6);
  ctx.lineTo(-9.2, 1.6);
  ctx.lineTo(-3.0, 2.0);
  ctx.lineTo(-6.2, 11.8);
  ctx.lineTo(-3.2, 11.8);
  ctx.lineTo(3.5, 2.0);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.stroke();

  ctx.restore();
}

export const HeroGlobe: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cityVectors = CITIES.map((c) => toSpherePoint(c.lat, c.lon, 1));
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = 440;
    let height = 440;
    let dpr = 1;
    let rotY = -79 * DEG;
    const tiltX = 0.32;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartRot = rotY;
    let isVisible = true;
    let rafId = 0;
    let lastTs = performance.now();

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(260, Math.round(rect.width));
      height = width;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragStartX = e.clientX;
      dragStartRot = rotY;
      canvas.setPointerCapture?.(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      rotY = dragStartRot + (e.clientX - dragStartX) * 0.008;
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      if (!prefersReducedMotion && isVisible && !isDragging) {
        rotY += dt * 0.22;
      }

      if (isVisible) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);

        const cx = width / 2;
        const cy = height / 2;
        const R = width * 0.41;
        const timeSec = now / 1000;
        const scaleFactor = width / 440;

        // Ambient radial glow behind globe
        const outerHalo = ctx.createRadialGradient(cx, cy, R * 0.65, cx, cy, R * 1.24);
        outerHalo.addColorStop(0, 'rgba(11, 107, 106, 0.09)');
        outerHalo.addColorStop(0.55, 'rgba(15, 163, 159, 0.05)');
        outerHalo.addColorStop(1, 'rgba(251, 248, 243, 0)');
        ctx.fillStyle = outerHalo;
        ctx.beginPath();
        ctx.arc(cx, cy, R * 1.24, 0, Math.PI * 2);
        ctx.fill();

        // Ocean / sphere surface
        const sphereGrad = ctx.createRadialGradient(
          cx - R * 0.28,
          cy - R * 0.26,
          R * 0.08,
          cx,
          cy,
          R
        );
        sphereGrad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
        sphereGrad.addColorStop(0.52, 'rgba(227, 239, 238, 0.72)');
        sphereGrad.addColorStop(0.88, 'rgba(181, 223, 220, 0.42)');
        sphereGrad.addColorStop(1, 'rgba(11, 107, 106, 0.16)');
        ctx.fillStyle = sphereGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.fill();

        // Subtle graticule lines
        ctx.lineWidth = 0.7;
        for (let lon = -180; lon < 180; lon += 30) {
          let prev: { sx: number; sy: number; z: number } | null = null;
          for (let lat = -84; lat <= 84; lat += 6) {
            const [vx, vy, vz] = toSpherePoint(lat, lon, 1);
            const pt = projectPoint(vx, vy, vz, rotY, tiltX, cx, cy, R);
            if (prev) {
              const front = pt.z > -0.05 && prev.z > -0.05;
              ctx.strokeStyle = front
                ? 'rgba(11, 107, 106, 0.14)'
                : 'rgba(11, 107, 106, 0.04)';
              ctx.beginPath();
              ctx.moveTo(prev.sx, prev.sy);
              ctx.lineTo(pt.sx, pt.sy);
              ctx.stroke();
            }
            prev = pt;
          }
        }
        for (let lat = -60; lat <= 60; lat += 30) {
          let prev: { sx: number; sy: number; z: number } | null = null;
          for (let lon = -180; lon <= 180; lon += 6) {
            const [vx, vy, vz] = toSpherePoint(lat, lon, 1);
            const pt = projectPoint(vx, vy, vz, rotY, tiltX, cx, cy, R);
            if (prev) {
              const front = pt.z > -0.05 && prev.z > -0.05;
              ctx.strokeStyle = front
                ? 'rgba(11, 107, 106, 0.14)'
                : 'rgba(11, 107, 106, 0.04)';
              ctx.beginPath();
              ctx.moveTo(prev.sx, prev.sy);
              ctx.lineTo(pt.sx, pt.sy);
              ctx.stroke();
            }
            prev = pt;
          }
        }

        // Back-hemisphere orbit tracks + back-hemisphere airplanes (subtle depth)
        const pendingFrontPlanes: Array<{
          x: number;
          y: number;
          angle: number;
          scale: number;
          amber: boolean;
        }> = [];

        for (const orbit of ORBITS) {
          const trackColorBack = orbit.amber
            ? 'rgba(242, 163, 58, 0.14)'
            : 'rgba(11, 107, 106, 0.12)';
          const trackColorFront = orbit.amber
            ? 'rgba(242, 163, 58, 0.48)'
            : 'rgba(11, 107, 106, 0.36)';

          // Full 360° circular ring around globe
          const ringSteps = 64;
          let prevRingPt: { sx: number; sy: number; z: number } | null = null;
          for (let s = 0; s <= ringSteps; s++) {
            const ang = (s / ringSteps) * Math.PI * 2;
            const [ox, oy, oz] = orbitPoint(orbit, ang);
            const pt = projectPoint(ox, oy, oz, rotY, tiltX, cx, cy, R);
            if (prevRingPt) {
              const isFront = pt.z > 0 && prevRingPt.z > 0;
              ctx.strokeStyle = isFront ? trackColorFront : trackColorBack;
              ctx.lineWidth = isFront ? 1.35 : 0.85;
              ctx.beginPath();
              ctx.moveTo(prevRingPt.sx, prevRingPt.sy);
              ctx.lineTo(pt.sx, pt.sy);
              ctx.stroke();
            }
            prevRingPt = pt;
          }

          const theta = prefersReducedMotion ? orbit.phase : orbit.phase + timeSec * orbit.speed;
          const [px, py, pz] = orbitPoint(orbit, theta);
          const planePt = projectPoint(px, py, pz, rotY, tiltX, cx, cy, R);

          const dirSign = orbit.speed >= 0 ? 1 : -1;
          const [ax, ay, az] = orbitPoint(orbit, theta + dirSign * 0.04);
          const aheadPt = projectPoint(ax, ay, az, rotY, tiltX, cx, cy, R);
          const heading = Math.atan2(aheadPt.sy - planePt.sy, aheadPt.sx - planePt.sx);
          const depthScale = (1.02 + Math.max(-0.2, planePt.z) * 0.42) * scaleFactor;

          if (planePt.z < 0) {
            drawAirplane(
              ctx,
              planePt.sx,
              planePt.sy,
              heading,
              depthScale * 0.88,
              orbit.amber ? '#D97706' : '#0B6B6A',
              'transparent',
              0.24
            );
          } else {
            // Glowing contrail behind front-facing airplane
            ctx.lineCap = 'round';
            const trailSteps = 12;
            for (let k = 0; k < trailSteps; k++) {
              const a0 = theta - dirSign * ((trailSteps - k) / trailSteps) * 0.42;
              const a1 = theta - dirSign * ((trailSteps - k - 1) / trailSteps) * 0.42;
              const [tx0, ty0, tz0] = orbitPoint(orbit, a0);
              const [tx1, ty1, tz1] = orbitPoint(orbit, a1);
              const p0 = projectPoint(tx0, ty0, tz0, rotY, tiltX, cx, cy, R);
              const p1 = projectPoint(tx1, ty1, tz1, rotY, tiltX, cx, cy, R);
              if (p0.z > -0.1 && p1.z > -0.1) {
                const alpha = ((k + 1) / trailSteps) * 0.85;
                ctx.strokeStyle = orbit.amber
                  ? `rgba(242, 163, 58, ${alpha})`
                  : `rgba(11, 107, 106, ${alpha})`;
                ctx.lineWidth = 2.6;
                ctx.beginPath();
                ctx.moveTo(p0.sx, p0.sy);
                ctx.lineTo(p1.sx, p1.sy);
                ctx.stroke();
              }
            }
            pendingFrontPlanes.push({
              x: planePt.sx,
              y: planePt.sy,
              angle: heading,
              scale: depthScale,
              amber: orbit.amber,
            });
          }
        }

        // Dotted World + India Map Landmasses
        for (let i = 0; i < PRECOMPUTED_MAP_DOTS.length; i++) {
          const dot = PRECOMPUTED_MAP_DOTS[i];
          const [vx, vy, vz] = dot.vec;
          const pt = projectPoint(vx, vy, vz, rotY, tiltX, cx, cy, R);

          if (pt.z <= 0.02) {
            ctx.fillStyle = 'rgba(11, 107, 106, 0.08)';
            ctx.beginPath();
            ctx.arc(pt.sx, pt.sy, 1.15 * scaleFactor, 0, Math.PI * 2);
            ctx.fill();
            continue;
          }

          const depthAlpha = Math.min(1, 0.35 + pt.z * 0.65);
          if (dot.isIndia) {
            ctx.fillStyle = `rgba(11, 107, 106, ${Math.min(1, depthAlpha + 0.18)})`;
            ctx.beginPath();
            ctx.arc(pt.sx, pt.sy, 2.15 * scaleFactor, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = `rgba(22, 133, 132, ${depthAlpha * 0.56})`;
            ctx.beginPath();
            ctx.arc(pt.sx, pt.sy, 1.75 * scaleFactor, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // India Amber Outline on front hemisphere
        let prevInd: { sx: number; sy: number; z: number } | null = null;
        let firstInd: { sx: number; sy: number; z: number } | null = null;
        for (const [vx, vy, vz] of INDIA_OUTLINE_VECS) {
          const pt = projectPoint(vx, vy, vz, rotY, tiltX, cx, cy, R);
          if (!firstInd) firstInd = pt;
          if (prevInd && prevInd.z > 0.05 && pt.z > 0.05) {
            ctx.strokeStyle = 'rgba(242, 163, 58, 0.65)';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(prevInd.sx, prevInd.sy);
            ctx.lineTo(pt.sx, pt.sy);
            ctx.stroke();
          }
          prevInd = pt;
        }
        if (prevInd && firstInd && prevInd.z > 0.05 && firstInd.z > 0.05) {
          ctx.strokeStyle = 'rgba(242, 163, 58, 0.65)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(prevInd.sx, prevInd.sy);
          ctx.lineTo(firstInd.sx, firstInd.sy);
          ctx.stroke();
        }

        // Outer sphere border
        ctx.strokeStyle = 'rgba(11, 107, 106, 0.25)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.stroke();

        // City Hub Glowing Pins
        for (let i = 0; i < CITIES.length; i++) {
          const city = CITIES[i];
          const [vx, vy, vz] = cityVectors[i];
          const pt = projectPoint(vx, vy, vz, rotY, tiltX, cx, cy, R);
          if (pt.z < 0.08) continue;

          ctx.fillStyle = city.accent ? 'rgba(242, 163, 58, 0.35)' : 'rgba(11, 107, 106, 0.28)';
          ctx.beginPath();
          ctx.arc(pt.sx, pt.sy, 6.2 * scaleFactor, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = city.accent ? '#F2A33A' : '#0B6B6A';
          ctx.beginPath();
          ctx.arc(pt.sx, pt.sy, 3.0 * scaleFactor, 0, Math.PI * 2);
          ctx.fill();
        }

        // Render front-hemisphere airplanes cleanly on top of map & glow pins
        for (const p of pendingFrontPlanes) {
          drawAirplane(
            ctx,
            p.x,
            p.y,
            p.angle,
            p.scale,
            p.amber ? '#D97706' : '#0B6B6A',
            p.amber ? 'rgba(242, 163, 58, 0.72)' : 'rgba(11, 107, 106, 0.58)',
            1
          );
        }
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative mx-auto flex aspect-square w-full max-w-[460px] select-none items-center justify-center"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 rounded-full bg-gradient-to-tr from-[#E3EFEE] via-[#FBF8F3] to-[#FFF1D6]/70 blur-2xl"
      />
      <canvas
        ref={canvasRef}
        aria-label="Interactive rotating 3D world and India map globe with airplanes orbiting smoothly around it"
        className="relative z-10 cursor-grab touch-pan-y active:cursor-grabbing"
      />
    </div>
  );
};
