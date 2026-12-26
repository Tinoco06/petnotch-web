# La página de Windows

Guía para quien la termine, sea una persona o un agente. La web tiene dos páginas, cada una en inglés y en español: `/` (Mac) y `/windows/`. Esta es la segunda. Escrita el 2026-12-24.

**Funciona ya, entera, y se puede publicar como está.** Lo que falta la mejora, y es esto, por orden:

1. [Cambiar las cuatro capturas del panel](#4-las-capturas) por otras sin mascota y a más resolución. Lo hace quien tenga Windows.
2. [Que el panel sea de verdad](#6-el-panel-vivo), y no una captura. Opcional.
3. [Lo que cambia cuando salga la 0.1.0](#7-el-día-que-salga-la-010).

## 1. Reglas

Además de las de [CLAUDE.md](../CLAUDE.md), que valen para las dos páginas:

- **Solo se enseña lo que la app de Windows hace hoy.** La sección 3 dice qué. Si dudas, manda el código de `windows/` en el repositorio de la app, luego sus documentos y luego esta guía.
- **No está publicada.** Hasta que lo esté, nada de botones de descarga ni de fechas.
- **La isla no imita a la de Apple.** Tiene su forma, sus colores y su línea. En Windows no hay notch, y la página no dice que lo haya. Solo el título para buscadores dice "notch-style island", porque así lo busca la gente: lo decidió el usuario el 2026-12-25.
- **No cambies la de Mac al tocar esta.** Lo que es solo de Windows está en `Island.astro`, `Line.astro`, `Computer.astro`, `lib/island.ts`, `scenes/line.ts`, `scenes/computer.ts` y `texts/*/windows.ts`. El resto lo usan las dos: si lo cambias, mira ambas.
- **Lo que cambies en un idioma, cámbialo en el otro.** El inglés está en `src/texts/en` y el español en `src/texts/es`. Una prueba falla si algo se queda sin traducir.

```bash
npm install --ignore-scripts
npm run dev        # http://localhost:4321/windows/
npm run check      # tipos: 0 errores
npm test           # las reglas que se comprueban solas
npm run build
```

En un ordenador con Windows, `/` te lleva sola a `/windows/`. Para ver la de Mac, `/?mac`.

## 2. Qué hay en cada sitio

| Archivo | Qué hace |
| --- | --- |
| `src/texts/en/windows.ts`, `src/texts/es/windows.ts` | Todos los textos de la página |
| `src/texts/en/demo.ts`, `src/texts/es/demo.ts` | Lo que dice la isla: los textos exactos de `Strings.resx` y `Strings.es.resx` |
| `src/components/Tray.astro` | La barra de tareas de abajo del hero, que en la de Mac es un Dock |
| `src/components/Island.astro` | La isla: cómo se ve en cada estado |
| `src/lib/island.ts` | Qué enseña, cuánto mide y cuándo cambia |
| `public/windows/panel-*.webp` | Las cuatro páginas del panel abierto |
| `src/components/Line.astro`, `src/scenes/line.ts` | "Its floor is your progress" |
| `src/components/Computer.astro`, `src/scenes/computer.ts` | "See how your computer is doing" |
| `src/components/Words.astro`, `src/scenes/words.ts` | Los títulos que suben palabra a palabra. Los usan las dos páginas |
| `src/components/Page.astro` | El orden de las secciones |
| `tests/rules.test.ts` | Comprueba, entre otras cosas, que las capturas midan lo que dice el código y que cada botón enseñe algo |

## 3. Lo que se puede decir y lo que no

**Se puede.** La fuente está en `windows/` del repositorio de la app.

| Dato | Fuente |
| --- | --- |
| Música de cualquier reproductor que la comparta con Windows, volumen, batería, red, Bluetooth, cuenta atrás, cronómetro, pomodoro, recordatorios que se repiten, calendario, hasta 4 ciudades, rendimiento y hasta 8 accesos rápidos | `README.md`, `SettingsNormalizer.cs` |
| Se esconde a pantalla completa, no toma el foco y va a cualquier monitor | `README.md` |
| Menos del 0,1 % del procesador en reposo, unos 40 MB, y 65 tras usar el panel | `docs/PERFORMANCE.md` |
| Solo usa internet para buscar una versión nueva, y solo si se lo piden | `docs/PRIVACY.md` |
| En concentración pasan la batería baja, un temporizador que acaba y los recordatorios | `IslandCoordinator.cs`: prioridad `High` o más |
| Windows 11 de 64 bits. En Windows 10 22H2 "debería", sin probar | `docs/DEVELOPMENT_STATUS.md` |

**No se puede,** porque no lo hace:

- Grabar la pantalla.
- Avisar de tareas o de Claude Code. Está en su `ROADMAP.md`.
- La luz del cargador por el borde de la pantalla.
- Escribir recordatorios en la isla como se dicen ("call Ana tomorrow at 9"). Se añaden en Ajustes.
- Decir que funciona en portátiles o con varios monitores **como algo probado**. Se ha usado en un solo ordenador de sobremesa.

## 4. Las capturas

Las de ahora están recortadas de `windows/docs/images/panel.png`. Valen, pero tienen tres pegas: llevan a Nori pintada (si alguien elige a Coco, al abrir el panel sale Nori), van justas de resolución y la carátula tiene un degradado, que en esta web no se usa. La hora y la fecha son fijas, y eso solo lo arregla [el panel vivo](#6-el-panel-vivo).

### Qué tienen que ser

| Archivo | Página | Qué se ve | Tamaño a 1× |
| --- | --- | --- | --- |
| `panel-now.png` | Now | *Clair de lune*, Claude Debussy, *Suite bergamasque · Music*, sonando (se ve el botón de pausa), 1:22 de 3:34. Altavoces al 40 %. Batería 64 %, *3 h 20 min left*. Red *Home*. *Headphones*, batería 80 % | 455 × 316 |
| `panel-focus.png` | Focus | Pomodoro en 18:17, *Round 1 of 4*. Concentración encendida. *Water the plants*, *Tomorrow, 9:00 AM* | 455 × 392 |
| `panel-calendar.png` | Calendar | El mes, con hoy marcado. Madrid y Tokyo | 455 × 306 |
| `panel-computer.png` | Computer | Procesador 16 %, memoria 23.3 de 29.8 GB, gráficos 12 %, disco 3 %. Cinco accesos rápidos | 455 × 404 |

- **PNG de 1365 puntos de ancho (3×).** Con 910 (2×) también se aceptan.
- **Solo el panel:** sin fondo ni sombra, y con las esquinas transparentes. Radio de 28.
- **Sin mascota.** Apagada en los ajustes: queda la línea, y la web pone encima la que esté elegida, viva.
- Tema oscuro, acento ámbar (`#F4B04F`), en inglés. **Si puedes, también en español:** la página en español enseña hoy las de inglés, y lo dice bajo los botones. Habría que ponerles otro nombre, elegirlas en `Island.astro` y `Try.astro` según el idioma, y quitar esa frase de `try.note`.
- Los datos, inventados: nunca los de una persona.
- Carátula plana: fondo `#282E48` y un círculo `#F9E3C2`. Es la misma que usa la web.

El alto puede cambiar si cambia la app: el comando de abajo lo lee de la imagen.

### Cómo hacerlas

La app ya se dibuja a sí misma en `windows/tests/PetNotch.IntegrationTests/Interface/Pictures.cs`. Basta con un método más. Este está escrito a partir de los que ya hay y **no se ha compilado**, porque se escribió desde un Mac:

```csharp
/// <summary>Each page of the panel in a file of its own, for the website: no background, no shadow, no pet.</summary>
[Fact(Explicit = true)]
public void The_website() => host.Run(scene =>
{
    Fill(scene);
    scene.Settings.Update(settings => settings with { Pet = settings.Pet with { IsEnabled = false } });
    scene.Island.Open();
    var timers = (TimersPanel)scene.Module<TimersModule>().Panel!;
    timers.Selected = timers.Timers.OfType<PomodoroTimer>().Single();
    timers.Selected.ToggleCommand.Execute(null);
    scene.Wait(400);
    foreach (var (page, name) in new[] { (PanelPage.Now, "now"), (PanelPage.Focus, "focus"), (PanelPage.Calendar, "calendar"), (PanelPage.System, "computer") })
    {
        scene.Panel.SelectedTab = scene.Panel.Tabs.Single(tab => tab.Page == page);
        scene.Wait(3);
        var (picture, island) = (Take(scene).Picture, scene.Outline.Bounds);
        var crop = new Int32Rect((int)(island.X * Sharpness), (int)(island.Y * Sharpness), (int)(island.Width * Sharpness), (int)(island.Height * Sharpness));
        File.WriteAllBytes(Path.Combine(Folder, $"panel-{name}.png"), Encode(new CroppedBitmap(picture, crop)));
    }
});
```

Al escribirlo, ten en cuenta:

- `Sharpness` vale 2. Para 3× tiene que ser un parámetro de `Rasterize`, sin cambiar las imágenes de la documentación.
- `Folder` no existe: es la carpeta que `Save` saca de `PETNOTCH_PICTURES`. Sácala a una propiedad.
- `Cover()` dibuja la carátula con un degradado. Para la web, la plana de arriba.
- Para el rendimiento, copia de `The_panel` el bucle que llena la gráfica.
- Se lanza con `scripts\build-pictures.ps1`, que ejecuta toda la clase.

### Cómo traerlas

```bash
npm run shots -- <carpeta donde están los cuatro PNG>
```

Comprueba que estén las cuatro, el ancho y las esquinas; las convierte a WebP, y pone en `island.ts` el alto de cada una. Si algo no vale, lo dice y no toca nada.

Después, en `src/lib/island.ts`, pon `picturesHavePet` a `false`. La mascota viva aparece en la cabecera, sobre la línea de la imagen, entre los puntos 118 y 250. Está probado con las capturas de ahora.

**Está bien si:** al elegir a Tango en "Choose who moves in" y abrir la isla, Tango anda por la línea del panel y no hay otra mascota; las esquinas no dejan ver ningún borde claro; y `npm test` pasa.

## 5. Sección por sección

Orden y colores, planos: blanco, azul, blanco, marino, azul, coral, blanco, color de la mascota, blanco, turquesa, blanco y marino. Los mismos que en la de Mac.

### La isla (`Island.astro`, `island.ts`)

Está arriba en toda la página. Copia los estados de `IslandStateMachine.cs` y las medidas de `IslandLayout.cs`:

| Estado | Cuándo | Qué enseña |
| --- | --- | --- |
| `rest` | Nada que contar | La mascota y la hora. 168 de ancho |
| `notice` | Algo ha cambiado, o hay algo en marcha | Icono, título y detalle. Hasta 400 de ancho |
| `preview` | El cursor lleva 220 ms encima | Lo que suena, o la hora y la fecha, y debajo volumen, batería y red |
| `panel` | Un clic | La captura, con las pestañas, Ajustes y cerrar pulsables |

- Se cierra 450 ms después de que se vaya el cursor. Con Escape, al momento.
- Está a 8 del borde de arriba. La mascota va a 2 puntos por píxel y manda en el alto: 42 con Nori, 57 con Coco, Milo y Pipo, y 40 con Tango.
- La línea está a 6 del borde de abajo, o a 9 si la isla mide más de 47. Mide 2 de alto y se llena con lo que esté pasando.
- Cuánto dura cada aviso: volumen 1,8 s; Bluetooth, cargador y red 3 s; fin de la cuenta atrás 6 s; recordatorio 8 s.
- Colores, de `Palette.cs`: texto `#F1F4F7`, secundario `#AEB8C4`, acento `#F4B04F`, positivo `#7BD3A4`. El fondo es plano, `#171C23`: en la app va de `#1B212A` a `#12161C`.

**Está bien si** se parece a `windows/docs/images/island.png` puesta al lado.

### Hero

- **Consigue** que se entienda en tres segundos: hay una isla arriba, es útil y vive alguien en ella.
- Nori vive en la isla. Juegan Milo, Coco, Pipo y Tango, de pie en la barra de tareas.
- El fondo es del color de Nori, y la barra, del de su barriga. La de Mac lleva los de Milo: así no se confunden.
- **Al cargar,** en unos 2,5 s: la isla crece desde un punto, suben las palabras del título, las cuatro llegan corriendo y a Nori se le cae la pelota, que rebota en el título. No se repite al venir de la otra página.
- **Al pulsar *Mac* o *Windows*** no se ve cambiar de página: la isla se estira hasta ser el notch y la barra de tareas se encoge hasta ser el Dock, rueda la palabra que cambia, la pastilla del botón se desliza, y Nori y Milo vuelan cada uno a su sitio.
- El botón dice *Get it early* y no *Install*, porque no hay instalador.

### This one works (`Try.astro`)

- **Consigue** que se toque el producto. Las mascotas saltan a un portátil, su pantalla crece hasta ser la página y la isla se abre dentro. En el móvil empieza apaisada y se estira hasta ser la del móvil.
- El portátil no lleva notch y tiene una barra de tareas con cinco cosas de las mascotas, dibujadas por nosotros. No pongas logotipos ni iconos de otros.
- Los seis botones: volumen, auriculares, canción, cargador, cuenta atrás de 10 s y recordatorio. Cada uno usa el texto exacto de la app (`Strings.resx`).
- **Si añades un botón,** añade su `case` en `Island.show`. Una prueba falla si falta.

### Its floor is your progress (`Line.astro`)

- **Consigue** que se entienda lo más propio de esta versión: la mascota pisa una línea que se llena con el progreso.
- Ocupa el sitio que en Mac tiene la luz del cargador. Al bajar, el volumen sube de 0 a 100: la línea se llena de lado a lado, Tango anda por el borde y la isla dice cuánto.
- Línea de 8 de alto, `#F4B04F` sobre `#4D5371`. Tango, a 9 puntos por píxel (6 en el móvil).
- El párrafo se enciende palabra a palabra mientras la línea se llena.
- Al subir por la página, la línea se vacía y Tango mira hacia el otro lado. Si se pasa de largo por un enlace del menú, no avisa.

### It naps while you work (`Focus.astro`)

- El panel se queda abierto en Focus mientras la sección está arriba, y el texto cuelga de él con su mismo ancho.
- Abajo duerme quien viva en la isla. Si es Nori, duerme Milo: el fondo es de su color y se perdería. En el título, «naps» da una cabezada.
- En el móvil caben a la vez el panel y el texto, hasta en 360 × 640. **Si alargas el texto, míralo ahí.**

### See how your computer is doing (`Computer.astro`)

- **Consigue** enseñar el rendimiento y los accesos rápidos sin parecer un panel de control.
- Cuatro medidores grandes con los datos de la captura. Pipo está de pie en la tarjeta. Al llegar se llenan y sus cifras suben con ellos; luego cambian cada 1,6 s, solo mientras se ven.
- **Falta, si se quiere:** enseñar los accesos rápidos, que ahora solo salen en el texto. Una fila de cuatro botones de 64 de alto bajo los medidores, con icono de 18 y nombre: *Settings, Task Manager, Explorer, Hide island*. Al pulsar *Hide island*, la isla se esconde y vuelve a los 2 s.

### And for the rest of the day (`More.astro`)

- *Music*, *Calendar*, *Bluetooth* y *Network*. Al señalar una, la isla la enseña; al irse, vuelve como estaba. Con el dedo señala el scroll: la que pasa por el centro.

### Choose who moves in (`Pets.astro`)

- **Consigue** que se entienda que Nori vive arriba. Al llegar baja a saludar, y al volver deja su silueta y un cartel: *Lives on the island*.
- La elegida vuela a la isla y la que estaba baja a su sitio. La isla cambia de alto con cada una.
- En el móvil se pasan con el dedo, de una en una.
- **El texto no dice "haz clic en ella y salta",** como en Mac: aquí un clic abre el panel.

### It keeps to itself, Install y Questions

- Las cifras y las promesas salen de la tabla de la sección 3. Si allí cambia algo, aquí también.
- Instalar son los cuatro pasos de `windows/docs/ONBOARDING.md`. Compruébalos en un ordenador limpio antes de publicar.

## 6. El panel vivo

Que cada página del panel sea HTML, como en la de Mac, y no una captura. **Solo merece la pena si queda igual que la app.** Medidas en puntos, sacadas de `windows/src/PetNotch.UI/Island/Templates` y `Styles`; en la página se multiplican por `var(--w)`.

**Común**

- Ancho 455, radio 28, fondo `#171C23`. Letra 13; títulos 15; detalles 11; la cifra grande 36. Los fuertes, en 600.
- Cabecera de 60. Hora (15) y fecha (11) desde el 16. Pestañas de 30 × 30 con centro en 272, 302, 332 y 362, y en 25 de alto; la elegida, sobre `#2A333F` con radio 8 y el icono en ámbar. Raya de 1 × 16. Ajustes en 401 y cerrar en 431.
- La línea, en el 52 de alto y de 14 a 441. La mascota, entre 118 y 250.
- Tarjetas: a 12 de los lados, 8 entre ellas, 12 de relleno, radio 14, fondo `#1E252E` y borde de 1 blanco al 10 %.
- Botones: de icono 30 × 30; discretos, 28 de alto, relleno 10; el ámbar, 32 de alto, radio 16, texto `#1A1205` en 600.
- Deslizador: línea de 4, tirador de 12 que pasa a 16 al señalarlo. Interruptor: 40 × 22, con un punto de 12.

**Now**

1. Música. Carátula de 60 con radio 10; título, artista, y disco y reproductor en `#8E99A8`. Anterior, pausa (40 × 40, ámbar) y siguiente. Debajo, 1:22, deslizador y 3:34.
2. Volumen. Botón de silencio, *Speakers* (11) sobre el deslizador, y el tanto por ciento en 600, a la derecha, en 42 de ancho. Al moverlo cambia el volumen de la isla.
3. Tres tarjetas iguales: batería, red y Bluetooth. Icono de 18, título en 600 y detalle de 11.

**Focus**

1. *Countdown*, *Stopwatch* y *Pomodoro*, centrados; la elegida sobre `#2A333F` con radio 8. La cifra, de 36. Una fila de 30: en la cuenta atrás, menos, 1′ 5′ 10′ 15′ 30′ 60′ y más; en el pomodoro, *Focus · Round 1 of 4* y *Skip*. Botón ámbar de 120 como mínimo (*Start*, *Pause*, *Resume*) y el de reiniciar. Raya, y *Focus mode*, *Only what matters appears on the island*, con su interruptor.
2. *Reminders*, con un botón de más. Cada uno, con su texto a la izquierda y cuándo a la derecha. El botón abre Ajustes: en la web, que no haga nada o que lo diga.

Las cuentas ya están resueltas en `lib/counts.ts`, y cómo se usan, en `lib/notch.ts`.

**Calendar**

- A la izquierda, 210: el mes en 600, flechas, los días de la semana (11) y las casillas de 26. Hoy, en un círculo ámbar. Los de otro mes, al 35 %.
- A la derecha, a 20: la fecha larga en 600 y las ciudades, con su diferencia (11) y la hora (15).

**Computer**

1. Gráfica de 44 de alto: línea de 1,5 en ámbar y relleno al 14 %. Los medidores en dos columnas, a 20: icono de 13, nombre en 600, valor a la derecha y una barra de 4. Debajo, bajada, subida y batería.
2. Accesos rápidos: cuatro por fila, de 64 de alto, icono de 18 y nombre de 11.

**Está bien si** cada página, al lado de su captura, no se distingue a un metro; se maneja entera con el teclado; y sigue habiendo 60 fotogramas por segundo al abrir.

## 7. El día que salga la 0.1.0

En `src/texts/en/windows.ts`, y lo mismo en `src/texts/es/windows.ts`:

- [ ] `hero.install`: "Install PetNotch". `hero.needs`: quitar "and still being tested".
- [ ] `install.title`: "Install it in about a minute". Los pasos, a tres: descargar `PetNotch-Setup-x64.exe` de [Releases](https://github.com/Tinoco06/PetNotch/releases?q=windows&expanded=true), abrirlo, y "Look up. It’s already there."
- [ ] **Decir que Windows avisará,** porque el instalador no está firmado, y enlazar a [cómo comprobarlo](https://github.com/Tinoco06/PetNotch/blob/main/windows/docs/TROUBLESHOOTING.md#windows-says-that-it-protected-your-pc). No lo escondas: quien no se lo espera, se va.
- [ ] `questions`: quitar "When will there be a download?" y cambiar cómo se quita: desde **Installed apps**, en los ajustes de Windows.
- [ ] Preguntar a Tinoco06 si cambia también la pregunta sobre Windows de `src/texts/en/mac.ts` y `es/mac.ts`, que dice "It isn’t out yet".

## 8. Antes de darla por buena

- [ ] `npm run check`, `npm test` y `npm run build`, sin errores.
- [ ] A 1440 × 900, 1280 × 660, 820 × 1180, 390 × 844 y 360 × 640: nada se sale de los lados y los botones no parten su texto.
- [ ] De *Windows* a *Mac* y vuelta, en ordenador y en móvil: nada parpadea ni se da la vuelta.
- [ ] Entera con el teclado: se ve dónde está el foco, Intro abre la isla y Escape la cierra.
- [ ] Con "Reducir movimiento" (en Windows, *Efectos de animación*) y sin JavaScript se entiende todo.
- [ ] Los enlaces del menú, desde arriba: al llegar no queda nada abierto encima del texto.
- [ ] La consola, sin errores.
- [ ] **En Windows de verdad, con Edge y Chrome.** Hasta ahora solo se ha visto en un Mac, donde la letra es otra. Mira sobre todo los anchos de la isla.
- [ ] La de Mac, igual que antes.
