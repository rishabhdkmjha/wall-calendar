"use client";
import { useRef, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import { useCalendar } from "@/hooks/useCalendar";
import CalendarGrid from "./CalendarGrid";
import NotesPanel from "./NotesPanel";
import ThemeBar from "./ThemeBar";
import { MONTHS } from "@/lib/constants";

const HeroCanvas = dynamic(() => import("./HeroCanvas"), { ssr: false });

export default function WallCalendar() {
  const cal = useCalendar();
  const [dirKey, setDirKey] = useState(`${cal.curYear}-${cal.curMonth}`);
  const [prevMonthLabel, setPrevLabel] = useState("");

  function goPrev() {
    setPrevLabel(`${MONTHS[cal.curMonth]} ${cal.curYear}`);
    cal.goPrev();
    setDirKey(`${cal.curYear}-${cal.curMonth}-prev-${Date.now()}`);
  }

  function goNext() {
    setPrevLabel(`${MONTHS[cal.curMonth]} ${cal.curYear}`);
    cal.goNext();
    setDirKey(`${cal.curYear}-${cal.curMonth}-next-${Date.now()}`);
  }

  if (!cal.hydrated) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 rounded-full border-2 border-gray-200 border-t-gray-500 animate-spin" />
      </div>
    );
  }

  return (
    <div
      className="rounded-2xl overflow-hidden shadow-xl border font-body"
      style={{
        "--accent": cal.theme.accent,
        "--accent-dark": cal.theme.accentDark,
        "--accent-light": cal.theme.accentLight,
        borderColor: "#e8e8e8",
        maxWidth: 860,
        margin: "0 auto",
      } as React.CSSProperties}
    >
      {/* Spiral binding */}
      <div className="flex justify-center gap-5 py-2.5 bg-[#f5f5f4] border-b border-[#e8e8e8]">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="w-[16px] h-[16px] rounded-full border-[2.5px] border-gray-300 relative">
            <div className="absolute inset-[3px] rounded-full bg-gray-300" />
          </div>
        ))}
      </div>

      {/* Hero + Month info */}
      <div className="grid grid-cols-1 md:grid-cols-2 min-h-[220px] md:min-h-[260px]">
        {/* Image */}
        <div className="relative overflow-hidden" style={{ minHeight: 200 }}>
          <HeroCanvas theme={cal.theme} month={cal.curMonth} />
        </div>

        {/* Month banner */}
        <div
          className="flex flex-col justify-end p-6 md:p-8 relative overflow-hidden"
          style={{ background: cal.theme.accent }}
        >
          {/* Chevron cutout (desktop only) */}
          <div
            className="hidden md:block absolute left-0 top-0 bottom-0 w-8"
            style={{
              background: "white",
              clipPath: "polygon(0 0, 100% 0, 60% 50%, 100% 100%, 0 100%)",
            }}
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={`${cal.curYear}-${cal.curMonth}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="md:pl-6"
            >
              <p className="text-white/70 text-sm tracking-widest font-body">{cal.curYear}</p>
              <h2
                className="text-white tracking-widest text-3xl md:text-4xl uppercase mt-0.5"
                style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 700 }}
              >
                {MONTHS[cal.curMonth]}
              </h2>
            </motion.div>
          </AnimatePresence>

          <div className="flex gap-2 mt-4 md:pl-6">
            {[{ fn: goPrev, icon: "←" }, { fn: goNext, icon: "→" }].map(({ fn, icon }) => (
              <button
                key={icon}
                type="button"
                onClick={fn}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-white border border-white/30 hover:bg-white/25 transition-colors text-sm"
              >
                {icon}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Calendar body */}
      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#ebebeb]">
        <div className="p-5 md:p-6">
          <CalendarGrid
            year={cal.curYear}
            month={cal.curMonth}
            range={cal.range}
            daysWithNotes={cal.daysWithNotes}
            showHolidays={cal.showHolidays}
            theme={cal.theme}
            onDayClick={cal.handleDayClick}
            directionKey={dirKey}
          />
        </div>
        <div className="p-5 md:p-6">
          <NotesPanel
            activeTab={cal.activeNoteTab}
            setActiveTab={cal.setActiveNoteTab}
            noteInput={cal.noteInput}
            setNoteInput={cal.setNoteInput}
            notes={cal.currentNotes}
            range={cal.range}
            theme={cal.theme}
            onSave={cal.saveNote}
            onDelete={cal.deleteNote}
          />
        </div>
      </div>

      {/* Theme & settings bar */}
      <ThemeBar
        themeIdx={cal.themeIdx}
        showHolidays={cal.showHolidays}
        onThemeChange={cal.changeTheme}
        onToggleHolidays={() => cal.setShowHolidays(!cal.showHolidays)}
      />
    </div>
  );
}
