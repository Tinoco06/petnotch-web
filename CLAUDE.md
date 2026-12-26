# petnotch-web

Web de PetNotch, en inglés y en español: `/` y `/es/` para Mac, `/windows/` y `/es/windows/` para Windows. El plan, con las fases y los criterios, está en el repositorio de la app: `docs/LANDING_PLAN.md`. **Para trabajar en la de Windows, lee antes [docs/WINDOWS.md](docs/WINDOWS.md).**

**Estado:** L1 a L4 hechas el 2026-12-24. Está en [petnotch.site](https://petnotch.site) para revisarla, sin anunciar. El dominio es de Namecheap y apunta a Vercel; `petnotch-web.vercel.app` lleva a ella. **Lo que llega a `main` se publica solo:** pruébalo antes.

## Reglas

- **Sin degradados.** Colores planos, y solo los de `src/styles/tokens.css`, que salen de los dibujos.
- **Lo de arriba es el producto.** Medidas, tiempos y textos, los de la app de cada sistema. Lo que esa app no haga, en su página no se enseña.
- **Una mascota no sale sobre su propio color,** ni dos veces en la misma pantalla. La que vive arriba deja su sitio a la que baja (`standIn`, en `scenes/stage.ts`).
- Los dibujos se cambian en la app y se traen con `npm run pets`. Quietos, a píxeles enteros.
- **Los textos, en `src/texts/en` y `src/texts/es`,** y cada página tiene los suyos. Si falta uno en español, no compila; si se queda en inglés, falla una prueba.
  - El español es neutro y de «tú», como la app: computadora, teléfono, audífonos. Los decimales, con punto.
  - Lo que dicen el notch y la isla (`demo.ts`) son las palabras de cada app: `Localizable.strings` en Mac y `Strings.es.resx` en Windows. Que no se separen.
  - La demo entiende recordatorios en los dos idiomas: `lib/phrase.ts`, con sus pruebas.
- **Cada página es la pantalla de su computadora,** y lleva los colores de quien vive en ella. La de Mac, los de Milo, con su barra de menús y su Dock. La de Windows, los de Nori, con su barra de tareas. Es lo que las distingue de un vistazo: se tiene que ver sin bajar, también en la ventana baja de un portátil.
- **No se cambia de idioma sin que lo pidan.** Hay un botón, y cada idioma tiene su dirección. Google desaconseja redirigir según el idioma del visitante.
- No digas "Dynamic Island": es una marca de Apple. Tampoco uses símbolos de Apple ni de Microsoft: los iconos son propios.
- Sin analítica, cookies ni nada de fuera al cargar la página. El usuario decidió el 2026-12-25 no contar visitas.
- Todo se entiende con "Reducir movimiento" y sin JavaScript.
- **El movimiento cuenta algo.** Cuatro escenas ligadas al scroll en cada página. Los textos se mueven así, y de ninguna otra forma:
  - Las palabras de un título suben al llegar a él (`Words.astro`, `scenes/words.ts`).
  - Un párrafo se enciende al ritmo de lo que cuenta, y las frases de privacidad, al leerlas.
  - Una palabra hace lo que dice: «naps» da una cabezada y a «done» le sale su marca.
- **El móvil no es la versión recortada.** El portátil también crece, la lista la señala el scroll y las mascotas se deslizan. `hover: none` decide lo que es del dedo; el ancho, solo lo que cabe.

## Cómo está hecho

- `src/components`: una sección por archivo. `src/scenes`: lo que la mueve, con el mismo nombre. `src/lib`: lo que no sabe de secciones.
- `Tray.astro` es lo de abajo del hero: el Dock o la barra de tareas. Sus iconos y los del botón *Mac / Windows* están dibujados píxel a píxel en `data/drawings.ts`.
- `Front` es lo de arriba: `Notch` en Mac, `Island` en Windows. Las escenas que sirven a los dos solo usan `front`.
- **Se queda quieto con `position: sticky`,** no con el `pin` de GSAP: no hay saltos ni medidas que se queden viejas. Por eso nada de `overflow: hidden` por encima; `clip` sí vale.
- La clase `moves` se pone antes de pintar si se puede mover. Sin ella, todo está quieto y a la vista.
- **Lo que se esconde para animarlo, lo esconde el mismo código que lo enseña,** y solo si aún no se ve. Si las escenas no cargan, `Page.astro` quita `moves` y la página queda entera.
- **De Mac a Windows se pasa con una transición entre páginas** (`base.css`). Lo que lleva el mismo `view-transition-name` en las dos viaja a su sitio. Entre idiomas también, pero ahí las palabras no son las mismas y rueda el título entero: la clase `says`, en `Page.astro`.
  - Un nombre repetido en una página la anula entera, sin avisar.
  - Las escenas esperan a que termine (`window.arrival`). Si algo cambia a mitad, el navegador se la salta.
  - En una mascota, el nombre va en su caja y no en el dibujo: si mira a la izquierda, al viajar se daría la vuelta.
  - Donde el navegador no sabe hacerlo, sale una página y entra la otra: `scenes/switch.ts`.
- **Un enlace del menú recorre la página entera,** en menos de 1,7 s, y cruza todas las escenas (`scenes/travel.ts`). Lo de arriba se queda quieto mientras tanto. Lo que abra algo o avise, solo si su `ScrollTrigger` está activo (`isActive`) y no se va de paso (`passing()`). Lo que se estrena una vez, con `whenSeen`: si no, se gasta sin que nadie lo vea.
- Un solo bucle, `lib/ticker.ts`, y cada escena se para cuando no se ve.
- Las medidas del portátil solo están en `Try.astro`: `scenes/try.ts` las lee de ahí. El tamaño mínimo de ventana sí está en los dos.

## Buscadores, IA y enlaces compartidos

- **Todo sale de `src/texts`,** por `src/lib/facts.ts`: los datos de schema.org, `sitemap.xml` y `llms.txt`. Nada que no se lea en la página.
- `title` y `description` son para los buscadores: hasta 60 y 160 letras. `share` es lo que se ve al pegar el enlace.
- Las imágenes de compartir y los iconos se dibujan con `npm run share`. **Si cambias el dibujo, cambia también su nombre:** las redes guardan la imagen por su dirección y seguirían enseñando la vieja. Google no admite iconos SVG: por eso hay un PNG.
- Cada página dice cuál es la misma en el otro idioma (`hreflang`), y las dos se tienen que nombrar: si una falta, Google no hace caso a ninguna.
- `vercel.json` deja una sola dirección por página: la de antes lleva a petnotch.site.
- `llms.txt` no lo usa Google. Está para los asistentes que lo buscan.
- La web está dada de alta en Search Console, en la cuenta del usuario. No quites `google-site-verification` de la portada: es lo que demuestra que es suya. No cuenta visitas.

## Skills

En `.claude/skills/`, de [Emil Kowalski](https://github.com/emilkowalski/skills) y [GSAP](https://github.com/greensock/gsap-skills), copiadas el 2026-12-24. Son guías de texto con licencia MIT.
