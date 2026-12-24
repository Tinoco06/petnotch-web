const repo = 'https://github.com/Tinoco06/PetNotch';
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export const links = {
  /** Con `?mac` se queda en la de Mac aunque se venga desde Windows: ver Page.astro. */
  mac: `${base}/?mac`,
  windows: `${base}/windows/`,
  repo,
  license: `${repo}/blob/main/LICENSE`,
  issues: `${repo}/issues`,
  alerts: `${repo}#task-alerts`,
  pets: `${repo}/blob/main/docs/LIVING_PETS.md`,
  petPacks: `${repo}/blob/main/windows/docs/PET_PACKS.md`,
  build: `${repo}/blob/main/windows/docs/ONBOARDING.md`,
  measures: `${repo}/blob/main/windows/docs/PERFORMANCE.md`,
  checklist: `${repo}/blob/main/windows/docs/QA_CHECKLIST.md`,
  tinoco: 'https://github.com/Tinoco06',
  angel: 'https://github.com/Angelfmoncada',
};
