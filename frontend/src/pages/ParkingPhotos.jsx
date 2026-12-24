import { useState } from 'react';
import { ImagePlus, Loader2, Trash2, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function ParkingPhotos({ parking, editable = false }) {
    const [photos, setPhotos] = useState(parking.photos || []);
    const [busy, setBusy] = useState(false);

    async function save(next) {
        await api.put(`/provider/parkings/${parking.id}/photos`, { photos: next });
        setPhotos(next);
    }

    async function run(task) {
        setBusy(true);
        try {
            await task();
        } catch (e) {
            toast.error(e.response?.data?.message || e.message);
        } finally {
            setBusy(false);
        }
    }

    const upload = files => run(async () => {
        if (photos.length + files.length > 8) {
            throw new Error('Maximum 8 photos allowed.');
        }

        const urls = await Promise.all(files.map(async file => {
            const { data } = await api.post(
                `/provider/parkings/${parking.id}/photo-signature`
            );

            const body = new FormData();
            Object.entries(data.fields).forEach(([k, v]) => body.append(k, v));
            body.append('file', file);

            const res = await fetch(data.url, {
                method: 'POST',
                body
            });

            const result = await res.json();

            if (!res.ok) {
                throw new Error(
                    result.error?.message || result.message || 'Photo upload failed.'
                );
            }

            return result.secure_url;
        }));

        await save([...photos, ...urls]);
        toast.success('Photos uploaded');
    });

    if (!editable && !photos.length) return null;

    return (
        <div className="my-4">
            <div className="flex gap-3.5 overflow-x-auto pb-1">
                {photos.map((url, index) => (
                    <div
                        key={url}
                        className="group relative shrink-0 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm shadow-slate-900/[0.04]"
                    >
                        <a
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            className="block overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                        >
                            <img
                                src={url}
                                alt={`${parking.name} photo ${index + 1}`}
                                className={`object-cover transition-transform duration-300 group-hover:scale-[1.03] ${editable ? 'h-28 w-32' : 'h-52 w-80 sm:h-60 sm:w-96'
                                    }`}
                            />
                            <span className="pointer-events-none absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/20 bg-navy/75 text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
                                <ExternalLink size={13} />
                            </span>
                        </a>

                        {editable && (
                            <div className="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/90 px-2.5 py-1.5">
                                <span className="text-[10px] font-bold text-slate-400 tabular-nums">
                                    #{index + 1}
                                </span>
                                <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => run(() =>
                                        save(photos.filter(p => p !== url))
                                    )}
                                    className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-bold text-rose-600 transition-colors hover:bg-rose-50 hover:text-rose-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:opacity-50"
                                >
                                    <Trash2 size={12} />
                                    Remove
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {editable && (
                <label className="mt-3 flex cursor-pointer flex-col gap-2 rounded-2xl border border-dashed border-blue-200/90 bg-gradient-to-br from-[#F4F7FF] via-white to-cyan-50/50 p-4 text-sm transition-all hover:border-brand/60 focus-within:ring-2 focus-within:ring-amber-400">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 font-extrabold text-navy">
                            <span className="grid h-8 w-8 place-items-center rounded-xl border border-blue-100 bg-blue-50 text-brand">
                                {busy ? <Loader2 size={16} className="animate-spin" /> : <ImagePlus size={16} />}
                            </span>
                            {busy ? 'Uploading...' : 'Add parking photos'}
                        </span>

                        <span className="rounded-full border border-slate-200/80 bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-600 tabular-nums">
                            {photos.length} / 8 photos
                        </span>
                    </div>

                    <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        disabled={busy}
                        className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-gradient-to-r file:from-brand file:to-cyan-500 file:px-3 file:py-1.5 file:text-xs file:font-extrabold file:text-white hover:file:brightness-110 disabled:opacity-50"
                        onChange={e => {
                            upload([...e.target.files]);
                            e.target.value = '';
                        }}
                    />
                </label>
            )}
        </div>
    );
}