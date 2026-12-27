/**
 * Canonical registry for Founder-approved LYCEUM visual masters.
 *
 * Source of truth for asset paths and integrity metadata:
 * public/assets/lyceum-character-library/00-README-ASSET-REGISTER/FINAL-MASTER-ASSET-MANIFEST.json
 *
 * Keep this registry aligned with that manifest. Master image files are immutable:
 * approved revisions must be added as new versions, never overwrite these paths.
 */

export type CharacterAssetKind =
  | 'founder'
  | 'executive'
  | 'living-agent'
  | 'group-poster';

export type CharacterAssetStatus = 'FINAL_MASTER_LOCKED';

export interface CharacterAsset {
  readonly id: string;
  readonly name: string;
  readonly role: string;
  readonly kind: CharacterAssetKind;
  readonly path: string;
  readonly src: string;
  readonly sha: string;
  readonly sizeBytes: number;
  readonly status: CharacterAssetStatus;
}

const LIBRARY_ROOT = '/assets/lyceum-character-library';

export const CHARACTER_ASSET_REGISTRY = [
  {
    id: 'founder',
    name: 'Dr. Anak Kiri Demograzy, S.Pd., M.Phil.',
    role: 'Founder & Supreme Chairman',
    kind: 'founder',
    path: '00-FOUNDER/dr-anak-kiri-demograzy.jpg',
    src: `${LIBRARY_ROOT}/00-FOUNDER/dr-anak-kiri-demograzy.jpg`,
    sha: 'd37433310357b5637652792eec9c2d222e4964e8',
    sizeBytes: 367632,
    status: 'FINAL_MASTER_LOCKED',
  },
  {
    id: 'ainun-core',
    name: 'AINUN CORE',
    role: 'CEO',
    kind: 'executive',
    path: '01-AINUN-CORE/ainun-core.jpg',
    src: `${LIBRARY_ROOT}/01-AINUN-CORE/ainun-core.jpg`,
    sha: '6b8926b9d61186f05abaf4a7240a02c8e8dbd28b',
    sizeBytes: 369206,
    status: 'FINAL_MASTER_LOCKED',
  },
  {
    id: 'angel',
    name: 'ANGEL',
    role: 'CSO — Strategy & Social Media',
    kind: 'living-agent',
    path: '02-LIVING-AGENTS/angel.jpg',
    src: `${LIBRARY_ROOT}/02-LIVING-AGENTS/angel.jpg`,
    sha: '7f25b92fc9a889adac3425971e0e1e4552d24c36',
    sizeBytes: 352651,
    status: 'FINAL_MASTER_LOCKED',
  },
  {
    id: 'odysseus',
    name: 'ODYSSEUS',
    role: 'Strategic Scenario Analyst',
    kind: 'living-agent',
    path: '02-LIVING-AGENTS/odysseus.jpg',
    src: `${LIBRARY_ROOT}/02-LIVING-AGENTS/odysseus.jpg`,
    sha: '31106fe7bb028e539dee20872ab57b08cf504f8e',
    sizeBytes: 351944,
    status: 'FINAL_MASTER_LOCKED',
  },
  {
    id: 'robert',
    name: 'ROBERT',
    role: 'CTO — Technology, Website & Apps',
    kind: 'living-agent',
    path: '02-LIVING-AGENTS/robert.jpg',
    src: `${LIBRARY_ROOT}/02-LIVING-AGENTS/robert.jpg`,
    sha: 'c4be2e7bd7905a3c7cc784bebc69a027fdbd7a47',
    sizeBytes: 361347,
    status: 'FINAL_MASTER_LOCKED',
  },
  {
    id: 'achilles',
    name: 'ACHILLES',
    role: 'Technical Resilience, Testing & Risk Review',
    kind: 'living-agent',
    path: '02-LIVING-AGENTS/achilles.jpg',
    src: `${LIBRARY_ROOT}/02-LIVING-AGENTS/achilles.jpg`,
    sha: '8c55a8d3e5af534f92048ee0068088a3d3fa7f58',
    sizeBytes: 273885,
    status: 'FINAL_MASTER_LOCKED',
  },
  {
    id: 'plato',
    name: 'PLATO',
    role: 'CRO — Research & Innovation',
    kind: 'living-agent',
    path: '02-LIVING-AGENTS/plato.jpg',
    src: `${LIBRARY_ROOT}/02-LIVING-AGENTS/plato.jpg`,
    sha: 'ef05371621a04f8461410fa3e72ada36400d92cd',
    sizeBytes: 325832,
    status: 'FINAL_MASTER_LOCKED',
  },
  {
    id: 'ibn-sina',
    name: 'IBN SINA',
    role: 'Philosophy, Science & Medicine Research Specialist',
    kind: 'living-agent',
    path: '02-LIVING-AGENTS/ibn-sina.jpg',
    src: `${LIBRARY_ROOT}/02-LIVING-AGENTS/ibn-sina.jpg`,
    sha: '514dfd2d55953ae2355b5f1c39de75b663097e63',
    sizeBytes: 313413,
    status: 'FINAL_MASTER_LOCKED',
  },
  {
    id: 'ibn-rushd',
    name: 'IBN RUSHD',
    role: 'Logic, Argumentation & Philosophy Specialist',
    kind: 'living-agent',
    path: '02-LIVING-AGENTS/ibn-rushd.jpg',
    src: `${LIBRARY_ROOT}/02-LIVING-AGENTS/ibn-rushd.jpg`,
    sha: 'bde4d3450dad62246c8d7e6594b96e50f0f9dbc0',
    sizeBytes: 296077,
    status: 'FINAL_MASTER_LOCKED',
  },
  {
    id: 'lubna-of-cordoba',
    name: 'LUBNA OF CORDOBA',
    role: 'Knowledge Systems, Manuscripts & Library Specialist',
    kind: 'living-agent',
    path: '02-LIVING-AGENTS/lubna-of-cordoba.jpg',
    src: `${LIBRARY_ROOT}/02-LIVING-AGENTS/lubna-of-cordoba.jpg`,
    sha: 'e28075cc5f120bf87d29a3d3191e869e75ca6d7c',
    sizeBytes: 314582,
    status: 'FINAL_MASTER_LOCKED',
  },
  {
    id: 'antonio-cassano',
    name: 'ANTONIO CASSANO',
    role: 'CCO — Creative Production',
    kind: 'living-agent',
    path: '02-LIVING-AGENTS/antonio-cassano.jpg',
    src: `${LIBRARY_ROOT}/02-LIVING-AGENTS/antonio-cassano.jpg`,
    sha: '2f20ae52ac261939c12bec6fe0b67f2341546db7',
    sizeBytes: 318922,
    status: 'FINAL_MASTER_LOCKED',
  },
  {
    id: 'seneca',
    name: 'SENECA',
    role: 'Narrative & Ethics Reviewer',
    kind: 'living-agent',
    path: '02-LIVING-AGENTS/seneca.jpg',
    src: `${LIBRARY_ROOT}/02-LIVING-AGENTS/seneca.jpg`,
    sha: 'edd62979c810e7efd94945716f24cfe47e4daab8',
    sizeBytes: 307213,
    status: 'FINAL_MASTER_LOCKED',
  },
  {
    id: 'socrates',
    name: 'SOCRATES',
    role: 'Chief Education Officer',
    kind: 'living-agent',
    path: '02-LIVING-AGENTS/socrates.jpg',
    src: `${LIBRARY_ROOT}/02-LIVING-AGENTS/socrates.jpg`,
    sha: 'c7a83d3eaad3558401288c296c6e47196bda6cf1',
    sizeBytes: 282559,
    status: 'FINAL_MASTER_LOCKED',
  },
  {
    id: 'al-farabi',
    name: 'AL-FARABI',
    role: 'Knowledge Classification & Curriculum Specialist',
    kind: 'living-agent',
    path: '02-LIVING-AGENTS/al-farabi.jpg',
    src: `${LIBRARY_ROOT}/02-LIVING-AGENTS/al-farabi.jpg`,
    sha: 'd1819a8137b1452576ec34ad9bb1bb76e8930eaf',
    sizeBytes: 320749,
    status: 'FINAL_MASTER_LOCKED',
  },
  {
    id: 'ibn-khaldun',
    name: 'IBN KHALDUN',
    role: 'Social Dynamics, Institutions & Civilization Analyst',
    kind: 'living-agent',
    path: '02-LIVING-AGENTS/ibn-khaldun.jpg',
    src: `${LIBRARY_ROOT}/02-LIVING-AGENTS/ibn-khaldun.jpg`,
    sha: 'edfe481f6043c52b20680b53eefa08ab6dba273a',
    sizeBytes: 322042,
    status: 'FINAL_MASTER_LOCKED',
  },
  {
    id: 'fatimah-al-fihri',
    name: 'FATIMAH AL-FIHRI',
    role: 'Education Institution Development Specialist',
    kind: 'living-agent',
    path: '02-LIVING-AGENTS/fatimah-al-fihri.jpg',
    src: `${LIBRARY_ROOT}/02-LIVING-AGENTS/fatimah-al-fihri.jpg`,
    sha: '1366f697ed16666c84c260d93fe4db7eab889d9b',
    sizeBytes: 318767,
    status: 'FINAL_MASTER_LOCKED',
  },
  {
    id: 'rocky-gerung',
    name: 'ROCKY GERUNG',
    role: 'CLO — Legal & Compliance',
    kind: 'living-agent',
    path: '02-LIVING-AGENTS/rocky-gerung.jpg',
    src: `${LIBRARY_ROOT}/02-LIVING-AGENTS/rocky-gerung.jpg`,
    sha: 'e5afc718fee8dc52670bf79b10af432a9d28d812',
    sizeBytes: 274127,
    status: 'FINAL_MASTER_LOCKED',
  },
  {
    id: 'nagita',
    name: 'NAGITA',
    role: 'CFO — Finance & Commercial Revenue',
    kind: 'living-agent',
    path: '02-LIVING-AGENTS/nagita.jpg',
    src: `${LIBRARY_ROOT}/02-LIVING-AGENTS/nagita.jpg`,
    sha: '443250c149f8117a69268a6801bd90ab624765c1',
    sizeBytes: 285908,
    status: 'FINAL_MASTER_LOCKED',
  },
  {
    id: 'lyceum-group-poster',
    name: 'LYCEUM Group Poster',
    role: 'Founder-approved group poster',
    kind: 'group-poster',
    path: '03-GROUP-POSTER/lyceum-group-poster.jpg',
    src: `${LIBRARY_ROOT}/03-GROUP-POSTER/lyceum-group-poster.jpg`,
    sha: '203d4c1a4b8fdb5ab1116b944dcc5a419d22a501',
    sizeBytes: 495392,
    status: 'FINAL_MASTER_LOCKED',
  },
] as const satisfies readonly CharacterAsset[];

export type CharacterAssetId = (typeof CHARACTER_ASSET_REGISTRY)[number]['id'];

export const CHARACTER_ASSET_COUNTS = {
  founder: 1,
  executive: 1,
  livingAgent: 16,
  groupPoster: 1,
  total: 19,
} as const;

export function getCharacterAssetById(
  id: CharacterAssetId,
): (typeof CHARACTER_ASSET_REGISTRY)[number] | undefined {
  return CHARACTER_ASSET_REGISTRY.find((asset) => asset.id === id);
}

export function getCharacterAssetsByKind(
  kind: CharacterAssetKind,
): readonly CharacterAsset[] {
  return CHARACTER_ASSET_REGISTRY.filter((asset) => asset.kind === kind);
}

export const LIVING_AGENT_ASSETS = getCharacterAssetsByKind('living-agent');
