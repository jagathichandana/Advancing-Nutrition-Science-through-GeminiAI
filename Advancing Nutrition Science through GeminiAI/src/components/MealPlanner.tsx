import { useState, useEffect } from 'react';
import { Calendar, Loader2, Save, Trash2, Plus } from 'lucide-react';
import { generateMealPlan } from '../lib/gemini';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { UserProfile, MealPlan } from '../lib/types';

export function MealPlanner() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [mealPlan, setMealPlan] = useState('');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [savedPlans, setSavedPlans] = useState<MealPlan[]>([]);
  const [showProfileForm, setShowProfileForm] = useState(false);

  useEffect(() => {
    if (user) {
      loadProfile();
      loadSavedPlans();
    }
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (data) {
      setProfile(data);
    } else {
      setShowProfileForm(true);
    }
  };

  const loadSavedPlans = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('meal_plans')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (data) {
      setSavedPlans(data);
    }
  };

  const handleGeneratePlan = async () => {
    if (!profile) {
      setShowProfileForm(true);
      return;
    }

    setLoading(true);
    try {
      const plan = await generateMealPlan({
        age: profile.age || undefined,
        weight: profile.weight || undefined,
        height: profile.height || undefined,
        activityLevel: profile.activity_level,
        dietaryRestrictions: profile.dietary_restrictions,
        allergies: profile.allergies,
        healthConditions: profile.health_conditions,
        goals: profile.goals,
        preferences: profile.preferences,
      });
      setMealPlan(plan);
    } catch (error) {
      console.error('Error generating meal plan:', error);
      setMealPlan('Failed to generate meal plan. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSavePlan = async () => {
    if (!user || !mealPlan) return;

    setSaving(true);
    try {
      const title = prompt('Enter a title for this meal plan:');
      if (!title) return;

      const { error } = await supabase.from('meal_plans').insert({
        user_id: user.id,
        title,
        description: 'AI-generated personalized meal plan',
        duration_days: 7,
        plan_data: { content: mealPlan },
      });

      if (error) throw error;
      alert('Meal plan saved!');
      loadSavedPlans();
    } catch (error) {
      console.error('Error saving meal plan:', error);
      alert('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePlan = async (id: string) => {
    if (!confirm('Delete this meal plan?')) return;

    const { error } = await supabase.from('meal_plans').delete().eq('id', id);

    if (!error) {
      loadSavedPlans();
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center">
            <Calendar className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Tailored Meal Planning
            </h2>
            <p className="text-gray-600">
              Generate personalized meal plans based on your profile
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Your Profile
              </h3>
              <button
                onClick={() => setShowProfileForm(!showProfileForm)}
                className="text-sm text-orange-600 hover:text-orange-700 font-medium"
              >
                {showProfileForm ? 'Cancel' : profile ? 'Edit' : 'Setup Profile'}
              </button>
            </div>

            {showProfileForm ? (
              <ProfileForm
                profile={profile}
                onSave={(updated) => {
                  setProfile(updated);
                  setShowProfileForm(false);
                }}
              />
            ) : profile ? (
              <ProfileSummary profile={profile} />
            ) : (
              <p className="text-gray-600">Please set up your profile to generate personalized meal plans</p>
            )}
          </div>

          <button
            onClick={handleGeneratePlan}
            disabled={loading || !profile}
            className="w-full bg-gradient-to-r from-orange-500 to-red-600 text-white py-4 rounded-xl font-medium hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mb-6"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Generating Your Meal Plan...
              </>
            ) : (
              <>
                <Plus className="w-5 h-5" />
                Generate New Meal Plan
              </>
            )}
          </button>

          {mealPlan && (
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-semibold text-gray-900">
                  Your Personalized Meal Plan
                </h3>
                <button
                  onClick={handleSavePlan}
                  disabled={saving}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors disabled:opacity-50"
                >
                  {saving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  Save Plan
                </button>
              </div>
              <div className="prose prose-sm max-w-none">
                <pre className="whitespace-pre-wrap text-gray-700 font-sans leading-relaxed">
                  {mealPlan}
                </pre>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200 sticky top-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Saved Meal Plans
            </h3>
            {savedPlans.length > 0 ? (
              <div className="space-y-3">
                {savedPlans.map((plan) => (
                  <div
                    key={plan.id}
                    className="p-3 bg-gray-50 rounded-lg border border-gray-200"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-medium text-gray-900">{plan.title}</h4>
                      <button
                        onClick={() => handleDeletePlan(plan.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm text-gray-600">
                      {new Date(plan.created_at).toLocaleDateString()}
                    </p>
                    <button
                      onClick={() => setMealPlan(plan.plan_data.content)}
                      className="mt-2 text-sm text-orange-600 hover:text-orange-700 font-medium"
                    >
                      View Plan
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600 text-sm">No saved plans yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ProfileSummary({ profile }: { profile: UserProfile }) {
  return (
    <div className="space-y-2 text-sm">
      {profile.age && <p><span className="font-medium">Age:</span> {profile.age}</p>}
      {profile.height && <p><span className="font-medium">Height:</span> {profile.height} cm</p>}
      {profile.weight && <p><span className="font-medium">Weight:</span> {profile.weight} kg</p>}
      <p><span className="font-medium">Activity:</span> {profile.activity_level}</p>
      {profile.goals.length > 0 && (
        <p><span className="font-medium">Goals:</span> {profile.goals.join(', ')}</p>
      )}
      {profile.dietary_restrictions.length > 0 && (
        <p><span className="font-medium">Restrictions:</span> {profile.dietary_restrictions.join(', ')}</p>
      )}
    </div>
  );
}

function ProfileForm({
  profile,
  onSave,
}: {
  profile: UserProfile | null;
  onSave: (profile: UserProfile) => void;
}) {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    full_name: profile?.full_name || '',
    age: profile?.age || '',
    height: profile?.height || '',
    weight: profile?.weight || '',
    activity_level: profile?.activity_level || 'moderate',
    dietary_restrictions: profile?.dietary_restrictions.join(', ') || '',
    allergies: profile?.allergies.join(', ') || '',
    health_conditions: profile?.health_conditions.join(', ') || '',
    goals: profile?.goals.join(', ') || '',
    preferences: profile?.preferences.join(', ') || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setSaving(true);
    try {
      const profileData = {
        id: user.id,
        full_name: formData.full_name,
        age: formData.age ? Number(formData.age) : null,
        height: formData.height ? Number(formData.height) : null,
        weight: formData.weight ? Number(formData.weight) : null,
        activity_level: formData.activity_level,
        dietary_restrictions: formData.dietary_restrictions
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        allergies: formData.allergies
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        health_conditions: formData.health_conditions
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        goals: formData.goals
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        preferences: formData.preferences
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('user_profiles')
        .upsert(profileData)
        .select()
        .single();

      if (error) throw error;
      if (data) onSave(data);
    } catch (error) {
      console.error('Error saving profile:', error);
      alert('Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <input
          type="text"
          placeholder="Full Name"
          value={formData.full_name}
          onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
        />
        <input
          type="number"
          placeholder="Age"
          value={formData.age}
          onChange={(e) => setFormData({ ...formData, age: e.target.value })}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
        />
        <input
          type="number"
          placeholder="Height (cm)"
          value={formData.height}
          onChange={(e) => setFormData({ ...formData, height: e.target.value })}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
        />
        <input
          type="number"
          placeholder="Weight (kg)"
          value={formData.weight}
          onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
        />
      </div>
      <select
        value={formData.activity_level}
        onChange={(e) => setFormData({ ...formData, activity_level: e.target.value })}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
      >
        <option value="sedentary">Sedentary</option>
        <option value="light">Light Activity</option>
        <option value="moderate">Moderate Activity</option>
        <option value="active">Active</option>
        <option value="very_active">Very Active</option>
      </select>
      <input
        type="text"
        placeholder="Goals (comma-separated)"
        value={formData.goals}
        onChange={(e) => setFormData({ ...formData, goals: e.target.value })}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
      />
      <input
        type="text"
        placeholder="Dietary Restrictions (comma-separated)"
        value={formData.dietary_restrictions}
        onChange={(e) => setFormData({ ...formData, dietary_restrictions: e.target.value })}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
      />
      <input
        type="text"
        placeholder="Allergies (comma-separated)"
        value={formData.allergies}
        onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
      />
      <input
        type="text"
        placeholder="Health Conditions (comma-separated)"
        value={formData.health_conditions}
        onChange={(e) => setFormData({ ...formData, health_conditions: e.target.value })}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
      />
      <input
        type="text"
        placeholder="Food Preferences (comma-separated)"
        value={formData.preferences}
        onChange={(e) => setFormData({ ...formData, preferences: e.target.value })}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
      />
      <button
        type="submit"
        disabled={saving}
        className="w-full bg-orange-500 text-white py-2 rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50 text-sm font-medium"
      >
        {saving ? 'Saving...' : 'Save Profile'}
      </button>
    </form>
  );
}
