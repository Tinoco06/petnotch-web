# petnotch-web

Web de PetNotch: `/` para Mac y `/windows/` para Windows. El plan, con las fases y los criterios, está en el repositorio de la app: `docs/LANDING_PLAN.md`. **Para trabajar en la de Windows, lee antes [docs/WINDOWS.md](docs/WINDOWS.md).**

**Estado:** L1 a L4 hechas el 2026-12-24, a falta de que el usuario vea la página entera. Sin publicar: no la subas hasta que lo pida.

## Reglas

- **Sin degradados.** Colores planos, y solo los de `src/styles/tokens.css`, que salen de los dibujos.
- **Lo de arriba es el producto.** Medidas, tiempos y textos, los de la app de cada sistema. Lo que esa app no haga, en su página no se enseña.
- **Una mascota no sale sobre su propio color,** ni dos veces en la misma pantalla. La que vive arriba deja su sitio a la que baja (`standIn`, en `scenes/stage.ts`).
- Los dibujos se cambian en la app y se traen con `npm run pets`. Quietos, a píxeles enteros.
- Los textos, en inglés, en `src/texts`. Cada página tiene los suyos.
- No digas "Dynamic Island": es una marca de Apple. Tampoco uses símbolos de Apple ni de Microsoft: los iconos son propios.
- Sin analítica, cookies ni nada de fuera al cargar la página.
- Todo se entiende con "Reducir movimiento" y sin JavaScript.
- Cuatro momentos ligados al scroll en cada página, y solo cuatro. Nada de textos que aparecen flotando.

## Cómo está hecho

- `src/components`: una sección por archivo. `src/scenes`: lo que la mueve, con el mismo nombre. `src/lib`: lo que no sabe de secciones.
- `Front` es lo de arriba: `Notch` en Mac, `Island` en Windows. Las escenas que sirven a los dos solo usan `front`.
- **Se queda quieto con `position: sticky`,** no con el `pin` de GSAP: no hay saltos ni medidas que se queden viejas. Por eso nada de `overflow: hidden` por encima; `clip` sí vale.
- La clase `moves` se pone antes de pintar si se puede mover. Sin ella, todo está quieto y a la vista.
- **Un enlace del menú pasa de golpe por todas las escenas.** Lo que abra algo o avise, solo si su `ScrollTrigger` está activo (`isActive`). Si no, se queda abierto encima de otra sección.
- Un solo bucle, `lib/ticker.ts`, y cada escena se para cuando no se ve.
- Si cambias una medida del portátil en `Try.astro`, está también en `scenes/try.ts` (`small`), y el tamaño mínimo de ventana, en los dos.

## Skills

En `.claude/skills/`, de [Emil Kowalski](https://github.com/emilkowalski/skills) y [GSAP](https://github.com/greensock/gsap-skills), copiadas el 2026-12-24. Son guías de texto con licencia MIT.
