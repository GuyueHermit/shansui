// DEV-ONLY stub of src/audio.js — used only until the real soundscape lands.
export function createSoundscape() {
  let muted = false;
  let started = false;
  return {
    async start() { started = true; },
    async stop() { started = false; },
    async setTerm() {},
    async tap() {},
    setMuted(v) { muted = !!v; },
    isMuted() { return muted; },
    dispose() {},
    async renderTimeline() { return new ArrayBuffer(0); },
    get _started() { return started; },
  };
}
