import { useState } from 'react';
import {
    MapPin,
    ParkingCircle,
    IndianRupee,
    CarFront,
    CalendarDays,
    ChevronRight,
    Trash2,
    Clock,
    Pencil,
    Save,
    Loader2,
    X,
    LayoutGrid
} from 'lucide-react';

import ParkingPhotos from '../ParkingPhotos';
import api from '../../services/api';
import toast from 'react-hot-toast';

import {
    StatusBadge,
    SectionHeader
} from './ProviderUI';

const editFieldClass =
    'mt-1 w-full rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none transition focus:border-brand focus-visible:ring-2 focus-visible:ring-amber-400';

export default function ProviderParkingListings({
    mine,
    expandedParking,
    setExpandedParking,
    loadProviderData
}) {

    const [editingParking, setEditingParking] = useState(null);
    const [editForm, setEditForm] = useState({});
    const [savingEdit, setSavingEdit] = useState(false);

    const activeParking = mine.find(p => p.id === expandedParking) || null;
    const isSingleCard = mine.length === 1 && !activeParking;

    function startEditing(parking) {
        setEditingParking(parking.id);
        setEditForm({
            name: parking.name || '',
            address: parking.address || '',
            area: parking.area || '',
            hourlyRate: parking.hourlyRate || '',
            description: parking.description || '',
            vehicleTypes: parking.vehicleTypes || []
        });
    }

    async function saveParkingDetails(e) {
        e.preventDefault();

        if (!editingParking) return;

        try {
            setSavingEdit(true);

            await api.patch(`/provider/parkings/${editingParking}`, {
                ...editForm,
                hourlyRate: Number(editForm.hourlyRate)
            });

            toast.success('Parking details updated successfully!');
            setEditingParking(null);
            await loadProviderData(true);
        } catch (error) {
            toast.error(
                error.response?.data?.message || 'Failed to update parking details.'
            );
        } finally {
            setSavingEdit(false);
        }
    }

    return (
        <section id="locations" className="mt-12 scroll-mt-36">
            <SectionHeader
                icon={MapPin}
                tone="border border-blue-200/80 bg-blue-50 text-brand"
                title="Your Parking Locations"
                subtitle="View your listings and manage parking slots"
            />

            {mine.length === 0 ? (
                <div className="rounded-3xl border-2 border-dashed border-slate-200 bg-white p-12 text-center shadow-2xs">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-100 bg-blue-50 text-brand">
                        <ParkingCircle size={32} />
                    </div>
                    <h3 className="mt-4 font-extrabold text-slate-900">No parking locations yet</h3>
                    <p className="mt-1 text-sm text-slate-500">
                        Add your first parking location below.
                    </p>
                </div>
            ) : (
                <div
                    className={`grid items-start gap-6 ${activeParking
                        ? 'lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]'
                        : isSingleCard
                            ? 'grid-cols-1'
                            : 'lg:grid-cols-2'
                        }`}
                >
                    <div
                        className={`grid min-w-0 items-start gap-6 ${activeParking || isSingleCard ? 'grid-cols-1' : 'md:grid-cols-2'
                            }`}
                    >
                        {mine.map(parking => {
                            const expanded = expandedParking === parking.id;
                            const isEditing = editingParking === parking.id;

                            const totalSlotCount = parking.slots?.length || 0;

                            const freeSlotCount =
                                parking.slots?.filter(s => s.status === 'AVAILABLE').length || 0;

                            const freePercent = totalSlotCount
                                ? Math.round((freeSlotCount / totalSlotCount) * 100)
                                : 0;

                            return (
                                <article
                                    key={parking.id}
                                    className={`group relative min-w-0 overflow-hidden rounded-3xl border bg-white shadow-sm shadow-slate-900/[0.04] transition-all duration-300 hover:shadow-xl hover:shadow-blue-950/[0.07] ${expanded
                                        ? 'border-brand ring-2 ring-brand/20'
                                        : 'border-slate-200/90 hover:border-brand/45'
                                        }`}
                                >
                                    {/* Subtle top accent strip */}
                                    <div
                                        aria-hidden="true"
                                        className="h-1 w-full bg-gradient-to-r from-brand via-blue-600 to-cyan-400 opacity-80 transition-opacity duration-300 group-hover:opacity-100"
                                    />

                                    <div className="p-5 sm:p-6">
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div className="min-w-0 flex-1">
                                                <h3 className="text-lg font-extrabold tracking-tight text-slate-900 transition-colors group-hover:text-brand">
                                                    {parking.name}
                                                </h3>
                                                <span className="mt-1.5 inline-block rounded-md border border-blue-100 bg-blue-50/80 px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-brand break-all">
                                                    {parking.parkingCode}
                                                </span>
                                            </div>
                                            <StatusBadge status={parking.status} />
                                        </div>

                                        <p className="mt-3 flex gap-2 text-sm text-slate-500">
                                            <MapPin size={16} className="mt-0.5 shrink-0 text-brand" />
                                            <span className="min-w-0 break-words">{parking.address}</span>
                                        </p>

                                        {totalSlotCount > 0 && (
                                            <div className="mt-5">
                                                <div className="mb-2 flex justify-between gap-2 text-xs font-bold">
                                                    <span className="text-emerald-700 tabular-nums">
                                                        {freeSlotCount} of {totalSlotCount} slots free
                                                    </span>
                                                    <span className="font-extrabold text-slate-500 tabular-nums">
                                                        {freePercent}%
                                                    </span>
                                                </div>
                                                <div className="h-2.5 overflow-hidden rounded-full border border-slate-200/70 bg-slate-100">
                                                    <div
                                                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                                                        style={{ width: `${freePercent}%` }}
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        <div className="mt-5 grid grid-cols-3 divide-x divide-slate-200/80 rounded-2xl border border-slate-200/70 bg-slate-50/85 py-3.5 text-center">
                                            {[
                                                [IndianRupee, 'text-emerald-600', Number(parking.hourlyRate), 'Per hour'],
                                                [CarFront, 'text-brand', parking.capacity, 'Total slots'],
                                                [CalendarDays, 'text-violet-600', parking.totalBookings ?? 0, 'Bookings']
                                            ].map(([Icon, color, value, label]) => (
                                                <div key={label} className="min-w-0 px-2">
                                                    <Icon size={17} className={`mx-auto ${color}`} />
                                                    <p className="mt-1.5 text-lg font-black text-slate-900 tabular-nums">
                                                        {value}
                                                    </p>
                                                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                                        {label}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                                            <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
                                                <span>Area:</span>
                                                <strong className="font-extrabold text-slate-900">{parking.area}</strong>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        if (isEditing) {
                                                            setEditingParking(null);
                                                        } else {
                                                            startEditing(parking);
                                                        }
                                                    }}
                                                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-extrabold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 active:scale-95 ${isEditing
                                                        ? 'border-slate-300 bg-slate-900 text-white'
                                                        : 'border-blue-200/80 bg-white text-brand hover:border-brand hover:bg-blue-50'
                                                        }`}
                                                >
                                                    <Pencil size={14} />
                                                    {isEditing ? 'Cancel Edit' : 'Edit Details'}
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => setExpandedParking(
                                                        expanded ? null : parking.id
                                                    )}
                                                    aria-expanded={expanded}
                                                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 active:scale-95 ${expanded
                                                        ? 'bg-gradient-to-r from-navy to-blue-900 text-white shadow-md shadow-slate-950/15'
                                                        : 'border border-blue-200/80 bg-blue-50 text-brand hover:border-brand hover:bg-brand hover:text-white'
                                                        }`}
                                                >
                                                    {expanded ? 'Close Slots' : 'Manage Slots'}
                                                    <ChevronRight
                                                        size={16}
                                                        className={`transition-transform ${expanded ? 'rotate-90 lg:rotate-0' : ''}`}
                                                    />
                                                </button>
                                            </div>
                                        </div>

                                        {parking.status === 'REJECTED' && (
                                            <div className="mt-4 rounded-xl border border-rose-200/90 bg-rose-50/90 px-3.5 py-2.5 text-sm font-semibold text-rose-700">
                                                This listing was rejected by admin.
                                            </div>
                                        )}
                                    </div>

                                    {isEditing && (
                                        <form
                                            onSubmit={saveParkingDetails}
                                            className="space-y-4 border-t border-slate-200/80 bg-gradient-to-b from-[#F4F8FF] to-slate-50 p-5 sm:p-6"
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <h4 className="flex items-center gap-2 text-sm font-extrabold text-navy">
                                                    <span className="h-3.5 w-1 rounded-full bg-brand" />
                                                    Edit Parking Details
                                                </h4>
                                                <span className="font-mono text-[11px] font-bold text-slate-500 break-all">
                                                    {parking.parkingCode}
                                                </span>
                                            </div>

                                            <div className="grid gap-3.5 sm:grid-cols-2">
                                                <div>
                                                    <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                                                        Parking Name
                                                    </label>
                                                    <input
                                                        required
                                                        value={editForm.name}
                                                        onChange={e => setEditForm({
                                                            ...editForm,
                                                            name: e.target.value
                                                        })}
                                                        className={editFieldClass}
                                                    />
                                                </div>

                                                <div>
                                                    <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                                                        Area
                                                    </label>
                                                    <input
                                                        required
                                                        value={editForm.area}
                                                        onChange={e => setEditForm({
                                                            ...editForm,
                                                            area: e.target.value
                                                        })}
                                                        className={editFieldClass}
                                                    />
                                                </div>
                                            </div>

                                            <div className="grid gap-3.5 sm:grid-cols-2">
                                                <div>
                                                    <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                                                        Address
                                                    </label>
                                                    <input
                                                        required
                                                        value={editForm.address}
                                                        onChange={e => setEditForm({
                                                            ...editForm,
                                                            address: e.target.value
                                                        })}
                                                        className={editFieldClass}
                                                    />
                                                </div>

                                                <div>
                                                    <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                                                        Hourly Rate (₹)
                                                    </label>
                                                    <input
                                                        required
                                                        type="number"
                                                        min="1"
                                                        step="0.01"
                                                        value={editForm.hourlyRate}
                                                        onChange={e => setEditForm({
                                                            ...editForm,
                                                            hourlyRate: e.target.value
                                                        })}
                                                        className={`${editFieldClass} tabular-nums`}
                                                    />
                                                </div>
                                            </div>

                                            <div>
                                                <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                                                    Description
                                                </label>
                                                <textarea
                                                    value={editForm.description}
                                                    onChange={e => setEditForm({
                                                        ...editForm,
                                                        description: e.target.value
                                                    })}
                                                    rows={3}
                                                    className={editFieldClass}
                                                />
                                            </div>

                                            <div>
                                                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-600">
                                                    Vehicle Types
                                                </p>

                                                <div className="flex flex-wrap gap-2.5">
                                                    {[
                                                        ['TWO_WHEELER', 'Two Wheeler'],
                                                        ['FOUR_WHEELER', 'Four Wheeler']
                                                    ].map(([value, label]) => {
                                                        const checked = editForm.vehicleTypes.includes(value);
                                                        return (
                                                            <label
                                                                key={value}
                                                                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-extrabold transition ${checked
                                                                    ? 'border-brand bg-blue-50 text-brand'
                                                                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                                                                    }`}
                                                            >
                                                                <input
                                                                    type="checkbox"
                                                                    checked={checked}
                                                                    className="accent-brand"
                                                                    onChange={e => {
                                                                        setEditForm(prev => ({
                                                                            ...prev,
                                                                            vehicleTypes: e.target.checked
                                                                                ? [...prev.vehicleTypes, value]
                                                                                : prev.vehicleTypes.filter(v => v !== value)
                                                                        }));
                                                                    }}
                                                                />
                                                                {label}
                                                            </label>
                                                        );
                                                    })}
                                                </div>
                                            </div>

                                            <div className="flex justify-end pt-1">
                                                <button
                                                    type="submit"
                                                    disabled={savingEdit}
                                                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand to-cyan-500 px-5 py-2.5 text-sm font-extrabold text-white shadow-md shadow-blue-600/20 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:opacity-50"
                                                >
                                                    {savingEdit
                                                        ? <Loader2 size={16} className="animate-spin" />
                                                        : <Save size={16} />
                                                    }
                                                    {savingEdit ? 'Saving...' : 'Save Changes'}
                                                </button>
                                            </div>
                                        </form>
                                    )}

                                    <div className="px-5 sm:px-6">
                                        <ParkingPhotos parking={parking} editable />
                                    </div>

                                    {parking.status === 'DELETE_PENDING' && (
                                        <p className="m-4 rounded-xl border border-amber-300/80 bg-amber-50/95 px-3.5 py-2.5 text-sm font-bold text-amber-800">
                                            Delete request pending admin approval
                                        </p>
                                    )}

                                    {parking.status === 'APPROVED' && (
                                        <div className="flex justify-end border-t border-slate-100 bg-slate-50/60 px-5 py-3.5 sm:px-6">
                                            <button
                                                type="button"
                                                className="flex items-center gap-1.5 rounded-xl border border-rose-200/80 bg-rose-50 px-3.5 py-2 text-xs font-extrabold text-rose-700 transition-all hover:border-rose-600 hover:bg-rose-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 active:scale-95"
                                                onClick={async () => {
                                                    if (!window.confirm(`Send delete request for ${parking.name}?`)) return;

                                                    try {
                                                        const { data } = await api.post(
                                                            `/provider/parkings/${parking.id}/delete-request`
                                                        );

                                                        toast.success(data.message);
                                                        loadProviderData(true);
                                                    } catch (e) {
                                                        toast.error(
                                                            e.response?.data?.message || 'Request failed'
                                                        );
                                                    }
                                                }}
                                            >
                                                <Trash2 size={14} />
                                                Request delete
                                            </button>
                                        </div>
                                    )}
                                </article>
                            );
                        })}
                    </div>

                    {/* RIGHT-SIDE SLOT DRAWER / PANEL */}
                    {activeParking && (
                        <aside
                            aria-label={`Slots for ${activeParking.name}`}
                            className="flex max-h-[calc(100vh-11rem)] min-w-0 flex-col overflow-hidden rounded-3xl border border-blue-200/90 bg-white shadow-xl shadow-blue-950/[0.08] lg:sticky lg:top-40"
                        >
                            <div
                                aria-hidden="true"
                                className="h-1 w-full shrink-0 bg-gradient-to-r from-brand via-blue-600 to-cyan-400"
                            />

                            <div className="shrink-0 bg-gradient-to-br from-navy via-[#0D1E3A] to-blue-950 p-5 text-white">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/30 bg-white/10 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-cyan-200">
                                            <LayoutGrid size={12} />
                                            SLOT MANAGER
                                        </span>
                                        <h3 className="mt-2 truncate text-lg font-extrabold">
                                            {activeParking.name}
                                        </h3>
                                        <p className="truncate font-mono text-xs text-blue-200/90">
                                            {activeParking.parkingCode} · {activeParking.area}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setExpandedParking(null)}
                                        aria-label="Close slot manager"
                                        className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                                    >
                                        <X size={17} />
                                    </button>
                                </div>

                                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                                    <span className="rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 text-emerald-200 tabular-nums">
                                        {activeParking.slots?.filter(s => s.status === 'AVAILABLE').length || 0} free
                                    </span>
                                    <span className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-slate-200 tabular-nums">
                                        {activeParking.slots?.length || 0} total slots
                                    </span>
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto bg-gradient-to-b from-[#F8FAFC] to-slate-100/60 p-5">
                                {!activeParking.slots?.length ? (
                                    <p className="rounded-xl border border-dashed border-slate-200 bg-white p-5 text-center text-sm text-slate-500">
                                        No slot information available.
                                    </p>
                                ) : (
                                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">
                                        {activeParking.slots.map(slot => {
                                            const now = Date.now();

                                            const booked = (slot.bookings || []).find(b =>
                                                ['PENDING_PAYMENT', 'CONFIRMED'].includes(b.status) &&
                                                new Date(b.endTime) > now &&
                                                new Date(b.startTime) < now + 86400000
                                            );

                                            return (
                                                <div
                                                    key={slot.id}
                                                    className={`rounded-2xl border-2 bg-white p-3.5 shadow-2xs transition-all hover:-translate-y-0.5 hover:shadow-md ${booked
                                                        ? 'border-rose-300/90'
                                                        : 'border-emerald-300/90'
                                                        }`}
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <p className="font-extrabold text-slate-900">
                                                            {slot.label}
                                                        </p>
                                                        <span
                                                            className={`h-2.5 w-2.5 shrink-0 rounded-full ring-4 ${slot.status === 'AVAILABLE'
                                                                ? 'bg-emerald-500 ring-emerald-500/15'
                                                                : 'bg-orange-500 ring-orange-500/15'
                                                                }`}
                                                        />
                                                    </div>

                                                    <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-slate-500">
                                                        <CarFront size={13} className="shrink-0 text-brand" />
                                                        {slot.vehicleType.replaceAll('_', ' ')}
                                                    </p>

                                                    {booked && (
                                                        <div className="mt-2 rounded-lg border border-rose-200/80 bg-rose-50/90 p-2 text-[11px] text-rose-700">
                                                            <p className="break-all font-extrabold">{booked.vehicleNumber}</p>
                                                            <p className="mt-1 flex gap-1">
                                                                <Clock size={12} className="mt-0.5 shrink-0" />
                                                                till {new Date(booked.endTime).toLocaleString()}
                                                            </p>
                                                        </div>
                                                    )}

                                                    <div className="mt-2.5">
                                                        <StatusBadge status={slot.status} />
                                                    </div>

                                                    <p className="mt-2 text-xs font-semibold text-slate-500 tabular-nums">
                                                        {slot.bookings?.length || 0} bookings
                                                    </p>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </aside>
                    )}
                </div>
            )}
        </section>
    );
}