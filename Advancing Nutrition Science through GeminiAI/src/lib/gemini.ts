import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

if (!apiKey) {
  throw new Error('Missing VITE_GEMINI_API_KEY environment variable');
}

const genAI = new GoogleGenerativeAI(apiKey);

export const getNutritionalInfo = async (foodItem: string): Promise<string> => {
  const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

  const prompt = `Provide detailed nutritional information for: ${foodItem}

  Please include:
  1. Serving size (typical serving)
  2. Calories
  3. Macronutrients (protein, fat, carbohydrates with breakdown)
  4. Key micronutrients (vitamins and minerals)
  5. Fiber content
  6. Any notable health benefits or concerns

  Format the response in a clear, structured way with specific numbers.`;

  const result = await model.generateContent(prompt);
  const response = await result.response;
  return response.text();
};

export const generateMealPlan = async (profile: {
  age?: number;
  weight?: number;
  height?: number;
  activityLevel: string;
  dietaryRestrictions: string[];
  allergies: string[];
  healthConditions: string[];
  goals: string[];
  preferences: string[];
}): Promise<string> => {
  const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

  const prompt = `Create a personalized 7-day meal plan based on the following profile:

  Age: ${profile.age || 'Not specified'}
  Weight: ${profile.weight || 'Not specified'} kg
  Height: ${profile.height || 'Not specified'} cm
  Activity Level: ${profile.activityLevel}
  Dietary Restrictions: ${profile.dietaryRestrictions.join(', ') || 'None'}
  Allergies: ${profile.allergies.join(', ') || 'None'}
  Health Conditions: ${profile.healthConditions.join(', ') || 'None'}
  Goals: ${profile.goals.join(', ') || 'General health'}
  Preferences: ${profile.preferences.join(', ') || 'No specific preferences'}

  Please provide:
  1. A complete 7-day meal plan with breakfast, lunch, dinner, and 2 snacks per day
  2. Specific recipes with ingredients and preparation instructions
  3. Nutritional breakdown for each meal
  4. A comprehensive grocery list organized by category
  5. Meal prep tips and substitution suggestions

  Format the response in a clear, structured way with sections for each day.`;

  const result = await model.generateContent(prompt);
  const response = await result.response;
  return response.text();
};

export const getChatResponse = async (
  message: string,
  conversationHistory: Array<{ role: string; content: string }>,
  userProfile?: {
    age?: number;
    weight?: number;
    height?: number;
    activityLevel: string;
    dietaryRestrictions: string[];
    goals: string[];
  }
): Promise<string> => {
  const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

  let contextPrompt = `You are a virtual nutrition coach and expert. You provide personalized nutritional guidance, answer questions about food and health, and offer support for users on their wellness journey.`;

  if (userProfile) {
    contextPrompt += `\n\nUser Profile:
    Age: ${userProfile.age || 'Not specified'}
    Weight: ${userProfile.weight || 'Not specified'} kg
    Height: ${userProfile.height || 'Not specified'} cm
    Activity Level: ${userProfile.activityLevel}
    Dietary Restrictions: ${userProfile.dietaryRestrictions.join(', ') || 'None'}
    Goals: ${userProfile.goals.join(', ') || 'General health'}`;
  }

  const conversationContext = conversationHistory
    .map(msg => `${msg.role === 'user' ? 'User' : 'Coach'}: ${msg.content}`)
    .join('\n');

  const fullPrompt = `${contextPrompt}\n\nConversation History:\n${conversationContext}\n\nUser: ${message}\n\nCoach:`;

  const result = await model.generateContent(fullPrompt);
  const response = await result.response;
  return response.text();
};
