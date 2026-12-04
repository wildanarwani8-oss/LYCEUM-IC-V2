import React from 'react';
import { MessagesSquare, Sparkles } from 'lucide-react';

export const DialogueDock: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <section className="overflow-hidden rounded-2xl border border-sky-300/30 bg-gradient-to-b from-[#10233b] to-[#091526] shadow-lg">
    <header className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-200/15 px-4 py-3 sm:px-5">
      <div className="flex items-center gap-2 text-sky-100">
        <MessagesSquare className="h-4 w-4" />
        <h3 className="text-xs font-bold uppercase tracking-[0.18em]">Dialogue Dock</h3>
      </div>
      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200/20 bg-amber-200/5 px-2.5 py-1 text-[9px] font-semibold text-amber-100">
        <Sparkles className="h-3 w-3"/> Script · Character · Audio
      </span>
    </header>
    <div className="space-y-4 bg-slate-50/95 p-3 dark:bg-[#0b1728] sm:p-4">{children}</div>
  </section>
);
