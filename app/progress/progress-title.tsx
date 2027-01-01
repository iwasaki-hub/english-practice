"use client";

import { useEffect, useRef } from "react";

const title = "Daily Progress";

export default function ProgressTitle() {
  const heading = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = heading.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false;
    let cleanup: (() => void) | undefined;

    async function setup() {
      cleanup?.();
      if (motion.matches) return;
      const { default: Matter } = await import("matter-js");
      if (disposed || motion.matches) return;
      cleanup?.();
      const { Engine, Composite, Bodies, Body } = Matter;
      const engine = Engine.create({ gravity: { x: 0, y: 0, scale: 0 } });
      // Each letter moves relative to its typeset position, even after a resize.
      const letters = Array.from(root.querySelectorAll("span"));
      const bodies = letters.map(() => Bodies.circle(0, 0, 5, {
        frictionAir: 0.16, collisionFilter: { mask: 0 },
      }));
      Composite.add(engine.world, bodies);
      let drag: { id: number; index: number; x: number; y: number } | undefined;
      let frame = 0;
      let last = 0;
      const step = 1000 / 60;

      function tick(now: number) {
        frame = 0;
        let active = false;
        last = Math.max(last, now - 4 * step);
        while (now - last >= step) {
          bodies.forEach((body, i) => {
            const target = drag && i === drag.index ? drag : undefined;
            const k = body.mass * (target ? 0.28 : 0.055) / (step * step);
            Body.applyForce(body, body.position, {
              x: ((target?.x ?? 0) - body.position.x) * k,
              y: ((target?.y ?? 0) - body.position.y) * k,
            });
          });
          Engine.update(engine, step);
          last += step;
        }
        bodies.forEach(({ position, speed }, i) => {
          const { x, y } = position;
          if (Math.abs(x) + Math.abs(y) + speed > 0.1) active = true;
          letters[i].style.transform = `translate(${x}px,${y}px) rotate(${x * 0.6 - y * 0.25}deg)`;
        });
        if (active || drag) frame = requestAnimationFrame(tick);
        else reset();
      }

      function reset() {
        cancelAnimationFrame(frame);
        frame = 0;
        drag = undefined;
        letters.forEach((letter, i) => {
          letter.style.transform = "";
          Body.setPosition(bodies[i], { x: 0, y: 0 });
          Body.setVelocity(bodies[i], { x: 0, y: 0 });
        });
      }

      function start(event: PointerEvent) {
        if (drag || event.button !== 0) return;
        const index = letters.indexOf(event.target as HTMLSpanElement);
        if (index < 0) return;
        root.setPointerCapture(event.pointerId);
        drag = { id: event.pointerId, index, x: 0, y: 0 };
        bodies.forEach((body, i) => {
          Body.setVelocity(body, { x: 0, y: -8 * Math.exp(-Math.abs(i - index) / 2) });
        });
        if (!frame) {
          last = performance.now() - step;
          frame = requestAnimationFrame(tick);
        }
      }

      function move(event: PointerEvent) {
        if (drag?.id !== event.pointerId) return;
        const box = letters[drag.index].getBoundingClientRect();
        const pos = bodies[drag.index].position;
        drag.x = Math.max(-24, Math.min(24, event.clientX - box.left - box.width / 2 + pos.x));
        drag.y = Math.max(-32, Math.min(32, event.clientY - box.top - box.height / 2 + pos.y));
      }
      function release(event: PointerEvent) {
        if (drag?.id === event.pointerId) drag = undefined;
      }
      root.addEventListener("pointerdown", start);
      root.addEventListener("pointermove", move);
      root.addEventListener("lostpointercapture", release);
      document.addEventListener("visibilitychange", reset);
      cleanup = () => {
        reset();
        root.removeEventListener("pointerdown", start);
        root.removeEventListener("pointermove", move);
        root.removeEventListener("lostpointercapture", release);
        document.removeEventListener("visibilitychange", reset);
        Composite.clear(engine.world, false);
        Engine.clear(engine);
      };
    }
    void setup();
    motion.addEventListener("change", setup);
    return () => {
      disposed = true;
      motion.removeEventListener("change", setup);
      cleanup?.();
    };
  }, []);

  return (
    <h1 aria-label={title} className="mb-6 font-serif text-3xl wide:text-4xl font-bold tracking-tight">
      <span ref={heading} aria-hidden="true" className="inline-block motion-safe:touch-none motion-safe:select-none motion-safe:cursor-grab motion-safe:active:cursor-grabbing">
        {Array.from(title, (char, i) => char === " " ? " " : <span className="inline-block" key={i}>{char}</span>)}
      </span>
    </h1>
  );
}
