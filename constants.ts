
import { MatchaOption, CupOption, MilkOption } from './types';

// Helper to create SVG data URI
const createSvgUri = (svgString: string) => 
  `data:image/svg+xml;utf8,${encodeURIComponent(svgString)}`;

export const WHISK_SVG = `
<svg width="100" height="120" viewBox="0 0 100 120" fill="none" xmlns="http://www.w3.org/2000/svg">
  <!-- Handle -->
  <rect x="40" y="0" width="20" height="50" rx="2" fill="#D7CCC8" stroke="#8D6E63" stroke-width="2"/>
  <rect x="42" y="5" width="2" height="40" fill="#8D6E63" fill-opacity="0.3"/>
  
  <!-- String tie -->
  <rect x="38" y="45" width="24" height="8" rx="2" fill="#3E2723"/>
  
  <!-- Outer Tines -->
  <path d="M40 53 Q20 80 10 110" stroke="#D7CCC8" stroke-width="3" stroke-linecap="round"/>
  <path d="M60 53 Q80 80 90 110" stroke="#D7CCC8" stroke-width="3" stroke-linecap="round"/>
  <path d="M45 53 Q35 80 30 115" stroke="#D7CCC8" stroke-width="3" stroke-linecap="round"/>
  <path d="M55 53 Q65 80 70 115" stroke="#D7CCC8" stroke-width="3" stroke-linecap="round"/>
  
  <!-- Inner Tines -->
  <path d="M48 53 Q45 80 45 105" stroke="#EFEBE9" stroke-width="2"/>
  <path d="M52 53 Q55 80 55 105" stroke="#EFEBE9" stroke-width="2"/>
  
  <!-- Shadow/Detail -->
  <path d="M10 110 L90 110" stroke="#8D6E63" stroke-width="1" stroke-dasharray="2 2" opacity="0.5"/>
</svg>
`;

export const BACKGROUND_PATTERNS = {
  sakura: `
    <svg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
      <path d="M20 20 C20 20 25 10 30 15 C35 20 25 25 20 20 Z" fill="#F8BBD0" opacity="0.6"/>
      <path d="M20 20 C20 20 15 10 10 15 C5 20 15 25 20 20 Z" fill="#F8BBD0" opacity="0.6"/>
      <path d="M20 20 C20 20 10 25 15 30 C20 35 25 25 20 20 Z" fill="#F8BBD0" opacity="0.6"/>
    </svg>
  `,
  bamboo: `
    <svg width="60" height="100" viewBox="0 0 60 100" xmlns="http://www.w3.org/2000/svg">
      <rect x="25" y="0" width="10" height="100" fill="#A5D6A7" opacity="0.2"/>
      <path d="M25 30 L35 28 M25 60 L35 58" stroke="#388E3C" stroke-width="2" opacity="0.3"/>
    </svg>
  `
};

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
    id: 'drawn_bowl',
    name: 'Hand-drawn Bowl',
    imagePath: createSvgUri(`
      <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <path d="M20,70 Q20,160 100,160 Q180,160 180,70 L190,50 Q100,60 10,50 Z" fill="#FFFCF5" stroke="#4A3B32" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M20,70 Q100,90 180,70" fill="none" stroke="#4A3B32" stroke-width="6" stroke-linecap="round"/>
        <path d="M40,90 Q60,130 90,140" fill="none" stroke="#4A3B32" stroke-width="4" opacity="0.1" stroke-linecap="round"/>
      </svg>
    `),
    style: 'traditional',
  },
  {
    id: 'bear_mug',
    name: 'Bear Mug',
    imagePath: createSvgUri(`
      <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <path d="M150,80 Q190,80 190,120 Q190,150 150,150" fill="none" stroke="#4A3B32" stroke-width="6" stroke-linecap="round" />
        <path d="M40,60 L45,160 Q45,180 100,180 Q155,180 155,160 L160,60" fill="#FFFCF5" stroke="#4A3B32" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M40,60 Q100,75 160,60" fill="none" stroke="#4A3B32" stroke-width="6" stroke-linecap="round"/>
        <circle cx="45" cy="50" r="15" fill="#FFFCF5" stroke="#4A3B32" stroke-width="6"/>
        <circle cx="155" cy="50" r="15" fill="#FFFCF5" stroke="#4A3B32" stroke-width="6"/>
        <circle cx="85" cy="110" r="4" fill="#4A3B32"/>
        <circle cx="115" cy="110" r="4" fill="#4A3B32"/>
        <path d="M95,120 Q100,125 105,120" fill="none" stroke="#4A3B32" stroke-width="3" stroke-linecap="round"/>
      </svg>
    `),
    style: 'modern',
  },
  {
    id: 'bunny_glass',
    name: 'Tall Glass',
    imagePath: createSvgUri(`
      <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <line x1="120" y1="20" x2="100" y2="160" stroke="#FFB74D" stroke-width="8" stroke-linecap="round" />
        <path d="M60,40 L70,170 Q70,180 100,180 Q130,180 130,170 L140,40" fill="#FFFCF5" stroke="#4A3B32" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill-opacity="0.95"/>
        <ellipse cx="100" cy="40" rx="40" ry="10" fill="#FFFCF5" stroke="#4A3B32" stroke-width="6"/>
        <path d="M80,80 Q85,120 90,140" fill="none" stroke="#4A3B32" stroke-width="3" opacity="0.1" stroke-linecap="round"/>
      </svg>
    `),
    style: 'glass',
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
