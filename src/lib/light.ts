/** Una luz verde que sube desde la esquina de abajo, dobla arriba y entra en el notch. Como `EdgeLight.swift`. */
export class EdgeLight {
  private path: SVGPathElement;
  private run?: Promise<void>;

  constructor(svg: SVGElement, private isCalm: boolean) {
    this.path = svg.querySelector('path')!;
    this.layout();
    addEventListener('resize', () => this.layout());
  }

  private layout() {
    const { innerHeight: height, innerWidth: width } = window, inset = 3, corner = 14;
    const notch = width / 2 - (width < 640 ? 70 : 120);
    this.path.setAttribute('d', `M${inset} ${height + 6}V${corner}Q${inset} ${inset} ${corner} ${inset}H${notch}`);
  }

  /** Lo que ha subido, de 0 a 1. */
  set progress(value: number) {
    this.path.style.opacity = value > 0.001 ? '1' : '0';
    this.path.style.strokeDasharray = `${value} 2`;
    this.path.style.strokeDashoffset = '0';
  }

  /** Lo que queda entra en el notch. */
  drain() {
    if (this.isCalm) { this.progress = 0; return Promise.resolve(); }
    const move = this.path.animate({ strokeDashoffset: ['0', '-1'] }, { duration: 380, easing: 'cubic-bezier(0.4, 0, 1, 0.8)' });
    return move.finished.then(() => { this.progress = 0; }, () => undefined);
  }

  /** De un tirón, como al enchufarlo. Avisa cuando llega. */
  start(): Promise<void> {
    if (this.isCalm) return Promise.resolve();
    return (this.run ??= new Promise((arrived) => {
      this.path.style.opacity = '1';
      const move = this.path.animate({ strokeDasharray: ['0 2', '1 2'] }, { duration: 1000, easing: 'cubic-bezier(0.5, 0, 0.3, 1)' });
      move.finished.then(() => {
        this.progress = 1;
        arrived();
        this.run = undefined;
        void this.drain();
      });
    }));
  }
}
