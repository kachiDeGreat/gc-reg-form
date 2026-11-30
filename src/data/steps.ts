export interface StepDefinition {
  id: string;
  title: string;
}

export const FORM_STEPS: StepDefinition[] = [
  {
    id: 'personal',
    title: 'Personal Info',
  },
  {
    id: 'location',
    title: 'Address & Origin',
  },
  {
    id: 'photo',
    title: 'Photo',
  },
  {
    id: 'church',
    title: 'Church & Tribe',
  },
  {
    id: 'children',
    title: 'Children',
  },
  {
    id: 'youtube',
    title: 'YouTube',
  },
  {
    id: 'review',
    title: 'Complete',
  },
];
