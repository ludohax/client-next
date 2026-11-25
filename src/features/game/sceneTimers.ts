// Phaser scenes can outlive a match while the App Router loads the next screen.
export class SceneTimers {
  private readonly active = new Set<number>();

  timeout(callback: () => void, delay: number) {
    const id = window.setTimeout(() => {
      this.active.delete(id);
      callback();
    }, delay);
    this.active.add(id);
    return id;
  }
  interval(callback: () => void, delay: number) {
    const id = window.setInterval(callback, delay);
    this.active.add(id);
    return id;
  }
  cancel(id: number | null | undefined) {
    if (id == null) return;
    window.clearTimeout(id);
    this.active.delete(id);
  }
  dispose() {
    for (const id of this.active) window.clearTimeout(id);
    this.active.clear();
  }
}
