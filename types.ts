
export interface Ingredient {
  name: string;
  amount: string;
}

export interface Recipe {
  title: string;
  description: string;
  ingredients: Ingredient[];
  instructions: string[];
  prepTime: string;
  cookTime: string;
  difficulty: string;
  calories?: number;
}

export type AppView = 'explore' | 'generate' | 'scanner' | 'favorites';

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}
