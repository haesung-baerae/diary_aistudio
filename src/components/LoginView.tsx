import React, { useState } from 'react';
import { supabase, isSupabaseConfigured } from '../supabaseClient';
import { Sparkles, Mail, Lock, LogIn, UserPlus, AlertCircle, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LoginViewProps {
  onLoginSuccess: (user: any) => void;
}

export default function LoginView({ onLoginSuccess }: LoginViewProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!isSupabaseConfigured) {
      setErrorMsg(
        'Supabase가 프로젝트에 연결되지 않았습니다. AI Studio 우측 상단의 [Secrets] 혹은 설정 아이콘을 눌러 VITE_SUPABASE_URL과 VITE_SUPABASE_ANON_KEY 환경변수를 입력해 주세요.'
      );
      return;
    }

    if (!email || !password) {
      setErrorMsg('이메일과 비밀번호를 모두 입력해 주세요.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('비밀번호는 최소 6자리 이상이어야 합니다.');
      return;
    }

    setLoading(true);

    try {
      if (isSignUp) {
        // Sign Up
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });

        if (error) throw error;

        // Supabase returns a user session if email confirmation is disabled,
        // or a user object but no session if confirmation is required.
        if (data?.session) {
          onLoginSuccess(data.user);
        } else if (data?.user) {
          setSuccessMsg('회원가입이 완료되었습니다! 로그인해 주세요.');
          setIsSignUp(false);
          setPassword('');
        } else {
          setSuccessMsg('회원가입 인증 메일을 확인해 주세요.');
        }
      } else {
        // Sign In
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        if (data?.user) {
          onLoginSuccess(data.user);
        }
      }
    } catch (err: any) {
      console.error('Auth error:', err);
      // Translate common error messages
      let message = err.message || '인증 중 서버 오류가 발생했습니다.';
      if (message.includes('Invalid login credentials')) {
        message = '이메일 또는 비밀번호가 올바르지 않습니다.';
      } else if (message.includes('User already registered')) {
        message = '이미 가입된 이메일 주소입니다.';
      } else if (message.includes('signup is disabled')) {
        message = '회원가입이 비활성화 되어있습니다.';
      } else if (message.includes('Email not confirmed')) {
        message = '이메일 인증이 완료되지 않았습니다.';
      }
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex flex-col justify-center items-center px-4 py-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-[#efe9de] overflow-hidden"
      >
        {/* Banner header resembling positive energy */}
        <div className="bg-amber-100/50 px-6 py-8 text-center border-b border-[#efe9de] relative">
          <div className="absolute top-4 right-4">
            <span className="text-2xl">🌱</span>
          </div>
          <h1 className="text-3xl font-bold font-sans text-amber-900 tracking-tight flex items-center justify-center gap-1.5">
            자존감 다이어리
          </h1>
          <p className="text-xs text-amber-800/80 mt-2 font-medium">칭찬 한 줄이 만드는 당신의 특별한 내일</p>
        </div>

        <div className="p-6 sm:p-8">
          {/* Missing Configuration Banner */}
          {!isSupabaseConfigured && (
            <div className="mb-6 p-4 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-xs leading-relaxed space-y-2">
              <div className="flex items-start gap-1.5 font-bold mb-1 text-amber-950">
                <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                <span>Supabase 연동이 필요합니다</span>
              </div>
              <p>앱이 작동하려면 Supabase 데이터베이스와 API 키 연동이 필요해요. 아래 정보를 확인해 세팅해 주세요:</p>
              <ol className="list-decimal pl-4 space-y-1 text-amber-800 font-medium">
                <li>프로젝트 루트의 <code className="bg-amber-100 rounded px-1 py-0.5 text-amber-900 font-mono">SUPABASE_SCHEMA.sql</code>을 복사하여 Supabase SQL Editor에 실행합니다.</li>
                <li>AI Studio의 우측 상단 톱니바퀴 또는 <strong>[Secrets]</strong> 패널에서 <code className="font-mono">VITE_SUPABASE_URL</code>과 <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> 환경변수를 추가해 주세요.</li>
              </ol>
            </div>
          )}

          {/* Error and Success Alert Messages */}
          <AnimatePresence mode="wait">
            {errorMsg && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg text-xs flex items-start gap-2 overflow-hidden"
              >
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                <span>{errorMsg}</span>
              </motion.div>
            )}

            {successMsg && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs flex items-start gap-2 overflow-hidden"
              >
                <Sparkles className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
                <span>{successMsg}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleAuth} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 pl-1" htmlFor="email-input">
                이메일 주소
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="email-input"
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-gray-50 hover:bg-gray-100/50 focus:bg-white text-sm text-gray-800 border border-gray-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-100 rounded-xl outline-none transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 pl-1" htmlFor="password-input">
                비밀번호
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="password-input"
                  type="password"
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-gray-50 hover:bg-gray-100/50 focus:bg-white text-sm text-gray-800 border border-gray-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-100 rounded-xl outline-none transition"
                />
              </div>
            </div>

            <button
              id="submit-auth-btn"
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 mt-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-medium text-sm rounded-xl shadow-sm hover:shadow active:scale-[0.98] outline-none focus:ring-4 focus:ring-amber-200 transition disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : isSignUp ? (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>새로운 마음으로 시작하기 (회원가입)</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>나를 만나러 가기 (로그인)</span>
                </>
              )}
            </button>
          </form>

          {/* Screen toggle */}
          <div className="mt-6 text-center text-xs text-gray-500">
            {isSignUp ? (
              <p>
                이미 조력자가 있으신가요?{' '}
                <button
                  id="toggle-login-view"
                  type="button"
                  onClick={() => {
                    setIsSignUp(false);
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className="text-amber-700 font-bold hover:underline cursor-pointer ml-1"
                >
                  로그인하기
                </button>
              </p>
            ) : (
              <p>
                처음 방문하셨나요? {' '}
                <button
                  id="toggle-signup-view"
                  type="button"
                  onClick={() => {
                    setIsSignUp(true);
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className="text-amber-700 font-bold hover:underline cursor-pointer ml-1"
                >
                  간편 가입하고 일기 쓰기
                </button>
              </p>
            )}
          </div>
        </div>

        {/* Warm footer guidance */}
        <div className="bg-stone-50 border-t border-[#efe9de] px-6 py-4 flex items-center justify-between text-[11px] text-stone-500 font-medium">
          <span className="flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5 text-stone-400" />
            <span>비밀번호는 암호화 보호됩니다</span>
          </span>
          <span>자존감 향상 프로젝트</span>
        </div>
      </motion.div>
    </div>
  );
}
