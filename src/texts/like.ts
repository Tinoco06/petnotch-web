/** La misma forma que en inglés, con otras palabras: si falta una frase, no compila. Los nombres que usa el código no cambian. */
export type Like<T> = T extends string ? string : { readonly [K in keyof T]: K extends 'id' | 'icon' | 'kind' ? T[K] : Like<T[K]> };
