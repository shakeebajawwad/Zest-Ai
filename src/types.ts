export interface Recipe {
  id: string;
  title: string;
  description: string;
  ingredients: Ingredient[];
  instructions: string[];
  cookingTime: string;
  servingSize: string;
  calories: string;
  category: "Breakfast" | "Lunch" | "Dinner" | "Snack" | "Dessert" | "Healthy";
  imageUrl?: string;
}

export interface Ingredient {
  name: string;
  amount: string;
  category: string;
}

export type Category = Recipe["category"];

export const CATEGORIES: Category[] = ["Breakfast", "Lunch", "Dinner", "Snack", "Dessert", "Healthy"];
