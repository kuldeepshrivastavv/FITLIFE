// Spoonacular Food & Nutrition API Service
// API Key: 9ac7244f1ac44a7a987df775e252cc38

const SPOONACULAR_API_KEY = '9ac7244f1ac44a7a987df775e252cc38';

export interface SpoonacularFoodResult {
  id: string;
  name: string;
  image?: string;
  weightGrams: number;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
  fiber: number;
  sugar: number;
  satFat: number;
  polyFat: number;
  monoFat: number;
  cholesterol: number;
  sodium: number;
  potassium: number;
  source: 'Spoonacular API';
}

const extractNutrient = (nutrients: any[], searchName: string): number => {
  if (!nutrients || !Array.isArray(nutrients)) return 0;
  const match = nutrients.find(n => n.name.toLowerCase().includes(searchName.toLowerCase()));
  return match ? Number(Number(match.amount || 0).toFixed(2)) : 0;
};

export async function searchSpoonacularFoods(query: string): Promise<SpoonacularFoodResult[]> {
  if (!query || query.trim().length < 2) return [];

  try {
    // 1. Complex Recipe Search with full nutrition specs
    const recipeUrl = `https://api.spoonacular.com/recipes/complexSearch?apiKey=${SPOONACULAR_API_KEY}&query=${encodeURIComponent(query)}&addRecipeNutrition=true&number=8`;
    const response = await fetch(recipeUrl);

    if (!response.ok) {
      console.warn('Spoonacular API response not ok:', response.status);
      return [];
    }

    const data = await response.json();
    if (!data || !data.results || !Array.isArray(data.results)) {
      return [];
    }

    const results: SpoonacularFoodResult[] = data.results.map((item: any) => {
      const nutrients = item.nutrition?.nutrients || [];

      const calories = Math.round(extractNutrient(nutrients, 'Calories'));
      const carbs = extractNutrient(nutrients, 'Carbohydrates');
      const protein = extractNutrient(nutrients, 'Protein');
      const fat = extractNutrient(nutrients, 'Fat');
      const fiber = extractNutrient(nutrients, 'Fiber');
      const sugar = extractNutrient(nutrients, 'Sugar');
      const satFat = extractNutrient(nutrients, 'Saturated Fat');
      const monoFat = extractNutrient(nutrients, 'Monounsaturated Fat');
      const polyFat = extractNutrient(nutrients, 'Polyunsaturated Fat');
      const cholesterol = Math.round(extractNutrient(nutrients, 'Cholesterol'));
      const sodium = Math.round(extractNutrient(nutrients, 'Sodium'));
      const potassium = Math.round(extractNutrient(nutrients, 'Potassium'));

      return {
        id: `spoonacular-${item.id}`,
        name: item.title,
        image: item.image,
        weightGrams: 100, // Standard serving weight
        calories: calories || 150,
        carbs,
        protein,
        fat,
        fiber,
        sugar,
        satFat,
        polyFat,
        monoFat,
        cholesterol,
        sodium,
        potassium,
        source: 'Spoonacular API',
      };
    });

    return results;
  } catch (error) {
    console.error('Error fetching from Spoonacular API:', error);
    return [];
  }
}
