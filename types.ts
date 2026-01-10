
export enum GamePhase {
  START = 'START',
  SELECTION = 'SELECTION',
  PREPARATION = 'PREPARATION',
  RESULT = 'RESULT',
}

export enum PreparationStep {
  SCOOP = 'SCOOP',
  POUR_WATER = 'POUR_WATER',
  WHISK = 'WHISK',
  POUR_MILK = 'POUR_MILK',
  ADD_TOPPING = 'ADD_TOPPING',
  FINISH = 'FINISH'
}

export interface ToppingOption {
  id: string;
  name: string;
  color: string;
  icon?: string;
}

export interface MatchaOption {
  id: string;
  name: string;
  description: string;
  color: string;
}

export interface CupOption {
  id: string;
  name: string;
  imagePath: string;
  liquidPath: string; // SVG path specifically for the liquid area
  style: 'traditional' | 'modern' | 'glass';
}

export interface MilkOption {
  id: string;
  name: string;
  type: 'dairy' | 'plant' | 'none';
  color: string;
}

export interface GameState {
  phase: GamePhase;
  prepStep: PreparationStep;
  selectedMatcha: MatchaOption | null;
  selectedCup: CupOption | null;
  selectedMilk: MilkOption | null;
  selectedTopping: ToppingOption | null;
  whiskScore: number;
  waterLevel: number;
  milkLevel: number;
  reviewText: string | null;
  generatedImageUrl: string | null;
  isResultLoading: boolean;
}
