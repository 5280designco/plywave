import { useEffect, useRef } from "react";

// A family of cubic splines rotated around a flowing centerline.
export function Filaments() {
  const ref = useRef();
  useEffect(() => {
    const c = ref.current,
      g = c.getContext("2d");
    g.scale(2, 2);
    let seed = 55;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 4900; i++) {
      let x = rnd() * 960,
        y = rnd() * 600;
      g.fillStyle =
        "rgba(255,149,79," + rnd() ** 4 * 0.58 * Math.min(1, x / 270) + ")";
      g.fillRect(x, y, rnd() * 1.5, rnd() * 1.5);
    }
    g.globalCompositeOperation = "lighter";
    function strand(t, j, a, width, hue) {
      const z = Math.sin(t * Math.PI),
        u = Math.cos(t * Math.PI),
        s = Math.sin(2 * Math.PI * t);
      g.beginPath();
      g.moveTo(-15, 510 + 80 * u + j);
      g.bezierCurveTo(
        248,
        505 - 68 * u + j,
        299 + 145 * t,
        430 + 74 * u + j,
        417 + 130 * t,
        246 + 84 * u + j,
      );
      g.bezierCurveTo(
        531 + 117 * t,
        23 + 70 * u - 60 * z + j,
        685 + 100 * t,
        13 + 195 * t + j,
        727 + 93 * t,
        152 + 160 * t + j,
      );
      g.bezierCurveTo(
        805 + 88 * t,
        404 + 167 * t + j,
        593 - 130 * t,
        433 - 122 * t + j,
        439 - 80 * t,
        376 - 61 * t + j,
      );
      g.bezierCurveTo(
        235 - 68 * t,
        300 + 79 * t + 60 * s + j,
        337 + 197 * t,
        109 + 45 * t + j,
        499 + 87 * t,
        171 + 73 * t + j,
      );
      g.bezierCurveTo(
        666 + 108 * t,
        230 + 85 * t + j,
        699 + 46 * t,
        496 + 71 * u + j,
        996,
        433 - 109 * u + j,
      );
      const grad = g.createLinearGradient(65, 0, 950, 0);
      for (const [p, v] of [
        [0, 0],
        [0.24, 0.26],
        [0.43, 0.78],
        [0.57, 1],
        [0.71, 0.68],
        [0.82, 0.94],
        [1, 0.1],
      ])
        grad.addColorStop(p, "rgba(255," + hue + ",23," + v * a + ")");
      g.strokeStyle = grad;
      g.lineWidth = width;
      g.stroke();
    }
    for (let i = 0; i < 260; i++)
      strand(rnd(), (rnd() - 0.5) * 50, 0.008, 8 + rnd() * 25, 49);
    for (let i = 0; i < 430; i++) {
      let t = i / 430;
      strand(
        t,
        rnd() * 0.6,
        (0.08 + rnd() ** 4 * 0.65) * (0.74 + 0.24 * Math.sin(23 * t)),
        0.45 + rnd() * 0.55,
        48 + Math.floor(80 * rnd()),
      );
    }
    for (let i = 0; i < 105; i++)
      strand(rnd(), (rnd() - 0.5) * 84, 0.12, 0.55, 106);
    for (let t of [0, 0.007, 0.18, 0.38, 0.79, 0.97, 1])
      strand(t, 0, 0.62, 1, 145);
  }, []);
  return <canvas aria-hidden="true" ref={ref} width="1920" height="1200" />;
}
