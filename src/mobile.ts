export const touch = matchMedia("(pointer: coarse)").matches;
// Use consecutive busy frames only. Slow windows shed load faster than fast ones add it.
export class FrameBudget {
  level = 3;
  private count = 0;
  private sum = 0;
  private fast = 0;
  private slow = 0;
  reset() {
    this.sum = this.count = this.fast = this.slow = 0;
  }
  sample(ms: number) {
    if (ms <= 0 || ms > 250) {
      this.reset();
      return false;
    }
    this.sum += ms;
    this.count++;
    if (this.sum < 900 || this.count < 12) return false;
    const mean = this.sum / this.count;
    this.sum = this.count = 0;
    this.slow = mean > 34 ? this.slow + 1 : 0;
    this.fast = mean < 22 ? this.fast + 1 : 0;
    const next = Math.min(
      3,
      Math.max(0, this.level + (this.slow >= 2 ? -1 : this.fast >= 7 ? 1 : 0)),
    );
    if (next === this.level) return false;
    this.level = next;
    this.reset();
    return true;
  }
  ratio(preset: string) {
    const base =
      { Low: 1, Medium: 1.4, High: 2 }[preset] ??
      [0.8, 1, 1.3, 1.65][this.level];
    const limit = touch
      ? Math.sqrt(
          (preset === "High" ? 3200000 : 1750000) / (innerWidth * innerHeight),
        )
      : Infinity;
    return Math.min(devicePixelRatio, base, limit);
  }
}
