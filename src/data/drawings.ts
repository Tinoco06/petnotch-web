/** Dibujos pequeños, píxel a píxel, como los de las mascotas. Cada letra es un color, y el punto, nada. */
export const drawings = {
  // Un portátil con su notch y su Dock, y un monitor con la isla suelta y su barra. Son nuestros: sin marcas de nadie.
  mac: { ink: { k: '#000', s: '#f9e3c2', t: '#eea35c', b: '#8fabc7' }, art: `
    ..kkkkkkkkkkkkkkkk..
    ..ksssskkkkkkssssk..
    ..kssssskkkksssssk..
    ..kssssssssssssssk..
    ..kssssssssssssssk..
    ..kssssssssssssssk..
    ..kssssssssssssssk..
    ..kssssssssssssssk..
    ..kssssttttttssssk..
    ..kkkkkkkkkkkkkkkk..
    bbbbbbbbbbbbbbbbbbbb
    .bbbbbbbbbbbbbbbbbb.` },
  windows: { ink: { k: '#000', s: '#a0bad1', t: '#e8f1f7', b: '#8fabc7' }, art: `
    .kkkkkkkkkkkkkkkkkk.
    .kssssssssssssssssk.
    .kssssskkkkkksssssk.
    .kssssssssssssssssk.
    .kssssssssssssssssk.
    .kssssssssssssssssk.
    .kssssssssssssssssk.
    .kssssssssssssssssk.
    .kttttttttttttttttk.
    .kkkkkkkkkkkkkkkkkk.
    ........bbbb........
    ......bbbbbbbb......` },
  // Lo que hay en el Dock y en la barra de tareas: cosas de las mascotas.
  ball: { ink: { k: '#393442', t: '#4ac1c0', w: '#fff' }, art: `
    ..kk..
    .kttk.
    ktwttk
    kttttk
    .kttk.
    ..kk..` },
  paw: { ink: { w: '#fff' }, art: `
    ..w..w..
    ..w..w..
    w......w
    w..ww..w
    ..wwww..
    .wwwwww.
    .ww..ww.
    ........` },
  fish: { ink: { w: '#fff', k: '#282e48' }, art: `
    ...ww...
    ..wwww.w
    .wwwwwww
    wwkwwwww
    wwwwwwww
    .wwwwwww
    ..wwww.w
    ...ww...` },
  note: { ink: { w: '#fff' }, art: `
    ..wwwwww
    ..wwwwww
    ..w....w
    ..w....w
    ..w....w
    www..www
    www..www
    ........` },
  bone: { ink: { w: '#fff' }, art: `
    .....ww.
    .....www
    ....wwww
    ...www..
    ..www...
    wwww....
    www.....
    .ww.....` },
} satisfies Record<string, { ink: Record<string, string>; art: string }>;
