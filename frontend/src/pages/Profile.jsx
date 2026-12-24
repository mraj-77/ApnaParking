import { useEffect, useState } from 'react';
import {
    UserRound,
    Camera,
    Trash2,
    Save,
    LockKeyhole,
    ShieldCheck,
    CalendarDays,
    Building2,
    LayoutDashboard,
    Loader2
} from 'lucide-react';

import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const inputClass =
    'w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm font-medium text-slate-900 outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-amber-400/50';

const labelClass =
    'mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500';

function Field({ label, value, onChange, placeholder, type = 'text' }) {
    return (
        <div>
            <label className={labelClass}>{label}</label>
            <input
                type={type}
                value={value ?? ''}
                onChange={onChange}
                placeholder={placeholder || label}
                className={inputClass}
            />
        </div>
    );
}

export default function Profile() {
    const { updateUser } = useAuth();

    const [profile, setProfile] = useState(null);
    const [form, setForm] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [photoLoading, setPhotoLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('profile');

    const [password, setPassword] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    useEffect(() => {
        loadProfile();
    }, []);

    async function loadProfile() {
        try {
            const { data } = await api.get('/profile');
            const details = data.user;

            setProfile(details);
            updateUser(details);

            setForm({
                name: details.name || '',
                phone: details.phone || '',
                address: details.address || '',
                city: details.city || '',
                state: details.state || '',
                pincode: details.pincode || '',

                vehicleType: details.vehicleType || '',
                vehicleNumber: details.vehicleNumber || '',

                businessName: details.provider?.businessName || '',
                businessAddress: details.provider?.businessAddress || '',
                businessCity: details.provider?.businessCity || '',
                businessState: details.provider?.businessState || '',
                businessPincode: details.provider?.businessPincode || '',
                businessDescription: details.provider?.businessDescription || ''
            });
        } catch (error) {
            toast.error(error.response?.data?.message || 'Unable to load profile.');
        } finally {
            setLoading(false);
        }
    }

    function changeField(field, value) {
        setForm(previous => ({ ...previous, [field]: value }));
    }

    async function saveProfile(event) {
        event.preventDefault();

        try {
            setSaving(true);

            const fields = {
                name: form.name,
                phone: form.phone,
                address: form.address,
                city: form.city,
                state: form.state,
                pincode: form.pincode
            };

            if (profile.role === 'DRIVER') {
                fields.vehicleType = form.vehicleType;
                fields.vehicleNumber = form.vehicleNumber;
            }

            if (profile.role === 'PROVIDER') {
                fields.businessName = form.businessName;
                fields.businessAddress = form.businessAddress;
                fields.businessCity = form.businessCity;
                fields.businessState = form.businessState;
                fields.businessPincode = form.businessPincode;
                fields.businessDescription = form.businessDescription;
            }

            const { data } = await api.put('/profile', fields);

            setProfile(data.user);
            updateUser(data.user);
            toast.success(data.message || 'Profile updated successfully.');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Profile update failed.');
        } finally {
            setSaving(false);
        }
    }

    async function uploadPhoto(event) {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            return toast.error('Please select an image file.');
        }
        if (file.size > 5 * 1024 * 1024) {
            return toast.error('Image size must be less than 5 MB.');
        }

        try {
            setPhotoLoading(true);

            const { data: signature } = await api.post('/profile/photo-signature');
            const formData = new FormData();
            Object.entries(signature.fields).forEach(([k, v]) => formData.append(k, String(v)));
            formData.append('file', file);

            const uploadResponse = await fetch(signature.url, { method: 'POST', body: formData });
            const uploaded = await uploadResponse.json();

            if (!uploadResponse.ok || !uploaded.secure_url) {
                throw new Error(uploaded.error?.message || 'Image upload failed.');
            }

            const { data } = await api.put('/profile/photo', { photoUrl: uploaded.secure_url });

            setProfile(previous => ({ ...previous, profilePhoto: data.profilePhoto }));
            updateUser({ profilePhoto: data.profilePhoto });
            toast.success('Profile photo updated.');
        } catch (error) {
            toast.error(error.response?.data?.message || error.message || 'Photo upload failed.');
        } finally {
            setPhotoLoading(false);
        }
    }

    async function removePhoto() {
        try {
            setPhotoLoading(true);
            await api.delete('/profile/photo');
            setProfile(previous => ({ ...previous, profilePhoto: null }));
            updateUser({ profilePhoto: null });
            toast.success('Profile photo removed.');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Unable to remove photo.');
        } finally {
            setPhotoLoading(false);
        }
    }

    async function changePassword(event) {
        event.preventDefault();

        if (password.newPassword.length < 8) {
            return toast.error('New password must contain at least 8 characters.');
        }
        if (password.newPassword !== password.confirmPassword) {
            return toast.error('New passwords do not match.');
        }

        try {
            await api.put('/profile/password', {
                currentPassword: password.currentPassword,
                newPassword: password.newPassword
            });
            setPassword({ currentPassword: '', newPassword: '', confirmPassword: '' });
            toast.success('Password changed successfully.');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Password change failed.');
        }
    }

    if (loading) {
        return (
            <div className="grid min-h-[60vh] place-items-center">
                <Loader2 className="animate-spin text-brand" size={34} />
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="container py-24 text-center">
                <h2 className="text-lg font-bold text-slate-900">Unable to load profile</h2>
                <button
                    type="button"
                    onClick={loadProfile}
                    className="mt-4 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-brand to-cyan-500 px-5 py-2.5 text-sm font-bold text-white"
                >
                    Try Again
                </button>
            </div>
        );
    }

    const role = profile.role;
    const dashboardPath =
        role === 'ADMIN' ? '/admin' :
            role === 'PROVIDER' ? '/provider' :
                '/dashboard';

    const memberSince = profile.createdAt
        ? new Date(profile.createdAt).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        })
        : 'N/A';

    const verifiedLabel = role === 'PROVIDER'
        ? (profile.provider?.approved ? 'Approved' : 'Pending Approval')
        : (profile.emailVerified ? 'Email Verified' : 'Unverified');

    return (
        <div className="min-h-screen bg-[#F3F6FB] py-8 sm:py-10">
            <div className="container max-w-5xl space-y-6">

                {/* Hero Banner */}
                <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-navy via-[#0E2244] to-blue-950 p-6 text-white shadow-xl shadow-slate-900/15 sm:p-8">
                    <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-cyan-400/20 blur-3xl" />

                    <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                        <div className="flex flex-wrap items-center gap-6">
                            <div className="relative shrink-0">
                                {profile.profilePhoto ? (
                                    <img
                                        src={profile.profilePhoto}
                                        alt="Profile"
                                        className="h-28 w-28 rounded-3xl border-2 border-cyan-300/40 object-cover shadow-lg sm:h-32 sm:w-32"
                                    />
                                ) : (
                                    <div className="grid h-28 w-28 place-items-center rounded-3xl border border-white/20 bg-white/10 text-4xl font-black text-cyan-200 backdrop-blur sm:h-32 sm:w-32 sm:text-5xl">
                                        {(profile.name || 'U').trim().charAt(0).toUpperCase()}
                                    </div>
                                )}

                                <label className="absolute -bottom-2 -right-2 grid h-10 w-10 cursor-pointer place-items-center rounded-xl bg-amber-400 text-navy shadow-md transition hover:bg-amber-300 focus-within:ring-2 focus-within:ring-white">
                                    {photoLoading ? <Loader2 size={18} className="animate-spin" /> : <Camera size={18} />}
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        disabled={photoLoading}
                                        onChange={uploadPhoto}
                                    />
                                </label>
                            </div>

                            <div>
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
                                        {profile.name}
                                    </h1>
                                    <span className="rounded-full border border-cyan-300/30 bg-cyan-400/15 px-3 py-0.5 text-[11px] font-extrabold tracking-wider text-cyan-200">
                                        {role}
                                    </span>
                                </div>
                                <p className="mt-1 text-sm text-slate-300">{profile.email}</p>
                                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-300">
                                    <span className="inline-flex items-center gap-1.5">
                                        <CalendarDays size={14} className="text-cyan-300" />
                                        Joined {memberSince}
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <ShieldCheck size={14} className="text-emerald-400" />
                                        {verifiedLabel}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            {profile.profilePhoto && (
                                <button
                                    type="button"
                                    onClick={removePhoto}
                                    disabled={photoLoading}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/35 bg-rose-500/15 px-3.5 py-2.5 text-xs font-bold text-rose-200 transition hover:bg-rose-500/25 disabled:opacity-50"
                                >
                                    <Trash2 size={14} />
                                    Remove photo
                                </button>
                            )}
                            <Link
                                to={dashboardPath}
                                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-extrabold text-navy shadow-md transition hover:bg-blue-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                            >
                                <LayoutDashboard size={16} />
                                Dashboard
                            </Link>
                        </div>
                    </div>
                </section>

                {/* Tab switcher */}
                <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1 shadow-xs">
                    <button
                        type="button"
                        onClick={() => setActiveTab('profile')}
                        className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${activeTab === 'profile'
                            ? 'bg-gradient-to-r from-brand to-cyan-500 text-white shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                            }`}
                    >
                        <UserRound size={16} />
                        Profile Details
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('security')}
                        className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${activeTab === 'security'
                            ? 'bg-gradient-to-r from-brand to-cyan-500 text-white shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                            }`}
                    >
                        <LockKeyhole size={16} />
                        Password & Security
                    </button>
                </div>

                {activeTab === 'profile' ? (
                    <form onSubmit={saveProfile} className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8">
                        <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
                            <div>
                                <h2 className="text-lg font-extrabold text-slate-900">Personal Information</h2>
                                <p className="text-xs text-slate-500">Update your contact, address, and role details.</p>
                            </div>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field
                                label="Full Name"
                                value={form.name}
                                onChange={e => changeField('name', e.target.value)}
                            />

                            <div>
                                <label className={labelClass}>Email Address</label>
                                <input
                                    value={profile.email || ''}
                                    readOnly
                                    className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-400"
                                />
                            </div>

                            <Field
                                label="Phone Number"
                                value={form.phone}
                                onChange={e => changeField('phone', e.target.value)}
                            />

                            <Field
                                label="Address"
                                value={form.address}
                                onChange={e => changeField('address', e.target.value)}
                            />

                            <Field
                                label="City"
                                value={form.city}
                                onChange={e => changeField('city', e.target.value)}
                            />

                            <Field
                                label="State"
                                value={form.state}
                                onChange={e => changeField('state', e.target.value)}
                            />

                            <Field
                                label="PIN Code"
                                value={form.pincode}
                                onChange={e => changeField('pincode', e.target.value)}
                            />

                            {role === 'DRIVER' && (
                                <>
                                    <Field
                                        label="Vehicle Type"
                                        value={form.vehicleType}
                                        onChange={e => changeField('vehicleType', e.target.value)}
                                        placeholder="e.g. Car, Bike"
                                    />
                                    <Field
                                        label="Vehicle Number"
                                        value={form.vehicleNumber}
                                        onChange={e => changeField('vehicleNumber', e.target.value)}
                                    />
                                </>
                            )}
                        </div>

                        {role === 'PROVIDER' && (
                            <div className="mt-8 rounded-2xl border border-blue-100 bg-blue-50/40 p-5">
                                <div className="mb-4 flex items-center gap-2">
                                    <Building2 size={18} className="text-brand" />
                                    <h3 className="text-sm font-extrabold text-slate-900">Business Information</h3>
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Field
                                        label="Business Name"
                                        value={form.businessName}
                                        onChange={e => changeField('businessName', e.target.value)}
                                    />
                                    <Field
                                        label="Business Address"
                                        value={form.businessAddress}
                                        onChange={e => changeField('businessAddress', e.target.value)}
                                    />
                                    <Field
                                        label="Business City"
                                        value={form.businessCity}
                                        onChange={e => changeField('businessCity', e.target.value)}
                                    />
                                    <Field
                                        label="Business State"
                                        value={form.businessState}
                                        onChange={e => changeField('businessState', e.target.value)}
                                    />
                                    <Field
                                        label="Business PIN Code"
                                        value={form.businessPincode}
                                        onChange={e => changeField('businessPincode', e.target.value)}
                                    />
                                    <div className="sm:col-span-2">
                                        <label className={labelClass}>Business Description</label>
                                        <textarea
                                            rows={3}
                                            value={form.businessDescription || ''}
                                            onChange={e => changeField('businessDescription', e.target.value)}
                                            className={inputClass}
                                            placeholder="Describe your parking business..."
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {role === 'ADMIN' && (
                            <p className="mt-5 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-xs font-medium text-blue-900">
                                Admin role and email cannot be modified from this page.
                            </p>
                        )}

                        <div className="mt-7 flex justify-end">
                            <button
                                type="submit"
                                disabled={saving}
                                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand to-cyan-500 px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-blue-600/20 transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:opacity-60"
                            >
                                {saving ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
                                Save Changes
                            </button>
                        </div>
                    </form>
                ) : (
                    <form onSubmit={changePassword} className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8">
                        <div className="mb-6 border-b border-slate-100 pb-4">
                            <h2 className="text-lg font-extrabold text-slate-900">Change Password</h2>
                            <p className="text-xs text-slate-500">Use at least 8 characters for a strong password.</p>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-3">
                            <Field
                                label="Current Password"
                                type="password"
                                value={password.currentPassword}
                                onChange={e => setPassword(p => ({ ...p, currentPassword: e.target.value }))}
                            />
                            <Field
                                label="New Password"
                                type="password"
                                value={password.newPassword}
                                onChange={e => setPassword(p => ({ ...p, newPassword: e.target.value }))}
                            />
                            <Field
                                label="Confirm New Password"
                                type="password"
                                value={password.confirmPassword}
                                onChange={e => setPassword(p => ({ ...p, confirmPassword: e.target.value }))}
                            />
                        </div>

                        <div className="mt-7 flex justify-end">
                            <button
                                type="submit"
                                className="inline-flex items-center gap-2 rounded-xl bg-navy px-6 py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-blue-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                            >
                                <LockKeyhole size={17} />
                                Update Password
                            </button>
                        </div>
                    </form>
                )}

            </div>
        </div>
    );
}