/**
 * Pitido corto con Web Audio. Safari solo permite sonido si el contexto se crea
 * durante un toque del usuario: por eso `primeAudio` se llama al marcar una serie.
 */
let ctx: AudioContext | null = null;

export function primeAudio(): void {
  try {
    const AudioCtx =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    ctx ??= new AudioCtx();
    if (ctx.state === "suspended") void ctx.resume();
  } catch {
    ctx = null;
  }
}

export function beep(): void {
  if (!ctx) return;
  const start = ctx.currentTime;
  [0, 0.22].forEach((offset) => {
    const osc = ctx!.createOscillator();
    const gain = ctx!.createGain();
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.0001, start + offset);
    gain.gain.exponentialRampToValueAtTime(0.25, start + offset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + offset + 0.18);
    osc.connect(gain).connect(ctx!.destination);
    osc.start(start + offset);
    osc.stop(start + offset + 0.2);
  });
}
