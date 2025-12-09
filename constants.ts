import { MatchaOption, CupOption, MilkOption } from './types';

export const MATCHA_OPTIONS: MatchaOption[] = [
  {
    id: 'ceremonial',
    name: 'Ceremonial Grade',
    description: 'Highest quality, vibrant green, delicate taste.',
    color: '#4ADE80', // bright green
  },
  {
    id: 'culinary',
    name: 'Premium Blend',
    description: 'Robust flavor, perfect for lattes.',
    color: '#15803D', // darker green
  },
  {
    id: 'sakura',
    name: 'Sakura Matcha',
    description: 'Infused with cherry blossoms. Floral and sweet.',
    color: '#86EFAC', // soft green
  },
];

export const CUP_OPTIONS: CupOption[] = [
  {
    id: 'chawan',
    name: 'Traditional Chawan',
    imagePath: 'https://picsum.photos/200/200?random=1',
    style: 'traditional',
  },
  {
    id: 'glass',
    name: 'Double Wall Glass',
    imagePath: 'https://picsum.photos/200/200?random=2',
    style: 'glass',
  },
  {
    id: 'mug',
    name: 'Cute Cat Mug',
    imagePath: 'https://picsum.photos/200/200?random=3',
    style: 'modern',
  },
];

export const MILK_OPTIONS: MilkOption[] = [
  {
    id: 'water_only',
    name: 'Just Water (Usucha)',
    type: 'none',
    color: 'transparent',
  },
  {
    id: 'oat',
    name: 'Oat Milk',
    type: 'plant',
    color: '#FDF4DC',
  },
  {
    id: 'whole',
    name: 'Whole Milk',
    type: 'dairy',
    color: '#FFFFFF',
  },
];