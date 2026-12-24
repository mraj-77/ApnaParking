import { Car, Flag, LayoutGrid, SquareParking } from 'lucide-react';

// Display only: an icon for each section id
const icons = { overview: LayoutGrid, providers: Car, parkings: SquareParking, reports: Flag };

export default function AdminNavigation({ navLinks }) {
    return (
        <nav
            aria-label="Admin sections"
            className="sticky top-24 z-30 mt-6 flex gap-1.5 overflow-x-auto rounded-2xl border border-slate-200/90 bg-white/95 p-1.5 shadow-lg shadow-blue-950/[0.06] ring-1 ring-blue-950/[0.03] backdrop-blur-xl"
        >
            {navLinks.map(([id, label]) => {
                const Icon = icons[id] || LayoutGrid;

                return (
                    <a
                        key={id}
                        href={`#${id}`}
                        className="group flex flex-1 shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-bold text-slate-600 transition-all duration-200 hover:-translate-y-0.5 hover:bg-gradient-to-r hover:from-navy hover:via-[#0D1E3A] hover:to-blue-900 hover:text-white hover:shadow-md hover:shadow-blue-950/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 active:scale-95"
                    >
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-blue-100 bg-blue-50/90 text-brand transition-colors group-hover:border-cyan-300/30 group-hover:bg-white/10 group-hover:text-cyan-300">
                            <Icon size={15} aria-hidden="true" />
                        </span>
                        <span>{label}</span>
                    </a>
                );
            })}
        </nav>
    );
}