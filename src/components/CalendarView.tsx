import React, { useEffect, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { supabase } from '../supabaseClient';
import { DiaryEntry } from '../types';
import { LogOut, Calendar as CalendarIcon, Sparkles, AlertCircle, Quote, ChevronRight, BookOpen } from 'lucide-react';
import { motion } from 'motion/react';

interface CalendarViewProps {
  user: any;
  onLogout: () => void;
  onDateSelect: (dateStr: string) => void;
  entries: DiaryEntry[];
  loadingEntries: boolean;
  refreshEntries: () => Promise<void>;
}

const SELF_ESTEEM_QUOTES = [
  "진정한 칭찬은 아주 사소한 행동에서 시작됩니다. 기지개를 수십 초간 시원하게 켠 것도 정말 잘한 일입니다. 🌱",
  "다른 사람과 나를 비교하지 마세요. 오늘의 당신은 어제보다 이미 한 걸음 더 따스해졌습니다. ✨",
  "완벽할 필요는 없어요. 오늘 하루를 포기하지 않고 미소 짓거나 맛있는 밥 한 끼를 든든히 챙겨 드신 것만으로 충분히 훌륭합니다. 🍚",
  "마음 속 상처를 꼭꼭 메우고 오늘 하루도 버텨낸 당신, 기특하고 보듬어주고 싶습니다. 💝",
  "거창한 성과를 적을 필요는 없습니다. '일찍 눈을 떴다', '이불을 개어놓았다'처럼 숨 쉬듯 평범하지만 기쁜 순간들을 칭찬해 보세요. 🎁",
  "스스로에게 인색하지 마세요. 당신은 온 세상의 누구보다 먼저 온전한 격려와 지지를 듬뿍 받을 만한 소중한 사람입니다. ⭐"
];

export default function CalendarView({
  user,
  onLogout,
  onDateSelect,
  entries,
  loadingEntries,
  refreshEntries,
}: CalendarViewProps) {
  const [randomQuote, setRandomQuote] = useState('');

  useEffect(() => {
    // Select a quote based on the current day or random index
    const date = new Date();
    const index = (date.getFullYear() + date.getMonth() + date.getDate()) % SELF_ESTEEM_QUOTES.length;
    setRandomQuote(SELF_ESTEEM_QUOTES[index]);
  }, []);

  // Format diary entries to FullCalendar event format
  const calendarEvents = entries.map((entry) => ({
    id: entry.date,
    title: '✅',
    start: entry.date,
    allDay: true,
  }));

  // Render green dot for entries
  const renderEventContent = (eventInfo: any) => {
    return (
      <div 
        id={`dot-${eventInfo.event.id}`}
        className="flex justify-center items-center w-full py-0.5"
      >
        <div 
          className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse border border-white shadow-sm"
          title="기록 완료! 🌱"
        />
      </div>
    );
  };

  // Click handler on date
  const handleDateClick = (info: any) => {
    onDateSelect(info.dateStr);
  };

  // Convert weekday header to beautiful Korean
  const renderDayHeaderContent = (args: any) => {
    const days = ['일', '월', '화', '수', '목', '금', '토'];
    const isWeekend = args.date.getDay() === 0 || args.date.getDay() === 6;
    return (
      <span className={`text-xs font-bold ${isWeekend ? 'text-amber-700/80' : 'text-stone-500'}`}>
        {days[args.date.getDay()]}
      </span>
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6">
      {/* Dynamic Header */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 bg-white p-5 rounded-2xl border border-[#ece3d3] shadow-sm"
      >
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-full w-max">
            <Sparkles className="w-3.5 h-3.5" />
            <span>오늘도 마음을 보듬는 시간</span>
          </div>
          <h2 className="text-xl font-bold text-stone-800 tracking-tight">
            {user?.email?.split('@')[0]}님의 칭찬 정원 🌱
          </h2>
          <p className="text-xs text-stone-400">
            {user?.email} 계정으로 로그인됨
          </p>
        </div>

        <button
          id="logout-btn"
          onClick={onLogout}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-amber-900 bg-amber-50 hover:bg-amber-100 rounded-xl transition border border-amber-200/50 cursor-pointer active:scale-95"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>로그아웃</span>
        </button>
      </motion.div>

      {/* Grid Layout: Banner & Month Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Sidebar / Motivational Quote Widget */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-1 flex flex-col gap-4"
        >
          {/* Quote Banner */}
          <div className="bg-amber-50/75 border border-amber-200/50 p-5 rounded-2xl shadow-sm relative overflow-hidden flex-1 flex flex-col justify-between">
            <div className="absolute -top-6 -right-6 text-7xl text-amber-200/20 pointer-events-none font-serif">
              “
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800">
                <Quote className="w-3.5 h-3.5" />
                <span>오늘의 응원</span>
              </div>
              <p className="text-amber-900/90 leading-relaxed text-xs sm:text-sm font-medium">
                {randomQuote}
              </p>
            </div>
            <div className="mt-4 pt-4 border-t border-amber-200/40 text-[11px] text-amber-700 font-semibold flex items-center justify-between">
              <span>스스로를 소중하게 여기기</span>
              <span>☘️</span>
            </div>
          </div>

          {/* Quick Stats Banner */}
          <div className="bg-emerald-50/50 border border-emerald-200/30 p-5 rounded-2xl shadow-sm flex flex-col gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
              <BookOpen className="w-3.5 h-3.5" />
              <span>기록 통계</span>
            </div>
            <div>
              <div className="text-2xl font-bold font-sans text-emerald-900">{entries.length}일</div>
              <p className="text-xs text-stone-500 mt-1">지구 상에서 나 자신을 제일 아껴준 누적 주수</p>
            </div>
            {entries.length > 0 && (
              <div className="text-[11px] text-emerald-800 bg-emerald-50/80 p-2 rounded-xl border border-emerald-200/20 leading-tight">
                초록색 동그라미는 나를 듬뿍 안아준 성실함의 흔적입니다 💚
              </div>
            )}
          </div>
        </motion.div>

        {/* Master FullCalendar Wrapper */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-3 bg-white p-5 rounded-2xl border border-[#ece3d3] shadow-sm flex flex-col"
        >
          {/* Calendar Notice & Legend */}
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <div className="flex items-center gap-1.5 text-stone-600 text-xs">
              <CalendarIcon className="w-4 h-4 text-stone-400" />
              <span className="font-semibold text-stone-700">날짜를 클릭해 기록하거나 조율해보세요</span>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-stone-500">
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                <span>잘한 일 작성 완료</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-amber-200 inline-block" />
                <span>오늘</span>
              </div>
            </div>
          </div>

          {/* Table Container Loader */}
          <div className="relative flex-1">
            {loadingEntries && (
              <div className="absolute inset-0 bg-white/70 flex items-center justify-center z-10 rounded-xl">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-8 h-8 border-3 border-amber-500 border-t-transparent rounded-full animate-spin" />
                  <span className="text-xs text-stone-500 font-medium">따뜻한 기억들을 불러오는 중...</span>
                </div>
              </div>
            )}

            <div className="custom-calendar-style">
              <FullCalendar
                plugins={[dayGridPlugin, interactionPlugin]}
                initialView="dayGridMonth"
                headerToolbar={{
                  left: 'prev',
                  center: 'title',
                  right: 'next today'
                }}
                height="auto"
                locale="ko"
                events={calendarEvents}
                eventContent={renderEventContent}
                dateClick={handleDateClick}
                dayHeaderContent={renderDayHeaderContent}
                dayMaxEvents={true}
              />
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
