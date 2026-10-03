
// call stop() in a UseEffect cleanup function.
export class EffectDebounce {
  #timeoutId: NodeJS.Timeout | null;
  time;
  constructor(time: number) {
    this.#timeoutId = null;
    this.time = time;
  }

  start(func: () => void) {
    this.#timeoutId = setTimeout(func, this.time);
  }

  stop() {
    if (!this.#timeoutId) return;
    clearTimeout(this.#timeoutId);
  }
}
