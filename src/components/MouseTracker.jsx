import { useEffect, useRef } from "react";

export default function MouseTracker({ className = "" }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let points = [];
    let target = { x: 0, y: 0 };
    let animateHeader = true;
    let rafId;

    // Circ.easeInOut approximation
    const easeInOutCirc = (t) => (t < 0.5 ? (1 - Math.sqrt(1 - (2 * t) ** 2)) / 2 : (Math.sqrt(1 - (-2 * t + 2) ** 2) + 1) / 2);

    // Init sizing and grid
    const resize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = w;
      height = h;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      target = { x: width / 2, y: height / 2 };

      // Build points like original: 20x20 cells with jitter
      points = [];
      for (let x = 0; x < width; x += width / 20) {
        for (let y = 0; y < height; y += height / 20) {
          const px = x + Math.random() * (width / 20);
          const py = y + Math.random() * (height / 20);
          const p = {
            x: px,
            y: py,
            originX: px,
            originY: py,
            active: 0,
            circle: { radius: 2 + Math.random() * 2, active: 0 },
            // tween state
            t: 0,
            dur: 1 + Math.random(), // 1..2 sec
            fromX: px,
            fromY: py,
            toX: px,
            toY: py,
          };
          points.push(p);
        }
      }

      // For each point, find 5 closest
      for (let i = 0; i < points.length; i++) {
        const p1 = points[i];
        const closest = new Array(5);
        for (let j = 0; j < points.length; j++) {
          const p2 = points[j];
          if (p1 === p2) continue;
          let placed = false;
          for (let k = 0; k < 5; k++) {
            if (!placed) {
              if (closest[k] === undefined) {
                closest[k] = p2;
                placed = true;
              } else if (dist2(p1, p2) < dist2(p1, closest[k])) {
                closest[k] = p2;
                placed = true;
              }
            }
          }
        }
        p1.closest = closest;
      }

      // Kick off shifting targets
      for (const p of points) setNewShift(p, true);
    };

    const dist2 = (a, b) => {
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      return dx * dx + dy * dy;
    };

    // Start a new tween-like shift for a point
    const setNewShift = (p, snap = false) => {
      p.t = 0;
      p.dur = 1 + Math.random(); // 1..2 sec
      p.fromX = snap ? p.originX : p.x;
      p.fromY = snap ? p.originY : p.y;
      p.toX = p.originX - 50 + Math.random() * 100;
      p.toY = p.originY - 50 + Math.random() * 100;
    };

    const updateShift = (p, dt) => {
      p.t += dt / p.dur;
      if (p.t >= 1) {
        p.x = p.toX;
        p.y = p.toY;
        setNewShift(p);
        return;
      }
      const e = easeInOutCirc(Math.min(1, Math.max(0, p.t)));
      p.x = p.fromX + (p.toX - p.fromX) * e;
      p.y = p.fromY + (p.toY - p.fromY) * e;
    };

    // Events
    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      target.x = e.clientX - rect.left;
      target.y = e.clientY - rect.top;
    };
    const onTouchMove = (e) => {
      if (!e.touches) return;
      const rect = container.getBoundingClientRect();
      target.x = e.touches.clientX - rect.left;
      target.y = e.touches.clientY - rect.top;
    };
    const onScroll = () => {
      animateHeader = document.body.scrollTop <= height && document.documentElement.scrollTop <= height;
    };

    container.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("scroll", onScroll);

    // Prefer ResizeObserver to follow parent
    let ro;
    if ("ResizeObserver" in window) {
      ro = new ResizeObserver(resize);
      ro.observe(container);
    } else {
      window.addEventListener("resize", resize);
    }
    resize();

    // RAF loop
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (animateHeader) {
        ctx.clearRect(0, 0, width, height);

        for (const p of points) {
          updateShift(p, dt);

          const d2 = dist2(target, p);
          if (d2 < 4000) {
            p.active = 0.3;
            p.circle.active = 0.6;
          } else if (d2 < 20000) {
            p.active = 0.1;
            p.circle.active = 0.3;
          } else if (d2 < 40000) {
            p.active = 0.02;
            p.circle.active = 0.1;
          } else {
            p.active = 0;
            p.circle.active = 0;
          }

          // Lines to closest
          if (p.active) {
            ctx.strokeStyle = `rgba(255,255,255,${p.active})`;
            for (const q of p.closest) {
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.stroke();
            }
          }

          // Circle
          if (p.circle.active) {
            ctx.fillStyle = `rgba(255,255,255,${p.circle.active})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.circle.radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("scroll", onScroll);
      if (ro) ro.disconnect();
      else window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div ref={containerRef} className={`relative w-full h-full ${className}`}>
      <canvas ref={canvasRef} className="block w-full h-full bg-black" />
    </div>
  );
}
