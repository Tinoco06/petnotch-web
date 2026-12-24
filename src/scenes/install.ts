import { $$, companion } from './stage';

/** Copiar una orden. */
export function install() {
  for (const button of $$<HTMLButtonElement>('[data-copy]')) {
    const words = button.textContent;
    let back = 0;
    button.addEventListener('click', async () => {
      await navigator.clipboard.writeText(button.dataset.copy!);
      button.textContent = button.dataset.copied!;
      companion.react();
      clearTimeout(back);
      back = window.setTimeout(() => { button.textContent = words; }, 2000);
    });
  }
}
