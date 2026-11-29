export interface ChurchDepartment {
  id: string;
  name: string;
  description: string;
  recruiting: boolean;
}

export const CHURCH_GROUPS = ['Alpha-Z', 'Men of Valor', 'Ladies of Valour', 'None'] as const;

export const CHURCH_TRIBES = [
  'Tribe Levi',
  'Tribe Judah',
  'Tribe Benjamin',
  'Tribe Joseph',
] as const;

export const NO_TRIBE_VALUE = "I don't have a tribe";

export const CHURCH_DEPARTMENTS: ChurchDepartment[] = [
  {
    id: 'ic24-media',
    name: 'IC24 Media',
    description:
      'Using technology and creativity to amplify the message of Christ through audio-visuals, livestreams, photography, and more.',
    recruiting: false,
  },
  {
    id: 'sound',
    name: 'Sound',
    description:
      'Ensuring high-quality audio for worship, preaching, and events—bringing clarity to the message.',
    recruiting: false,
  },
  {
    id: 'greeters',
    name: 'Greeters',
    description:
      'The first face of Grace Consulate, welcoming everyone with smiles, warmth, and genuine love.',
    recruiting: true,
  },
  {
    id: 'kings-guard',
    name: "King's Guard (Ushering)",
    description:
      'Creating a warm, organized, and welcoming environment for every worshipper and guest.',
    recruiting: true,
  },
  {
    id: 'kitchen',
    name: 'Angel\'s Kitchen',
    description:
      'Preparing and serving meals with love during services, events, and outreach programs.',
    recruiting: true,
  },
  {
    id: 'protocol',
    name: 'Protocol',
    description:
      'Managing guest coordination, seating, and all formalities for smooth church functions.',
    recruiting: true,
  },
  {
    id: 'el-grace-and-hearts',
    name: 'El Grace and Hearts (Choir)',
    description:
      "Leading the church into God's presence through passionate praise, worship, and creative arts.",
    recruiting: false,
  },
  {
    id: 'security',
    name: 'Security',
    description:
      'Ensuring safety and order across the church premises during all gatherings.',
    recruiting: true,
  },
  {
    id: 'love-bearers',
    name: 'Love Bearers',
    description:
      'Focused on compassion, care, and member support—ensuring no one is left behind.',
    recruiting: false,
  },
  {
    id: 'fire-carriers',
    name: 'Fire Carriers',
    description:
      'Covering the church, city, and nations in prayer, and ministering healing, deliverance, and breakthrough through intercession.',
    recruiting: false,
  },
  {
    id: 'technical-electrical',
    name: 'Technical and Electrical',
    description:
      "Supporting the church's infrastructure by handling installations, maintenance, and repairs.",
    recruiting: false,
  },
  {
    id: 'marriage-committee',
    name: 'Marriage Committee',
    description:
      'Guiding couples in premarital counseling, wedding planning, and marital mentorship.',
    recruiting: false,
  },
  {
    id: 'children',
    name: 'Children',
    description:
      'Raising young hearts in the knowledge of God through fun, faith-filled, and age-appropriate teaching.',
    recruiting: false,
  },
  {
    id: 'sanctuary-keepers',
    name: 'Sanctuary Keepers',
    description:
      'Maintaining a clean, orderly, and prepared atmosphere for worship and ministry activities.',
    recruiting: false,
  },
  {
    id: 'special-forces',
    name: 'Special Forces',
    description:
      'Meeting practical needs through feeding programs, school sponsorships, medical care, and social welfare outreach.',
    recruiting: false,
  },
];

export const RECRUITING_DEPARTMENTS = CHURCH_DEPARTMENTS.filter((dept) => dept.recruiting);
