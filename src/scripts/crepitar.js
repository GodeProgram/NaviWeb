// Sonido de leña ardiendo, generado aquí mismo: no necesita ningún archivo.
export function crearCrepitar() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  const ctx = new Ctx();
  const hz = ctx.sampleRate;
  const N = hz * 14, cola = hz;
  const bruto = new Float32Array(N + cola);

  let grave = 0;
  for (let i = 0; i < bruto.length; i++) {
    grave = grave * 0.985 + (Math.random() * 2 - 1) * 0.015;
    bruto[i] = grave * 0.9;
  }
  for (let j = 0; j < 150; j++) {
    const ini = Math.floor(Math.random() * N);
    const fuerza = 0.05 + Math.pow(Math.random(), 4) * 0.5;
    const dura = hz * (0.002 + Math.random() * 0.012);
    for (let i = 0; i < dura * 5 && ini + i < bruto.length; i++) {
      bruto[ini + i] += (Math.random() * 2 - 1) * fuerza * Math.exp(-i / dura);
    }
  }
  // Fundimos la cola con el principio para que el bucle no tenga corte.
  const buf = ctx.createBuffer(1, N, hz);
  const datos = buf.getChannelData(0);
  for (let i = 0; i < N; i++) datos[i] = i < cola ? bruto[i] * (i / cola) + bruto[N + i] * (1 - i / cola) : bruto[i];

  const fuente = ctx.createBufferSource();
  fuente.buffer = buf;
  fuente.loop = true;
  const vol = ctx.createGain();
  vol.gain.value = 0;
  fuente.connect(vol);
  vol.connect(ctx.destination);
  fuente.start();
  return {
    reanudar() { return ctx.resume(); },
    volumen(v) { vol.gain.setTargetAtTime(v, ctx.currentTime, 0.4); },
  };
}
