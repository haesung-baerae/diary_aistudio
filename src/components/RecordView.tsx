import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, Sparkles, CheckCircle2 } from 'lucide-react';
import { DiaryEntry } from '../types';
import { motion } from 'motion/react';

interface RecordViewProps {
  selectedDate: string; // YYYY-MM-DD
  existingEntry: DiaryEntry | null;
  onSave: (date: string, data: { thing1: string; thing2: string; thing3: string }) => Promise<void>;
  onClose: () => void;
  saving: boolean;
}

export default function RecordView({
  selectedDate,
  existingEntry,
  onSave,
  onClose,
  saving,
}: RecordViewProps) {
  const [thing1, setThing1] = useState('');
  const [thing2, setThing2] = useState('');
  const [thing3, setThing3] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Parse YYYY-MM-DD to beautiful Korean format
  const formatKoreanDate = (dateStr: string) => {
    try {
      const [year, month, day] = dateStr.split('-');
      return `${year}년 ${parseInt(month, 10)}월 ${parseInt(day, 10)}일`;
    } catch (e) {
      return dateStr;
    }
  };

  useEffect(() => {
    if (existingEntry) {
      setThing1(existingEntry.thing1 || '');
      setThing2(existingEntry.thing2 || '');
      setThing3(existingEntry.thing3 || '');
    } else {
      setThing1('');
      setThing2('');
      setThing3('');
    }
    setErrorMsg(null);
  }, [existingEntry, selectedDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const t1 = thing1.trim();
    const t2 = thing2.trim();
    const t3 = thing3.trim();

    if (!t1 || !t2 || !t3) {
      setErrorMsg('오늘 하루를 찬찬히 돌아보며 잘한 일 3가지를 정성껏 채워보세요. 사소한 일이어도 아주 훌륭합니다!');
      return;
    }

    try {
      await onSave(selectedDate, {
        thing1: t1,
        thing2: t2,
        thing3: t3,
      });
    } catch (err: any) {
      console.error('Error in save handler:', err);
      setErrorMsg(err.message || '저장하는 동안 네트워크 오류가 발생했습니다. 다시 시도해 주세요.');
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-8">
      {/* Back button option */}
      <div className="mb-6">
        <button
          id="back-to-calendar-btn"
          onClick={onClose}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-stone-600 hover:text-stone-900 bg-white hover:bg-stone-50 border border-[#e8dfd3] rounded-xl transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>달력으로 돌아가기</span>
        </button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-md border border-[#eee5d6] overflow-hidden"
      >
        {/* Banner with notice of 3 good things */}
        <div className="bg-amber-50/50 border-b border-[#eee5d6] p-6 text-center">
          <span className="text-3xl text-center block mb-2">🌿</span>
          <h2 className="text-xs font-bold text-amber-800 tracking-wider uppercase mb-1">
            {formatKoreanDate(selectedDate)}
          </h2>
          <h3 className="text-lg sm:text-xl font-bold text-stone-800">
            오늘 잘한 일 3가지를 적어보세요 🌱
          </h3>
          <p className="text-xs text-stone-400 mt-1.5 pl-4 pr-4">
            정답은 없어요. '일찍 잠자리에 누웠다', '따뜻한 라떼를 시켜 마셨다', '친구의 이야기를 들어줬다' 등 거창하지 않은 작은 칭찬이면 충분합니다.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {errorMsg && (
            <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl text-xs leading-relaxed flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* First thing */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-2 text-xs font-bold text-stone-500 pl-1" htmlFor="thing1-box">
              <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center font-sans text-[11px] font-bold">1</span>
              <span>첫 번째로 잘한 일</span>
            </label>
            <textarea
              id="thing1-box"
              required
              rows={3}
              placeholder="예: 영양제를 잊지 않고 챙겨 먹으며 내 몸의 건강을 돌보았어요. 💊"
              value={thing1}
              onChange={(e) => setThing1(e.target.value)}
              className="w-full p-4 bg-stone-50/50 hover:bg-stone-50/80 focus:bg-white text-sm text-gray-800 border border-stone-200 focus:border-amber-400 focus:ring-3 focus:ring-amber-100/50 rounded-xl outline-none transition resize-none placeholder-stone-400 leading-relaxed"
            />
          </div>

          {/* Second thing */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-2 text-xs font-bold text-stone-500 pl-1" htmlFor="thing2-box">
              <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center font-sans text-[11px] font-bold">2</span>
              <span>두 번째로 잘한 일</span>
            </label>
            <textarea
              id="thing2-box"
              required
              rows={3}
              placeholder="예: 약속 시간에 늦지 않게 미리 출발하여 마음을 여유롭게 유지했어요. 🚶"
              value={thing2}
              onChange={(e) => setThing2(e.target.value)}
              className="w-full p-4 bg-stone-50/50 hover:bg-stone-50/80 focus:bg-white text-sm text-gray-800 border border-stone-200 focus:border-amber-400 focus:ring-3 focus:ring-amber-100/50 rounded-xl outline-none transition resize-none placeholder-stone-400 leading-relaxed"
            />
          </div>

          {/* Third thing */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-2 text-xs font-bold text-stone-500 pl-1" htmlFor="thing3-box">
              <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center font-sans text-[11px] font-bold">3</span>
              <span>세 번째로 잘한 일</span>
            </label>
            <textarea
              id="thing3-box"
              required
              rows={3}
              placeholder="예: 부정적인 생각이 스칠 때, 맛있는 저녁밥 시켜 먹으며 금세 기분 전환을 해냈어요. 🍚"
              value={thing3}
              onChange={(e) => setThing3(e.target.value)}
              className="w-full p-4 bg-stone-50/50 hover:bg-stone-50/80 focus:bg-white text-sm text-gray-800 border border-stone-200 focus:border-amber-400 focus:ring-3 focus:ring-amber-100/50 rounded-xl outline-none transition resize-none placeholder-stone-400 leading-relaxed"
            />
          </div>

          {/* Save/Close panel buttons */}
          <div className="pt-4 flex flex-col sm:flex-row justify-end items-center gap-3">
            <button
              id="cancel-record-btn"
              type="button"
              onClick={onClose}
              disabled={saving}
              className="w-full sm:w-auto px-6 py-2.5 text-xs font-semibold text-stone-500 hover:text-stone-700 bg-white hover:bg-stone-50 border border-stone-200 rounded-xl transition disabled:opacity-50 cursor-pointer"
            >
              취소
            </button>

            <button
              id="save-record-btn"
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto px-8 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-medium text-xs rounded-xl shadow-sm hover:shadow active:scale-[0.98] outline-none hover:shadow-amber-100 focus:ring-4 focus:ring-amber-100 transition disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2 cursor-pointer"
            >
              {saving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>일기 차곡차곡 저장 중...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>칭찬 저장하기</span>
                </>
              )}
            </button>
          </div>
        </form>

        <div className="bg-stone-50 px-6 py-4 flex items-center justify-between border-t border-[#eee5d6] text-[10px] text-stone-400 font-medium">
          <span className="flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-500 animate-pulse" />
            <span>칭찬 목록은 언제든 클릭하여 수정하실 수 있습니다</span>
          </span>
          <span>자존감 다이어리</span>
        </div>
      </motion.div>
    </div>
  );
}
