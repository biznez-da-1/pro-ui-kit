import Link from "next/link";
import { ArrowUpRight, Check, Code2, Layers3, ShieldCheck, Sparkles } from "lucide-react";

const features = [
  "39 editable React component source files",
  "TypeScript-ready component exports",
  "Tailwind CSS v3 starter configuration",
  "Shared utility and installation guide",
  "Vite and Next.js consumer-build checks",
  "Customize the source to fit your product",
];

const groups = [
  { title: "Foundations", items: "Buttons · Cards · Badges · Inputs · Skeletons" },
  { title: "Forms", items: "Checkboxes · Selects · Sliders · Switches · Textareas" },
  { title: "Navigation", items: "Tabs · Sidebars · Breadcrumbs · Steppers" },
  { title: "Overlays", items: "Dialogs · Popovers · Sheets · Dropdowns · Tooltips" },
  { title: "Data & feedback", items: "Stats · Activity feeds · Progress · Toasts · Timelines" },
];

export default function StorePreviewPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#090b10] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(99,102,241,0.18),_transparent_48%)]" />
      <div className="relative mx-auto max-w-7xl px-5 py-7 sm:px-8">
        <header className="flex items-center justify-between border-b border-white/10 pb-5">
          <Link href="/" className="flex items-center gap-3 font-semibold tracking-tight">
            <span className="grid h-10 w-10 place-items-center rounded-xl border border-indigo-300/30 bg-indigo-400/10 text-indigo-200"><Layers3 size={20}/></span>
            PRO UI KIT
          </Link>
          <span className="rounded-full border border-amber-300/25 bg-amber-300/10 px-3 py-1 text-xs font-medium text-amber-200">PRIVATE PREVIEW · NOT FOR SALE</span>
        </header>

        <section className="grid gap-12 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-28">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-300/20 bg-indigo-300/10 px-3 py-1.5 text-sm text-indigo-200"><Sparkles size={15}/> Editable React source</div>
            <h1 className="max-w-3xl text-5xl font-semibold tracking-[-0.045em] sm:text-7xl">Build better interfaces.<br/><span className="bg-gradient-to-r from-indigo-300 via-violet-200 to-cyan-200 bg-clip-text text-transparent">Move faster.</span></h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">A focused component toolkit for developers who want clean building blocks, flexible source code, and less time recreating common UI patterns.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#included" className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-medium text-slate-950 transition hover:bg-slate-200">Explore the kit <ArrowUpRight size={17}/></a>
              <Link href="/" className="inline-flex items-center rounded-xl border border-white/15 px-5 py-3 font-medium text-white hover:bg-white/5">Open live component demo</Link>
            </div>
            <p className="mt-5 text-xs text-slate-500">Preview only. Purchase and download are not enabled.</p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 shadow-2xl shadow-indigo-950/30 sm:p-7">
            <div className="mb-5 flex items-center justify-between"><span className="text-sm text-slate-400">Component workspace</span><span className="rounded-full bg-emerald-300/10 px-2.5 py-1 text-xs text-emerald-200">Source-first</span></div>
            <div className="space-y-3">
              {groups.map((group, index) => (
                <div key={group.title} className="rounded-2xl border border-white/10 bg-[#10141d] p-4">
                  <div className="flex items-center justify-between"><h3 className="font-medium">{group.title}</h3><span className="font-mono text-xs text-slate-500">0{index + 1}</span></div>
                  <p className="mt-2 text-sm leading-6 text-slate-400">{group.items}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="included" className="grid gap-8 border-t border-white/10 py-16 lg:grid-cols-[1fr_0.7fr]">
          <div><p className="text-sm font-medium uppercase tracking-[0.2em] text-indigo-300">Inside the kit</p><h2 className="mt-3 text-3xl font-semibold tracking-tight">Practical components.<br/>Editable when you need them.</h2><ul className="mt-7 grid gap-3 sm:grid-cols-2">{features.map(item=><li key={item} className="flex gap-2 text-sm text-slate-300"><Check size={17} className="mt-0.5 shrink-0 text-emerald-300"/>{item}</li>)}</ul></div>
          <div className="rounded-3xl border border-white/10 bg-white/[0.035] p-6"><div className="flex items-center gap-2 text-slate-400"><Code2 size={18}/> Planned individual license</div><p className="mt-4 text-4xl font-semibold">$39 <span className="text-base font-normal text-slate-400">USD · one-time intro</span></p><p className="mt-2 text-sm leading-6 text-slate-400">Planned introductory price for the first 100 customers. Standard pricing is planned at $79 USD. Pricing and licensing are not final.</p><div className="mt-6 rounded-xl border border-amber-300/15 bg-amber-300/5 p-3 text-xs leading-5 text-amber-100/80"><ShieldCheck size={15} className="mb-1"/> No checkout or downloads are active. Final licensing and source review remain open.</div><button disabled className="mt-5 w-full cursor-not-allowed rounded-xl bg-white/10 px-4 py-3 text-sm font-semibold text-white/35">Purchases not available</button></div>
        </section>

        <footer className="border-t border-white/10 py-7 text-xs text-slate-500">Internal product preview · Not a sales offer · No payment or download enabled</footer>
      </div>
    </main>
  );
}
