import React from 'react';
import { BrainCircuit, Mic2, Palette, Workflow } from 'lucide-react';

interface SpecialistGridProps { children: React.ReactNode; }

export const SpecialistGrid: React.FC<SpecialistGridProps> = ({ children }) => (
  <section className="space-y-4">
    <header className="rounded-2xl border border-amber-200/20 bg-gradient-to-r from-[#0b1728] via-[#142b48] to-[#0b1728] p-4 text-white">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl border border-amber-200/30 bg-amber-200/10 text-amber-100"><BrainCircuit className="h-5 w-5"/></span>
        <div><p className="text-[10px] uppercase tracking-[0.2em] text-sky-200">AINUN CORE INSIDE</p><h2 className="text-base font-bold">AINUN Superbrain</h2></div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[{label:'Research',icon:BrainCircuit},{label:'Voice',icon:Mic2},{label:'Design & Rigging',icon:Palette},{label:'Orchestration',icon:Workflow}].map(({label,icon:Icon})=>(
          <div key={label} className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-2.5 py-2 text-[10px] font-medium text-slate-100"><Icon className="h-3.5 w-3.5 text-sky-200"/>{label}</div>
        ))}
      </div>
    </header>
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">{children}</div>
  </section>
);
