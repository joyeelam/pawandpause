 "use client";

import { useState } from "react";
import {
  Activity, CalendarDays, Check, ChevronRight, ClipboardList, Heart,
  Home, Leaf, PawPrint, Plus, ShieldCheck, Sparkles, Stethoscope,
  BookOpen, X
} from "lucide-react";

const tabs = [
  { name: "Home", icon: Home }, { name: "Plan", icon: CalendarDays },
  { name: "Tasks", icon: ClipboardList }, { name: "Journal", icon: BookOpen },
  { name: "Care", icon: Heart },
];
const tasks = [
  { title: "Reward a calm, independent settle", detail: "Let him choose his resting spot", tag: "Settling" },
  { title: "Practise a tiny movement cue", detail: "Only while he remains relaxed", tag: "Confidence" },
  { title: "Record today's baseline", detail: "Note triggers, duration and recovery", tag: "Journal" },
];

export default function HomePage() {
  const [active, setActive] = useState("Home");
  const [done, setDone] = useState<number[]>([]);
  const [owner, setOwner] = useState("Joyee");
  const [showNote, setShowNote] = useState(false);

  return <main className="min-h-screen pb-28">
    <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#35433b] text-[#f7f5ef]"><PawPrint size={20}/></div>
        <div><p className="text-[15px] font-semibold tracking-tight text-[#35433b]">paw & pause</p><p className="text-[10px] tracking-[.18em] text-[#8b887d] uppercase">small steps, a happier life</p></div>
      </div>
      <div className="flex items-center gap-2 rounded-full border border-[#d9d5c9] bg-[#f7f5ef] p-1">
        {["Joyee","Husband"].map(person => <button key={person} onClick={() => setOwner(person)} className={`rounded-full px-3 py-1.5 text-xs transition ${owner===person?"bg-[#35433b] text-white":"text-[#77796f]"}`}>{person}</button>)}
      </div>
    </header>

    <section className="mx-auto max-w-6xl px-5 pt-5 sm:px-8">
      <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <div className="overflow-hidden rounded-[28px] bg-[#35433b] p-7 text-[#f7f5ef] sm:p-9">
          <div className="flex items-center gap-2 text-xs tracking-wide text-[#cbd2c7]"><Leaf size={14}/> YOUR REHABILITATION JOURNEY</div>
          <h1 className="mt-5 max-w-lg text-3xl font-medium leading-tight tracking-tight sm:text-4xl">A little more calm.<br/>A little more confidence.</h1>
          <p className="mt-4 max-w-md text-sm leading-6 text-[#d3d8d0]">There is no rush. We are building the foundations for a happier, more independent everyday life.</p>
          <div className="mt-8 flex items-end justify-between border-t border-white/15 pt-5">
            <div><p className="text-xs text-[#cbd2c7]">CURRENT FOCUS</p><p className="mt-1 text-lg">Settling & feeling safe</p></div>
            <div className="rounded-full bg-white/10 px-3 py-2 text-xs text-[#e3e7df]">Phase 01 · Foundation</div>
          </div>
        </div>
        <div className="rounded-[28px] border border-[#dedace] bg-[#f7f5ef] p-7 sm:p-8">
          <div className="flex items-center justify-between"><p className="text-xs font-medium tracking-[.14em] text-[#858276] uppercase">Today’s rhythm</p><span className="rounded-full bg-[#e8ece4] px-2.5 py-1 text-[10px] text-[#536454]">Gentle pace</span></div>
          <p className="mt-5 text-2xl font-medium tracking-tight">One day at a time.</p>
          <p className="mt-2 text-sm leading-6 text-[#77796f]">Small, comfortable repetitions matter more than ticking every box.</p>
          <div className="mt-7 h-2 overflow-hidden rounded-full bg-[#e7e3d9]"><div className="h-full rounded-full bg-[#8c9989]" style={{width:`${done.length/tasks.length*100}%`}}/></div>
          <div className="mt-2 flex justify-between text-xs text-[#858276]"><span>{done.length} of {tasks.length} gentle steps</span><span>{Math.round(done.length/tasks.length*100)}%</span></div>
        </div>
      </div>

      <div className="mt-9 flex items-end justify-between">
        <div><p className="text-xs tracking-[.16em] text-[#898579] uppercase">A steady start</p><h2 className="mt-1 text-2xl font-medium tracking-tight text-[#35433b]">Today’s small steps</h2></div>
        <button onClick={() => setShowNote(true)} className="flex items-center gap-1.5 rounded-full border border-[#d4d0c4] bg-[#f7f5ef] px-3.5 py-2 text-xs text-[#536454] hover:bg-white"><Plus size={14}/> Add a note</button>
      </div>
      <div className="mt-4 grid gap-3">
        {tasks.map((task,i)=><button key={task.title} onClick={()=>setDone(old=>old.includes(i)?old.filter(x=>x!==i):[...old,i])} className="flex w-full items-center gap-4 rounded-2xl border border-[#dedace] bg-[#f7f5ef] p-4 text-left transition hover:border-[#b8c0b2]">
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${done.includes(i)?"bg-[#35433b] text-white":"bg-[#e9e7de] text-[#8c9989]"}`}>{done.includes(i)?<Check size={17}/>:<Sparkles size={16}/>}</span>
          <span className="min-w-0 flex-1"><span className={`block text-sm font-medium ${done.includes(i)?"text-[#858276] line-through":"text-[#35433b]"}`}>{task.title}</span><span className="mt-1 block text-xs text-[#858276]">{task.detail}</span></span>
          <span className="hidden rounded-full bg-[#eeece4] px-3 py-1 text-[10px] text-[#77796f] sm:block">{task.tag}</span><ChevronRight size={16} className="text-[#aaa596}"/>
        </button>)}
      </div>
      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#dedace] bg-[#f7f5ef] p-5"><Activity size={18} className="text-[#8c9989]"/><p className="mt-3 text-sm font-medium text-[#35433b]">Notice, don’t judge</p><p className="mt-1 text-xs leading-5 text-[#858276]">A log is information, not a score.</p></div>
        <div className="rounded-2xl border border-[#dedace] bg-[#f7f5ef] p-5"><ShieldCheck size={18} className="text-[#8c9989]"/><p className="mt-3 text-sm font-medium text-[#35433b]">Stay below threshold</p><p className="mt-1 text-xs leading-5 text-[#858276]">If distress appears, make the next step easier.</p></div>
        <div className="rounded-2xl border border-[#dedace] bg-[#f7f5ef] p-5"><Stethoscope size={18} className="text-[#8c9989]"/><p className="mt-3 text-sm font-medium text-[#35433b]">Care comes first</p><p className="mt-1 text-xs leading-5 text-[#858276]">Training complements veterinary support.</p></div>
      </div>
    </section>

    {showNote&&<div className="fixed inset-0 z-20 flex items-center justify-center bg-[#202820]/40 p-5" onClick={()=>setShowNote(false)}><div className="w-full max-w-md rounded-3xl bg-[#f7f5ef] p-6" onClick={e=>e.stopPropagation()}><div className="flex justify-between"><h3 className="text-lg font-medium text-[#35433b]">A note for today</h3><button onClick={()=>setShowNote(false)}><X size={18}/></button></div><p className="mt-2 text-sm text-[#77796f]">The shared journal will be connected in the next build step.</p><textarea className="mt-4 min-h-28 w-full rounded-xl border border-[#dedace] bg-white p-3 text-sm outline-none focus:border-[#8c9989]" placeholder="What did you notice today?"/><button onClick={()=>setShowNote(false)} className="mt-3 w-full rounded-xl bg-[#35433b] py-3 text-sm text-white">Close</button></div></div>}

    <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-[#d9d5c9] bg-[#f7f5ef]/95 px-2 pb-[max(env(safe-area-inset-bottom),10px)] pt-2 backdrop-blur">
      <div className="mx-auto flex max-w-lg justify-around">
        {tabs.map(({name,icon:Icon})=><button key={name} onClick={()=>setActive(name)} className={`flex min-w-14 flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[10px] ${active===name?"text-[#35433b]":"text-[#a19b8d]"}`}><Icon size={19} strokeWidth={active===name?2.2:1.6}/><span className={active===name?"font-semibold":""}>{name}</span></button>)}
      </div>
    </nav>
  </main>;
}
