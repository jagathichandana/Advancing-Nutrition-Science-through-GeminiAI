/*
  # NutriGen Database Schema
  
  ## Overview
  This migration creates the complete database schema for NutriGen, a nutrition and meal planning application.
  
  ## New Tables
  
  ### 1. `user_profiles`
  Stores comprehensive user information for personalized nutrition guidance
  - `id` (uuid, primary key) - Links to auth.users
  - `full_name` (text) - User's full name
  - `age` (integer) - User's age
  - `height` (numeric) - Height in cm
  - `weight` (numeric) - Weight in kg
  - `activity_level` (text) - sedentary, light, moderate, active, very_active
  - `dietary_restrictions` (text[]) - Array of dietary restrictions
  - `allergies` (text[]) - Array of food allergies
  - `health_conditions` (text[]) - Array of health conditions
  - `goals` (text[]) - Array of health/fitness goals
  - `preferences` (text[]) - Array of food preferences
  - `created_at` (timestamptz) - Profile creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### 2. `meal_plans`
  Stores generated meal plans for users
  - `id` (uuid, primary key) - Unique meal plan identifier
  - `user_id` (uuid, foreign key) - Links to user_profiles
  - `title` (text) - Meal plan title
  - `description` (text) - Meal plan description
  - `duration_days` (integer) - Number of days in the plan
  - `plan_data` (jsonb) - Complete meal plan data (meals, recipes, grocery list)
  - `created_at` (timestamptz) - Creation timestamp
  
  ### 3. `coaching_sessions`
  Stores virtual coaching chat history
  - `id` (uuid, primary key) - Unique session identifier
  - `user_id` (uuid, foreign key) - Links to user_profiles
  - `title` (text) - Session title
  - `messages` (jsonb) - Array of chat messages
  - `created_at` (timestamptz) - Session creation timestamp
  - `updated_at` (timestamptz) - Last message timestamp
  
  ### 4. `food_logs`
  Stores user's food tracking history
  - `id` (uuid, primary key) - Unique log identifier
  - `user_id` (uuid, foreign key) - Links to user_profiles
  - `food_name` (text) - Name of the food item
  - `nutritional_data` (jsonb) - Complete nutritional information
  - `serving_size` (text) - Serving size information
  - `logged_at` (timestamptz) - When the food was logged
  
  ## Security
  - Row Level Security (RLS) enabled on all tables
  - Users can only access their own data
  - Policies enforce authentication and ownership checks
*/

-- Create user_profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text DEFAULT '',
  age integer,
  height numeric,
  weight numeric,
  activity_level text DEFAULT 'moderate',
  dietary_restrictions text[] DEFAULT '{}',
  allergies text[] DEFAULT '{}',
  health_conditions text[] DEFAULT '{}',
  goals text[] DEFAULT '{}',
  preferences text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create meal_plans table
CREATE TABLE IF NOT EXISTS meal_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text DEFAULT '',
  duration_days integer DEFAULT 7,
  plan_data jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Create coaching_sessions table
CREATE TABLE IF NOT EXISTS coaching_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  messages jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create food_logs table
CREATE TABLE IF NOT EXISTS food_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  food_name text NOT NULL,
  nutritional_data jsonb NOT NULL DEFAULT '{}',
  serving_size text DEFAULT '',
  logged_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE meal_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE coaching_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE food_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_profiles
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- RLS Policies for meal_plans
CREATE POLICY "Users can view own meal plans"
  ON meal_plans FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own meal plans"
  ON meal_plans FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own meal plans"
  ON meal_plans FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own meal plans"
  ON meal_plans FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- RLS Policies for coaching_sessions
CREATE POLICY "Users can view own coaching sessions"
  ON coaching_sessions FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own coaching sessions"
  ON coaching_sessions FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own coaching sessions"
  ON coaching_sessions FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own coaching sessions"
  ON coaching_sessions FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- RLS Policies for food_logs
CREATE POLICY "Users can view own food logs"
  ON food_logs FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own food logs"
  ON food_logs FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own food logs"
  ON food_logs FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_meal_plans_user_id ON meal_plans(user_id);
CREATE INDEX IF NOT EXISTS idx_coaching_sessions_user_id ON coaching_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_food_logs_user_id ON food_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_food_logs_logged_at ON food_logs(logged_at DESC);