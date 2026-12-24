/** Lo que vive arriba: el notch en un Mac, la isla en Windows. Las escenas solo conocen esto. */
export interface Front {
  /** @param isHeld lo abre el scroll: salir con el cursor no lo cierra. */
  open(page?: string, isHeld?: boolean): void;
  close(): void;
  /** Quita lo pasajero: lo siguiente se tiene que ver ya, sin esperar turno. */
  hush(): void;
  /** Enseña algo de los botones o de la lista: `song`, `charge`, `volume`…
   *  @param isAsked lo ha pedido con un clic, y no solo al señalar: puede tomar el teclado. */
  show(id: string, isAsked?: boolean): void;
  /** Deja de enseñarlo, si era algo que dura mientras se señala. */
  end(id: string): void;
  /** La sección de concentración está arriba. Al irse, lo deja como estaba. */
  showFocus(isHere: boolean): void;
}
