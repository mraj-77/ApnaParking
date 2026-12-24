import { useState } from 'react';
import { ImagePlus, Loader2, Trash2 } from 'lucide-react';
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

            const res = await fetch(data.url, { method: 'POST', body });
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
        <div className="my-4 space-y-3">
            {photos.length > 0 && (
                <div className="flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-2">
                    {photos.map((url, i) => (
                        <div
                            key={url}
                            className="group relative shrink-0 snap-start overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-100 shadow-sm shadow-slate-900/[0.04] transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-lg hover:shadow-blue-950/10"
                        >
                            <a
                                href={url}
                                target="_blank"
                                rel="noreferrer"
                                title="Open full photo"
                                className="block overflow-hidden focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-amber-400"
                            >
                                <img
                                    src={url}
                                    alt={parking.name}
                                    className={`object-cover transition-transform duration-300 group-hover:scale-105 ${editable ? 'h-32 w-36 sm:w-40' : 'h-52 w-72 sm:h-60 sm:w-96'
                                        }`}
                                />
                                <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-navy/70 to-transparent"
                                />
                            </a>

                            {/* Photo number */}
                            <span className="pointer-events-none absolute bottom-2 left-2 rounded-full border border-white/15 bg-navy/80 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur">
                                {i + 1}/{photos.length}
                            </span>

                            {editable && (
                                <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => run(() =>
                                        save(photos.filter(p => p !== url))
                                    )}
                                    aria-label={`Remove photo ${i + 1}`}
                                    title="Remove"
                                    className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full border border-rose-200/80 bg-white/95 text-rose-600 shadow-md backdrop-blur transition-all hover:scale-105 hover:border-rose-600 hover:bg-rose-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <Trash2 size={15} />
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {editable && (
                <label
                    className={`flex flex-col items-center gap-1.5 rounded-2xl border-2 border-dashed p-5 text-center transition-all duration-200 focus-within:ring-2 focus-within:ring-amber-400 ${busy
                        ? 'cursor-wait border-slate-200 bg-slate-50/80 text-slate-400'
                        : 'cursor-pointer border-blue-200/90 bg-gradient-to-b from-[#F4F7FF]/70 to-white text-slate-700 hover:border-brand hover:bg-blue-50/50 hover:shadow-md hover:shadow-blue-950/[0.04]'
                        }`}
                >
                    <span
                        className={`grid h-12 w-12 place-items-center rounded-2xl border transition-colors ${busy
                            ? 'border-slate-200 bg-white text-slate-400'
                            : 'border-blue-200/70 bg-gradient-to-br from-brand/10 to-cyan-400/15 text-brand'
                            }`}
                    >
                        {busy
                            ? <Loader2 size={24} className="animate-spin" />
                            : <ImagePlus size={24} />}
                    </span>

                    <span className="mt-1 text-sm font-extrabold text-slate-900">
                        {busy ? 'Uploading...' : 'Add parking photos'}
                    </span>

                    <span className="text-xs font-medium text-slate-500">
                        JPG, PNG or WEBP ·{' '}
                        <strong className="font-bold text-brand">{photos.length}/8</strong> added
                    </span>

                    {/* Display only: how many of the 8 photo places are used */}
                    <span aria-hidden="true" className="mt-2 flex w-full max-w-[15rem] gap-1">
                        {Array.from({ length: 8 }, (_, i) => (
                            <span
                                key={i}
                                className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i < photos.length
                                    ? 'bg-gradient-to-r from-brand to-cyan-400'
                                    : 'bg-slate-200'
                                    }`}
                            />
                        ))}
                    </span>

                    {photos.length >= 8 && (
                        <span className="mt-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-0.5 text-xs font-bold text-amber-700">
                            Limit reached. Remove a photo to add a new one.
                        </span>
                    )}

                    <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        disabled={busy}
                        className="sr-only"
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