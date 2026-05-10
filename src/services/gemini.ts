import { GoogleGenAI, Type } from "@google/genai";

let aiInstance: GoogleGenAI | null = null;

function getAI() {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    aiInstance = new GoogleGenAI({ apiKey });
  }
  return aiInstance;
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  ingredients: { name: string; amount: string; category: string }[];
  instructions: string[];
  cookingTime: string;
  servingSize: string;
  calories: string;
  category: "Breakfast" | "Lunch" | "Dinner" | "Snack" | "Dessert" | "Healthy";
  imageUrl?: string;
}

export const recipeSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    description: { type: Type.STRING },
    ingredients: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          amount: { type: Type.STRING },
          category: { type: Type.STRING },
        },
        required: ["name", "amount", "category"]
      }
    },
    instructions: {
      type: Type.ARRAY,
      items: { type: Type.STRING }
    },
    cookingTime: { type: Type.STRING },
    servingSize: { type: Type.STRING },
    calories: { type: Type.STRING },
    category: { type: Type.STRING },
  },
  required: ["title", "description", "ingredients", "instructions", "cookingTime", "servingSize", "calories", "category"]
};

export async function generateRecipe(ingredients: string[], category?: string): Promise<Recipe> {
  const ai = getAI();
  const prompt = `Generate a creative and delicious recipe using these primary ingredients: ${ingredients.join(", ")}. ${category ? `The category should be ${category}.` : ""}
  Include a short catchy description. Make sure the instructions are easy to follow.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: recipeSchema,
    },
  });

  const recipe = JSON.parse(response.text || "{}");
  recipe.id = Math.random().toString(36).substring(7);
  return recipe as Recipe;
}

export async function generateRecipeImage(title: string, description: string): Promise<string> {
  const ai = getAI();
  const prompt = `A professional, high-quality food photograph of ${title}. ${description}. Aesthetic lighting, top-down view, warm color palette, minimalist plating, photorealistic.`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [{ text: prompt }],
    },
    config: {
      imageConfig: {
        aspectRatio: "4:3",
      },
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  
  return `https://picsum.photos/seed/${encodeURIComponent(title)}/800/600`;
}

export async function surpriseMe(): Promise<Recipe> {
  const randomIngredients = ["avocado", "shrimp", "kale", "sweet potato", "chicken breast", "quinoa", "tahini", "miso", "greek yogurt", "honey"];
  const selected = randomIngredients.sort(() => 0.5 - Math.random()).slice(0, 3);
  return generateRecipe(selected);
}
