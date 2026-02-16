import { useState } from 'react';
import { Search, Loader2, Apple, Save } from 'lucide-react';
import { getNutritionalInfo } from '../lib/gemini';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export function NutritionalInsights() {
  const { user } = useAuth();
  const [foodItem, setFoodItem] = useState('');
  const [loading, setLoading] = useState(false);
  const [nutritionalData, setNutritionalData] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!foodItem.trim()) return;

    setLoading(true);
    try {
      const data = await getNutritionalInfo(foodItem);
      setNutritionalData(data);
    } catch (error) {
      console.error('Error fetching nutritional info:', error);
      setNutritionalData('Failed to fetch nutritional information. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToLog = async () => {
    if (!user || !nutritionalData) return;

    setSaving(true);
    try {
      const { error } = await supabase.from('food_logs').insert({
        user_id: user.id,
        food_name: foodItem,
        nutritional_data: { content: nutritionalData },
        serving_size: 'As analyzed',
      });

      if (error) throw error;
      alert('Saved to your food log!');
    } catch (error) {
      console.error('Error saving to log:', error);
      alert('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center">
            <Apple className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Dynamic Nutritional Insights
            </h2>
            <p className="text-gray-600">
              Get instant nutritional information about any food
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSearch} className="mb-6">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              value={foodItem}
              onChange={(e) => setFoodItem(e.target.value)}
              placeholder="Enter a food item (e.g., 'grilled chicken breast' or '100g almonds')"
              className="w-full pl-12 pr-4 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-xl font-medium hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Analyzing...
              </>
            ) : (
              'Analyze'
            )}
          </button>
        </div>
      </form>

      {nutritionalData && (
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-xl font-semibold text-gray-900">
              Nutritional Information: {foodItem}
            </h3>
            <button
              onClick={handleSaveToLog}
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              Save to Log
            </button>
          </div>
          <div className="prose prose-sm max-w-none">
            <pre className="whitespace-pre-wrap text-gray-700 font-sans leading-relaxed">
              {nutritionalData}
            </pre>
          </div>
        </div>
      )}

      {!nutritionalData && !loading && (
        <div className="text-center py-12">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Apple className="w-10 h-10 text-blue-600" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Search for any food item
          </h3>
          <p className="text-gray-600">
            Enter a food name above to get detailed nutritional insights
          </p>
        </div>
      )}
    </div>
  );
}
