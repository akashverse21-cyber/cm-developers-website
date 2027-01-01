export function run(move, canvas) {
  let elapsed = 0,
    playing = location.search.includes("tour"),
    last = performance.now();
  const shots = [
    [0, "CM Developers", [95, 170, 120], [8, 0, -76]],
    [8, "Casa Garden", [70, 130, 95], [8, 0, -76]],
    [18, "The entrance", [0, 4, 26], [0, 4, 0]],
    [28, "Through the gates", [0, 2, 14], [0, 2, -20]],
    [43, "The avenue", [0, 2, -48], [0, 2, -88]],
    [55, "Plot 1", [35, 19, -138], [48, 0, -157]],
    [65, "Park reserve", [68, 28, -107], [67, 0, -141]],
    [75, "Evening", [0, 9, -68], [0, 4, 0]],
    [84, "Casa Garden", [90, 145, 105], [8, 0, -76]],
    [90, "CM Developers", [115, 180, 135], [8, 0, -76]],
  ];
  function frame(now) {
    if (!playing) return;
    elapsed = Math.min(90, elapsed + Math.max(0, now - last) / 1000);
    last = now;
    const i = shots.findLastIndex((s) => s[0] <= elapsed),
      a = shots[i],
      b = shots[i + 1] || a;
    const u = (elapsed - a[0]) / (b[0] - a[0] || 1),
      mix = (k) => a[k].map((v, j) => v + (b[k][j] - v) * u);
    move(mix(2), mix(3), i === 7);
    parent.postMessage(
      { caption: a[1], seconds: Math.floor(elapsed) },
      location.origin,
    );
    if (elapsed < 90) requestAnimationFrame(frame);
    else playing = false;
  }
  onmessage = (e) => {
    if (e.origin !== location.origin) return;
    if (e.data === "pause") {
      playing = false;
      return;
    }
    if (e.data === "skip")
      elapsed = shots.find((s) => s[0] > elapsed)?.[0] ?? 90;
    if (e.data === "replay") elapsed = 0;
    if (!playing) {
      playing = true;
      last = performance.now();
      requestAnimationFrame(frame);
    }
  };
  canvas.addEventListener("pointerdown", () => (playing = false));
  if (playing) requestAnimationFrame(frame);
}
