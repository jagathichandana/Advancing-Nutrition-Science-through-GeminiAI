# NutriGen - AI-Powered Nutrition Platform

NutriGen is a comprehensive web-based nutrition application that leverages Google Generative AI to provide personalized nutritional guidance, meal planning, and virtual coaching.

## Features

### 1. Dynamic Nutritional Insights
- Get instant, detailed nutritional information about any food item
- View macronutrients (protein, fat, carbohydrates)
- See micronutrients (vitamins, minerals)
- Track and save your food intake

### 2. Tailored Meal Planning
- Generate personalized 7-day meal plans
- Customize based on your profile (age, weight, height, activity level)
- Account for dietary restrictions, allergies, and health conditions
- Get recipes, grocery lists, and meal prep tips
- Save and manage multiple meal plans

### 3. Virtual Nutrition Coaching
- Chat with an AI nutrition coach
- Get personalized advice based on your profile
- Ask questions about nutrition, diets, and health
- Access conversation history across multiple sessions

## Setup Instructions

### Prerequisites
- Node.js 18 or higher
- A Supabase account
- A Google AI API key (Gemini)

### 1. Clone and Install Dependencies
```bash
npm install
```

### 2. Set Up Supabase
The database schema has already been created with the following tables:
- `user_profiles` - User information and preferences
- `meal_plans` - Saved meal plans
- `coaching_sessions` - Chat history
- `food_logs` - Food tracking history

### 3. Get Your Google AI API Key
1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Copy the API key for use in the next step

### 4. Configure Environment Variables
Create a `.env` file in the root directory with:
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_GEMINI_API_KEY=your_gemini_api_key
```

### 5. Run the Application
```bash
npm run dev
```

## Usage

1. **Sign Up/Sign In**: Create an account or sign in with your credentials
2. **Set Up Your Profile**: Complete your profile with personal information, goals, and dietary preferences
3. **Explore Features**:
   - Use the Nutritional Insights tab to search for food information
   - Generate personalized meal plans in the Meal Planning tab
   - Chat with your virtual coach in the Virtual Coach tab

## Technology Stack

- **Frontend**: React 18 with TypeScript
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **AI**: Google Generative AI (Gemini)
- **Icons**: Lucide React
- **Build Tool**: Vite

## Security

- All tables use Row Level Security (RLS)
- Users can only access their own data
- Authentication is required for all features
- Environment variables keep API keys secure

## License

This project is for educational and demonstration purposes.
