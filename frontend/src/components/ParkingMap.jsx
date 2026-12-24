import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock3, CarFront, MapPin } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

// Same colour rules as before: DEMO grey, full red, limited yellow, else green
const colorFor = (p) =>
    p.status === 'DEMO'
        ? '#9ca3af'
        : p.availableSlots === 0
            ? '#ef4444'
            : p.availableSlots <= 3
                ? '#eab308'
                : '#16a34a';

// Marker: map pin showing the free slot count
const iconFor = (p) => {
    const color = colorFor(p);
    // Dark number on yellow and grey so it stays readable
    const text = color === '#eab308' || color === '#9ca3af' ? '#0f172a' : '#fff';

    return L.divIcon({
        className: '',
        html: `<div class="marker-pin" style="width:38px;height:38px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${color};border:3px solid #fff;box-shadow:0 0 0 2px rgba(15,23,42,.12),0 8px 18px rgba(15,23,42,.35);display:grid;place-items:center;box-sizing:border-box;"><span style="transform:rotate(45deg);color:${text};font-weight:900;font-size:13px;line-height:1;letter-spacing:-0.02em;">${Number(p.availableSlots) || 0}</span></div>`,
        iconSize: [38, 38],
        iconAnchor: [19, 45],
        popupAnchor: [0, -42]
    });
};

const legend = [
    { label: 'Available', color: '#16a34a' },
    { label: 'Limited', color: '#eab308' },
    { label: 'Full', color: '#ef4444' },
    { label: 'Demo', color: '#9ca3af' }
];

export default function ParkingMap({ parkings }) {
    return (
        <MapContainer
            center={[21.1458, 79.075]}
            zoom={13}
            scrollWheelZoom={false}
            className="rounded-3xl border border-slate-200/90 shadow-xl shadow-blue-950/[0.08] ring-1 ring-blue-950/[0.04]"
        >
            <TileLayer
                attribution='&copy; OpenStreetMap contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* Floating top-left counter pill (display only) */}
            <div className="pointer-events-none absolute left-3 top-3 z-[1000] inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-navy/95 px-3.5 py-1.5 text-xs font-bold text-white shadow-lg shadow-slate-950/20 backdrop-blur">
                <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
                <span>{parkings.length} map pins</span>
            </div>

            {parkings.map((p) => (
                <Marker
                    key={p.parkingCode}
                    position={[p.latitude, p.longitude]}
                    icon={iconFor(p)}
                    title={p.name}
                >
                    <Popup minWidth={232}>
                        <div className="min-w-[220px]">
                            {/* Title */}
                            <div className="flex items-start gap-2.5">
                                <span
                                    aria-hidden="true"
                                    className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand to-cyan-500 text-lg font-black text-white shadow-sm shadow-blue-600/25"
                                >
                                    P
                                </span>
                                <div className="min-w-0">
                                    <h3 className="m-0 text-[15px] font-extrabold leading-snug text-slate-900">
                                        {p.name}
                                    </h3>
                                    <p className="!m-0 !mt-0.5 flex items-center gap-1 text-xs font-medium text-slate-500">
                                        <MapPin size={12} className="shrink-0 text-brand" />
                                        {p.area}
                                    </p>
                                </div>
                            </div>

                            {/* Stats */}
                            <div className="mt-3 grid grid-cols-2 gap-2">
                                <div className="rounded-xl border border-slate-200/80 bg-slate-50/90 px-3 py-2">
                                    <p className="!m-0 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                        <Clock3 size={11} className="text-cyan-600" />
                                        Per hour
                                    </p>
                                    <p className="!m-0 !mt-0.5 text-lg font-black text-slate-900">
                                        ₹{p.hourlyRate}
                                    </p>
                                </div>

                                <div className="rounded-xl border border-slate-200/80 bg-slate-50/90 px-3 py-2">
                                    <p className="!m-0 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                        <CarFront size={11} className="text-brand" />
                                        Spaces
                                    </p>
                                    <p className="!m-0 !mt-0.5 flex items-center gap-1.5 text-lg font-black text-slate-900">
                                        <span
                                            className="h-2.5 w-2.5 rounded-full ring-2 ring-white"
                                            style={{ background: colorFor(p) }}
                                        />
                                        {p.availableSlots}
                                        <span className="text-[10px] font-semibold text-slate-400">
                                            shown
                                        </span>
                                    </p>
                                </div>
                            </div>

                            <p className="!mb-0 !mt-2 text-[10px] font-medium text-slate-400">
                                DEMO coordinates/data
                            </p>

                            {/* Action */}
                            <Link
                                to={`/parking/${p.parkingCode}`}
                                className="mt-2.5 flex items-center justify-center gap-1 rounded-xl bg-navy px-4 py-2.5 text-sm font-bold !text-white no-underline shadow-sm transition-all hover:bg-gradient-to-r hover:from-brand hover:to-cyan-500"
                            >
                                View details
                                <ArrowUpRight size={15} />
                            </Link>
                        </div>
                    </Popup>
                </Marker>
            ))}

            {/* Legend overlay */}
            <div className="pointer-events-none absolute bottom-7 left-3 z-[1000] flex max-w-[85%] flex-wrap items-center gap-x-3.5 gap-y-1 rounded-2xl border border-slate-200/90 bg-white/95 px-3.5 py-2 text-xs font-bold text-slate-700 shadow-lg shadow-slate-950/10 backdrop-blur">
                {legend.map((item) => (
                    <span key={item.label} className="inline-flex items-center gap-1.5">
                        <span
                            className="h-3 w-3 rounded-full ring-2 ring-white shadow-2xs"
                            style={{ background: item.color }}
                        />
                        {item.label}
                    </span>
                ))}
            </div>
        </MapContainer>
    );
}