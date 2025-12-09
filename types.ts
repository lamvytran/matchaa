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
  POUR_MILK = 'POUR_MILK', // Optional based on selection
  FINISH = 'FINISH'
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
  imagePath: string; // Using picsum/placeholder for now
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
  whiskScore: number; // 0 to 100
  waterLevel: number; // 0 to 100
  milkLevel: number; // 0 to 100
  reviewText: string | null;
  isReviewLoading: boolean;
}