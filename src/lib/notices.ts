/** Qué aviso enseña el notch. Las mismas reglas que la app: `ActivityArbiter.swift`. */
export const Priority = { ongoing: 0, transient: 1, critical: 2 } as const;

export interface Notice {
  id: string;
  priority: (typeof Priority)[keyof typeof Priority];
  /** Cuándo caduca, en milisegundos. Sin él, dura hasta que se retire. */
  ends?: number;
}

/** Repetir un `id` lo renueva: no se apila. */
export const post = <N extends Notice>(list: N[], notice: N): N[] => [...list.filter((other) => other.id !== notice.id), notice];

export const live = <N extends Notice>(list: N[], now: number): N[] => list.filter((notice) => notice.ends === undefined || notice.ends > now);

/** Gana el de más prioridad y, a igualdad, el último. En modo concentración, lo pasajero no se ve. */
export function current<N extends Notice>(list: N[], isQuiet = false): N | undefined {
  return list
    .filter((notice) => !(isQuiet && notice.priority === Priority.transient))
    .reduce<N | undefined>((best, notice) => (best && best.priority > notice.priority ? best : notice), undefined);
}
