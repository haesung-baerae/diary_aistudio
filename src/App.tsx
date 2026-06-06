import React, { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from './supabaseClient';
import { DiaryEntry, ViewType } from './types';
import LoginView from './components/LoginView';
import CalendarView from './components/CalendarView';
import RecordView from './components/RecordView';
import { AlertCircle, Heart, Sparkles, Database } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [view, setView] = useState<ViewType>('LOGIN');
  const [selectedDate, setSelectedDate] = useState<string>(''); // YYYY-MM-DD
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [loadingEntries, setLoadingEntries] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [initializing, setInitializing] = useState<boolean>(true);

  // Monitor Auth Status on Startup
  useEffect(() => {
    async function initAuth() {
      if (!isSupabaseConfigured) {
        setInitializing(false);
        return;
      }

      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          setUser(session.user);
          setView('CALENDAR');
          await fetchEntries(session.user.id);
        } else {
          setView('LOGIN');
        }
      } catch (e) {
        console.error('Initializing auth error:', e);
      } finally {
        setInitializing(false);
      }
    }

    initAuth();

    // Listen to Auth State Changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          setUser(session.user);
          setView('CALENDAR');
          await fetchEntries(session.user.id);
        } else {
          setUser(null);
          setEntries([]);
          setView('LOGIN');
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Fetch all diary entries for current user
  const fetchEntries = async (userId: string) => {
    if (!isSupabaseConfigured) return;
    setLoadingEntries(true);
    try {
      const { data, error } = await supabase
        .from('diary_entries')
        .select('*')
        .eq('user_id', userId)
        .order('date', { ascending: false });

      if (error) throw error;
      setEntries(data || []);
    } catch (err) {
      console.error('Error fetching diary entries:', err);
    } finally {
      setLoadingEntries(false);
    }
  };

  const handleLoginSuccess = (loggedInUser: any) => {
    setUser(loggedInUser);
    setView('CALENDAR');
    if (loggedInUser?.id) {
      fetchEntries(loggedInUser.id);
    }
  };

  const handleLogout = async () => {
    if (isSupabaseConfigured) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.error('Logout error:', err);
      }
    }
    setUser(null);
    setEntries([]);
    setView('LOGIN');
  };

  const handleDateSelect = (dateStr: string) => {
    setSelectedDate(dateStr);
    setView('RECORD');
  };

  // Find existing entry for selected date
  const getExistingEntry = () => {
    return entries.find((e) => e.date === selectedDate) || null;
  };

  // Save or update entry
  const handleSaveEntry = async (
    dateStr: string,
    data: { thing1: string; thing2: string; thing3: string }
  ) => {
    if (!user) return;
    setSaving(true);
    try {
      const existing = entries.find((e) => e.date === dateStr);

      if (existing) {
        // Update
        const { error } = await supabase
          .from('diary_entries')
          .update({
            thing1: data.thing1,
            thing2: data.thing2,
            thing3: data.thing3,
          })
          .eq('id', existing.id);

        if (error) throw error;
      } else {
        // Insert
        const { error } = await supabase
          .from('diary_entries')
          .insert({
            user_id: user.id,
            date: dateStr,
            thing1: data.thing1,
            thing2: data.thing2,
            thing3: data.thing3,
          });

        if (error) throw error;
      }

      // Refresh list
      await fetchEntries(user.id);
      
      // Go back to calendar
      setView('CALENDAR');
    } catch (err) {
      console.error('Save error:', err);
      throw err;
    } finally {
      setSaving(false);
    }
  };

  // Render initial loader screen while checking auth
  if (initializing) {
    return (
      <div className="min-h-screen bg-[#faf6f0] flex flex-col justify-center items-center">
        <div className="flex flex-col items-center gap-4">
          <span className="text-4xl animate-bounce">🌱</span>
          <div className="w-6 h-6 border-2 border-amber-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-stone-500 font-medium">자존감 다이어리가 마음을 비추는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf6f0] flex flex-col font-sans text-stone-800">
      {/* Dynamic Global Top Header Indicator */}
      <header className="py-4 px-6 border-b border-[#ece3d3] bg-[#fcf9f4] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">🌿</span>
          <span className="font-bold text-stone-800 tracking-tight text-sm">내 마음의 칭찬 사전</span>
        </div>
        <div className="flex items-center gap-2">
          {isSupabaseConfigured ? (
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full">
              <Database className="w-3 h-3 text-emerald-600" />
              <span>클라우드 저장 연결됨</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-full">
              <AlertCircle className="w-3 h-3 text-amber-600" />
              <span>연동 필요</span>
            </div>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 py-6 px-2 sm:px-4">
        <AnimatePresence mode="wait">
          {view === 'LOGIN' && (
            <motion.div
              key="login"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <LoginView onLoginSuccess={handleLoginSuccess} />
            </motion.div>
          )}

          {view === 'CALENDAR' && (
            <motion.div
              key="calendar"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <CalendarView
                user={user}
                onLogout={handleLogout}
                onDateSelect={handleDateSelect}
                entries={entries}
                loadingEntries={loadingEntries}
                refreshEntries={() => fetchEntries(user.id)}
              />
            </motion.div>
          )}

          {view === 'RECORD' && (
            <motion.div
              key="record"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <RecordView
                selectedDate={selectedDate}
                existingEntry={getExistingEntry()}
                onSave={handleSaveEntry}
                onClose={() => setView('CALENDAR')}
                saving={saving}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Global Warm Footer */}
      <footer className="py-6 px-4 text-center border-t border-[#ece3d3]/80 bg-[#fbf8f3] text-xs text-stone-400 space-y-1">
        <div className="flex items-center justify-center gap-1">
          <Heart className="w-3 h-3 text-rose-400 fill-rose-400" />
          <span>매일 잘한 일 3가지를 찾으며 나를 더 소중히 여겨 봅니다.</span>
        </div>
        <p className="text-[10px] text-stone-400/80">© 2026 자존감 다이어리 App. All rights reserved.</p>
      </footer>
    </div>
  );
}
