/** Quién vive arriba en cada sistema, y quiénes juegan abajo. */
export const homes = {
  mac: { lives: 'milo', plays: ['nori', 'coco', 'pipo', 'tango'] },
  windows: { lives: 'nori', plays: ['milo', 'coco', 'pipo', 'tango'] },
} as const;
