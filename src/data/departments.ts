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
    description: 'Livestreaming, visuals, photography, and digital media',
    recruiting: false,
  },
  {
    id: 'sound',
    name: 'Sound',
    description: 'Audio engineering and sound production',
    recruiting: false,
  },
  {
    id: 'greeters',
    name: 'Greeters',
    description: 'Welcoming first-time guests and members with warmth',
    recruiting: true,
  },
  {
    id: 'kings-guard',
    name: "King's Guard (Ushering)",
    description: 'Orderly seating, guest assistance, and service coordination',
    recruiting: true,
  },
  {
    id: 'kitchen',
    name: 'Kitchen',
    description: 'Meal preparation and hospitality catering',
    recruiting: false,
  },
  {
    id: 'protocol',
    name: 'Protocol',
    description: 'Guest coordination, VIP reception, and logistics',
    recruiting: true,
  },
  {
    id: 'el-grace-and-hearts',
    name: 'El Grace and Hearts (Choir)',
    description: 'Vocals, instrumentalists, and worship leading',
    recruiting: false,
  },
  {
    id: 'security',
    name: 'Security',
    description: 'Campus safety, parking coordination, and crowd flow',
    recruiting: true,
  },
  {
    id: 'love-bearers',
    name: 'Love Bearers',
    description: 'Care, outreach, and member support',
    recruiting: false,
  },
  {
    id: 'fire-carriers',
    name: 'Fire Carriers',
    description: 'Prayer, intercession, and spiritual watch',
    recruiting: false,
  },
  {
    id: 'technical-electrical',
    name: 'Technical and Electrical',
    description: 'Electrical systems, lighting, and facility power',
    recruiting: false,
  },
  {
    id: 'marriage-committee',
    name: 'Marriage Committee',
    description: 'Premarital counseling and family support',
    recruiting: false,
  },
  {
    id: 'children',
    name: 'Children',
    description: "Teaching, nurturing, and caring for kids in Children's Church",
    recruiting: false,
  },
  {
    id: 'sanctuary-keepers',
    name: 'Sanctuary Keepers',
    description: 'Facility readiness, cleanliness, and auditorium setup',
    recruiting: false,
  },
  {
    id: 'special-forces',
    name: 'Special Forces',
    description: 'Special church assignments and rapid support',
    recruiting: false,
  },
];

export const RECRUITING_DEPARTMENTS = CHURCH_DEPARTMENTS.filter((dept) => dept.recruiting);
