export interface Database {
  public: {
    Tables: {
      user_profiles: {
        Row: {
          id: string;
          full_name: string;
          age: number | null;
          height: number | null;
          weight: number | null;
          activity_level: string;
          dietary_restrictions: string[];
          allergies: string[];
          health_conditions: string[];
          goals: string[];
          preferences: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string;
          age?: number | null;
          height?: number | null;
          weight?: number | null;
          activity_level?: string;
          dietary_restrictions?: string[];
          allergies?: string[];
          health_conditions?: string[];
          goals?: string[];
          preferences?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          age?: number | null;
          height?: number | null;
          weight?: number | null;
          activity_level?: string;
          dietary_restrictions?: string[];
          allergies?: string[];
          health_conditions?: string[];
          goals?: string[];
          preferences?: string[];
          created_at?: string;
          updated_at?: string;
        };
      };
      meal_plans: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string;
          duration_days: number;
          plan_data: any;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description?: string;
          duration_days?: number;
          plan_data: any;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          description?: string;
          duration_days?: number;
          plan_data?: any;
          created_at?: string;
        };
      };
      coaching_sessions: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          messages: any;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          messages?: any;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          messages?: any;
          created_at?: string;
          updated_at?: string;
        };
      };
      food_logs: {
        Row: {
          id: string;
          user_id: string;
          food_name: string;
          nutritional_data: any;
          serving_size: string;
          logged_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          food_name: string;
          nutritional_data: any;
          serving_size?: string;
          logged_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          food_name?: string;
          nutritional_data?: any;
          serving_size?: string;
          logged_at?: string;
        };
      };
    };
  };
}

export type UserProfile = Database['public']['Tables']['user_profiles']['Row'];
export type MealPlan = Database['public']['Tables']['meal_plans']['Row'];
export type CoachingSession = Database['public']['Tables']['coaching_sessions']['Row'];
export type FoodLog = Database['public']['Tables']['food_logs']['Row'];
