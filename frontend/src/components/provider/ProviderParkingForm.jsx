import {
    Plus,
    Loader2,
    CarFront,
    Bike,
    Check,
    Building2,
    MapPin,
    IndianRupee
} from 'lucide-react';

const fieldClass =
    'input mt-2 rounded-xl border-slate-200/90 bg-white font-normal transition-all focus:border-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400';
const labelClass = 'text-sm font-bold text-slate-700';

// Sirf layout ke liye: har group ka heading aur grid
function Group({ icon: Icon, title, children }) {
    return (
        <fieldset className="min-w-0 border-b border-slate-100 p-5 sm:p-8">
            <legend className="sr-only">{title}</legend>

            <div aria-hidden="true" className="mb-5 flex items-center gap-3">
                <span className="h-5 w-1 rounded-full bg-gradient-to-b from-brand to-cyan-400" />
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-100 bg-blue-50/90 text-brand shadow-2xs">
                    <Icon size={18} />
                </span>
                <h3 className="font-extrabold tracking-tight text-slate-900">{title}</h3>
            </div>

            <div className="grid gap-5 md:grid-cols-2">{children}</div>
        </fieldset>
    );
}

export default function ProviderParkingForm({
    provider,
    form,
    change,
    toggleVehicle,
    busy,
    submit
}) {
    return (
        <section id="add" className="mt-12 scroll-mt-40">
            <div className="relative overflow-hidden rounded-t-3xl border border-b-0 border-blue-400/20 bg-gradient-to-br from-navy via-[#0D1E3A] to-blue-950 p-6 text-white shadow-xl shadow-slate-950/15 sm:p-8">
                <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-cyan-400/20 blur-3xl" />
                <div className="pointer-events-none absolute -left-12 bottom-0 h-44 w-44 rounded-full bg-blue-500/25 blur-3xl" />

                <div className="relative flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-cyan-300/30 bg-white/10 text-cyan-200 ring-1 ring-white/15 backdrop-blur">
                        <Plus size={25} />
                    </div>

                    <div>
                        <span className="inline-flex items-center rounded-full border border-cyan-300/25 bg-white/10 px-2.5 py-0.5 text-[10px] font-extrabold tracking-[0.16em] text-cyan-200 backdrop-blur">
                            PROVIDER PORTAL
                        </span>
                        <h2 className="mt-1.5 text-xl font-extrabold tracking-tight sm:text-2xl">
                            Add New Parking Location
                        </h2>
                        <p className="mt-1 text-sm text-slate-300">
                            Grow your parking business with ApnaParking
                        </p>
                    </div>
                </div>
            </div>

            <form
                onSubmit={submit}
                className="overflow-hidden rounded-b-3xl border border-slate-200/90 bg-white shadow-sm shadow-slate-900/[0.04]"
            >
                <Group icon={Building2} title="Basic details">
                    <label className={labelClass}>
                        Business Name
                        <input
                            readOnly
                            value={provider?.businessName || ''}
                            className={`${fieldClass} cursor-not-allowed border-slate-200 bg-slate-100/90 font-semibold text-slate-500`}
                        />
                    </label>

                    <label className={labelClass}>
                        Parking Location Name
                        <input
                            required
                            name="name"
                            value={form.name}
                            onChange={change}
                            className={fieldClass}
                            placeholder="Enter parking name"
                        />
                    </label>
                </Group>

                <Group icon={MapPin} title="Location">
                    <label className={labelClass}>
                        Area
                        <select
                            name="area"
                            value={form.area}
                            onChange={change}
                            className={fieldClass}
                        >
                            <option>Sitabuldi</option>
                            <option>Dharampeth</option>
                            <option>Sadar</option>
                        </select>
                    </label>

                    <label className={labelClass}>
                        Full Parking Address
                        <input
                            required
                            name="address"
                            value={form.address}
                            onChange={change}
                            className={fieldClass}
                            placeholder="Enter complete address"
                        />
                    </label>

                    <label className={labelClass}>
                        Latitude
                        <input
                            required
                            type="number"
                            step="any"
                            name="latitude"
                            value={form.latitude}
                            onChange={change}
                            className={`${fieldClass} tabular-nums`}
                        />
                    </label>

                    <label className={labelClass}>
                        Longitude
                        <input
                            required
                            type="number"
                            step="any"
                            name="longitude"
                            value={form.longitude}
                            onChange={change}
                            className={`${fieldClass} tabular-nums`}
                        />
                    </label>
                </Group>

                <Group icon={IndianRupee} title="Pricing and capacity">
                    <label className={labelClass}>
                        Hourly Price (₹)
                        <input
                            required
                            type="number"
                            min="1"
                            name="hourlyRate"
                            value={form.hourlyRate}
                            onChange={change}
                            className={`${fieldClass} tabular-nums`}
                        />
                    </label>

                    <label className={labelClass}>
                        Number of Parking Slots
                        <input
                            required
                            type="number"
                            min="1"
                            max="100"
                            name="capacity"
                            value={form.capacity}
                            onChange={change}
                            className={`${fieldClass} tabular-nums`}
                        />
                    </label>

                    <div className="md:col-span-2">
                        <p className={`${labelClass} mb-3`}>
                            Accepted Vehicle Types
                        </p>

                        <div className="grid gap-3 sm:grid-cols-2">
                            {[
                                ['TWO_WHEELER', 'Two Wheeler', Bike],
                                ['FOUR_WHEELER', 'Four Wheeler', CarFront]
                            ].map(([value, label, Icon]) => {
                                const selected = form.vehicleTypes.includes(value);

                                return (
                                    <label
                                        key={value}
                                        className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 p-4 transition-all duration-200 focus-within:ring-2 focus-within:ring-amber-400 ${selected
                                            ? 'border-brand bg-gradient-to-r from-blue-50/95 to-cyan-50/70 text-brand shadow-sm shadow-blue-600/10'
                                            : 'border-slate-200/90 bg-white text-slate-600 hover:border-brand/35 hover:bg-slate-50/80'
                                            }`}
                                    >
                                        <input
                                            type="checkbox"
                                            className="sr-only"
                                            checked={selected}
                                            onChange={() => toggleVehicle(value)}
                                        />

                                        <span
                                            className={`grid h-10 w-10 place-items-center rounded-xl ${selected
                                                ? 'bg-brand text-white shadow-sm shadow-blue-600/25'
                                                : 'bg-slate-100 text-slate-500'
                                                }`}
                                        >
                                            <Icon size={20} />
                                        </span>
                                        <span className="text-sm font-extrabold">{label}</span>

                                        <span
                                            aria-hidden="true"
                                            className={`ml-auto flex h-5 w-5 items-center justify-center rounded-full border-2 transition-colors ${selected
                                                ? 'border-brand bg-brand text-white'
                                                : 'border-slate-300 bg-white'
                                                }`}
                                        >
                                            {selected && <Check size={12} strokeWidth={4} />}
                                        </span>
                                    </label>
                                );
                            })}
                        </div>
                    </div>

                    <label className={`${labelClass} md:col-span-2`}>
                        Description
                        <textarea
                            name="description"
                            rows="4"
                            value={form.description}
                            onChange={change}
                            className={fieldClass}
                            placeholder="Describe your parking facility..."
                        />
                    </label>
                </Group>

                <div className="border-t border-slate-200/80 bg-gradient-to-b from-[#F8FAFC] to-slate-100/70 p-5 sm:px-8">
                    <button
                        disabled={busy}
                        className="btn btn-primary flex w-full items-center justify-center gap-2 rounded-xl py-4 font-extrabold shadow-lg shadow-blue-600/25 transition-all hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {busy
                            ? <Loader2 className="animate-spin" size={19} />
                            : <Plus size={19} />
                        }
                        {busy
                            ? 'Submitting Parking...'
                            : 'Submit Parking for Admin Approval'
                        }
                    </button>
                </div>
            </form>
        </section>
    );
}