import { useState, useEffect, useRef } from 'react';
import { MessageCircle, Send, Loader2, Plus, Trash2 } from 'lucide-react';
import { getChatResponse } from '../lib/gemini';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { CoachingSession, UserProfile } from '../lib/types';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export function VirtualCoaching() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<CoachingSession[]>([]);
  const [currentSession, setCurrentSession] = useState<CoachingSession | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user) {
      loadSessions();
      loadProfile();
    }
  }, [user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadProfile = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (data) {
      setProfile(data);
    }
  };

  const loadSessions = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('coaching_sessions')
      .select('*')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false });

    if (data) {
      setSessions(data);
    }
  };

  const createNewSession = async () => {
    if (!user) return;

    const title = `Session ${new Date().toLocaleDateString()}`;
    const { data, error } = await supabase
      .from('coaching_sessions')
      .insert({
        user_id: user.id,
        title,
        messages: [],
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating session:', error);
      return;
    }

    if (data) {
      setSessions([data, ...sessions]);
      setCurrentSession(data);
      setMessages([]);
    }
  };

  const loadSession = (session: CoachingSession) => {
    setCurrentSession(session);
    setMessages(session.messages as Message[] || []);
  };

  const deleteSession = async (id: string) => {
    if (!confirm('Delete this coaching session?')) return;

    const { error } = await supabase
      .from('coaching_sessions')
      .delete()
      .eq('id', id);

    if (!error) {
      setSessions(sessions.filter((s) => s.id !== id));
      if (currentSession?.id === id) {
        setCurrentSession(null);
        setMessages([]);
      }
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading || !currentSession || !user) return;

    const userMessage: Message = { role: 'user', content: input };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    try {
      const conversationHistory = updatedMessages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));

      const response = await getChatResponse(
        input,
        conversationHistory,
        profile
          ? {
              age: profile.age || undefined,
              weight: profile.weight || undefined,
              height: profile.height || undefined,
              activityLevel: profile.activity_level,
              dietaryRestrictions: profile.dietary_restrictions,
              goals: profile.goals,
            }
          : undefined
      );

      const assistantMessage: Message = { role: 'assistant', content: response };
      const finalMessages = [...updatedMessages, assistantMessage];
      setMessages(finalMessages);

      await supabase
        .from('coaching_sessions')
        .update({
          messages: finalMessages,
          updated_at: new Date().toISOString(),
        })
        .eq('id', currentSession.id);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
      };
      setMessages([...updatedMessages, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center">
            <MessageCircle className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Virtual Nutrition Coaching
            </h2>
            <p className="text-gray-600">
              Get personalized guidance from your AI nutrition coach
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-lg p-4 border border-gray-200">
            <button
              onClick={createNewSession}
              className="w-full bg-gradient-to-r from-violet-500 to-purple-600 text-white py-3 rounded-xl font-medium hover:shadow-lg transition-all flex items-center justify-center gap-2 mb-4"
            >
              <Plus className="w-5 h-5" />
              New Session
            </button>

            <h3 className="text-sm font-semibold text-gray-700 mb-3 uppercase">
              Your Sessions
            </h3>
            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    currentSession?.id === session.id
                      ? 'bg-violet-50 border-violet-300'
                      : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div
                      onClick={() => loadSession(session)}
                      className="flex-1 min-w-0"
                    >
                      <h4 className="font-medium text-gray-900 text-sm truncate">
                        {session.title}
                      </h4>
                      <p className="text-xs text-gray-600 mt-1">
                        {new Date(session.updated_at).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      onClick={() => deleteSession(session.id)}
                      className="text-red-500 hover:text-red-700 ml-2"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {sessions.length === 0 && (
                <p className="text-sm text-gray-600 text-center py-4">
                  No sessions yet. Create one to start!
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-3">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 h-[700px] flex flex-col">
            {currentSession ? (
              <>
                <div className="p-4 border-b border-gray-200">
                  <h3 className="font-semibold text-gray-900">
                    {currentSession.title}
                  </h3>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {messages.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-gradient-to-br from-violet-100 to-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <MessageCircle className="w-8 h-8 text-violet-600" />
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        Start a conversation
                      </h3>
                      <p className="text-gray-600 max-w-md mx-auto">
                        Ask me anything about nutrition, meal planning, healthy
                        eating habits, or get personalized advice for your
                        wellness journey.
                      </p>
                    </div>
                  ) : (
                    messages.map((message, index) => (
                      <div
                        key={index}
                        className={`flex ${
                          message.role === 'user'
                            ? 'justify-end'
                            : 'justify-start'
                        }`}
                      >
                        <div
                          className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                            message.role === 'user'
                              ? 'bg-gradient-to-r from-violet-500 to-purple-600 text-white'
                              : 'bg-gray-100 text-gray-900'
                          }`}
                        >
                          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
                            {message.content}
                          </pre>
                        </div>
                      </div>
                    ))
                  )}
                  {loading && (
                    <div className="flex justify-start">
                      <div className="bg-gray-100 rounded-2xl px-4 py-3">
                        <Loader2 className="w-5 h-5 animate-spin text-violet-600" />
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200">
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Ask your nutrition coach..."
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
                      disabled={loading}
                    />
                    <button
                      type="submit"
                      disabled={loading || !input.trim()}
                      className="px-6 py-3 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-xl font-medium hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      {loading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <Send className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center p-6">
                <div className="text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-violet-100 to-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <MessageCircle className="w-10 h-10 text-violet-600" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No session selected
                  </h3>
                  <p className="text-gray-600">
                    Create a new session or select an existing one to start
                    chatting with your virtual nutrition coach
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
