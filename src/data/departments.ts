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
    id: 'choir',
    name: 'Choir & Music Ministry',
    description: 'Vocals, instrumentalists, and worship leading',
    recruiting: true,
  },
  {
    id: 'ic24-media',
    name: 'IC24 Media & Technical',
    description: 'Livestreaming, sound engineering, visuals, and photography',
    recruiting: true,
  },
  {
    id: 'ushering',
    name: 'Ushering & Protocol',
    description: 'Orderly seating, guest assistance, and service coordination',
    recruiting: true,
  },
  {
    id: 'hospitality',
    name: 'Hospitality & Greeters',
    description: 'Welcoming first timers and members with warmth',
    recruiting: true,
  },
  {
    id: 'children',
    name: "Children's Church",
    description: 'Teaching, nurturing, and caring for kids during services',
    recruiting: true,
  },
  {
    id: 'youth',
    name: 'Youth & Teens Ministry',
    description: 'Mentoring teenagers and young adults',
    recruiting: true,
  },
  {
    id: 'prayer',
    name: 'Prayer & Intercession',
    description: 'Corporate prayer, altar ministry, and intercessory watch',
    recruiting: true,
  },
  {
    id: 'evangelism',
    name: 'Evangelism & Follow-Up',
    description: 'Outreach, soul winning, and new convert care',
    recruiting: true,
  },
  {
    id: 'sanctuary',
    name: 'Sanctuary Keepers',
    description: 'Facility readiness, cleanliness, and auditorium setup',
    recruiting: true,
  },
  {
    id: 'welfare',
    name: 'Welfare & Care',
    description: 'Supporting members and community outreach needs',
    recruiting: true,
  },
  {
    id: 'security',
    name: 'Security & Traffic',
    description: 'Campus safety, parking coordination, and crowd flow',
    recruiting: false,
  },
  {
    id: 'admin',
    name: 'Administration',
    description: 'Church office operations, records, and scheduling',
    recruiting: false,
  },
];

export const RECRUITING_DEPARTMENTS = CHURCH_DEPARTMENTS.filter((dept) => dept.recruiting);
