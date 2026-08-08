import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Camera, Save, User, MapPin,
  Moon, Users, Heart,
  Plus, X, Check, Loader2, AlertCircle, ChevronDown, Upload,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { discoverApi, profileApi, uploadApi } from '../../services/rentmateApi';
import RentMateNav from '../../components/rentmate/RentMateNav';

// ============================================
// EditRentMateProfile — Full profile editor
// Route: /rentmate/edit-profile
// ============================================

type FormData = {
  display_name: string;
  age: string;
  gender: string;
  occupation: string;
  institution_or_company: string;
  bio: string;
  budget_min: string;
  budget_max: string;
  preferred_cities: string[];
  move_in_date: string;
  stay_duration: string;
  sleep_schedule: string;
  food_preference: string;
  smoking: string;
  drinking: string;
  has_pets: boolean;
  pet_friendly: boolean;
  pet_type: string;
  personality_type: string;
  cleanliness_level: number;
  social_level: number;
  noise_tolerance: number;
  work_from_home: boolean;
  guest_frequency: string;
  cooking_frequency: string;
  interests: string[];
  languages: string[];
  profile_photo_url: string;
  cover_photo_url: string;
};

const EMPTY: FormData = {
  display_name: '', age: '', gender: '', occupation: '',
  institution_or_company: '', bio: '',
  budget_min: '', budget_max: '',
  preferred_cities: [], move_in_date: '', stay_duration: 'flexible',
  sleep_schedule: 'flexible', food_preference: 'no_preference',
  smoking: 'never', drinking: 'never',
  has_pets: false, pet_friendly: false, pet_type: '',
  personality_type: 'ambivert',
  cleanliness_level: 3, social_level: 3, noise_tolerance: 3,
  work_from_home: false, guest_frequency: 'sometimes',
  cooking_frequency: 'few_times_week',
  interests: [], languages: [],
  profile_photo_url: '', cover_photo_url: '',
};

// ── Shared input styles ──────────────────────────────────────────────────────
const inputCls = 'w-full px-3 py-2.5 bg-slate-50 dark:bg-gray-700 border dark:border-gray-700 border-slate-200 dark:border-gray-600 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm transition-all';
const labelCls = 'block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1.5';
const sectionCls = 'bg-white dark:bg-gray-800 rounded-2xl p-5 border dark:border-gray-700 border-slate-100 dark:border-gray-700 shadow-sm';
const sectionTitle = 'text-base font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2';

const SelectField: React.FC<{ label: string; value: string; onChange: (v: string) => void; options: { v: string; l: string }[] }> =
  ({ label, value, onChange, options }) => (
    <div>
      <label className={labelCls}>{label}</label>
      <div className="relative">
        <select value={value} onChange={e => onChange(e.target.value)} className={`${inputCls} appearance-none pr-8`}>
          <option value="">Select…</option>
          {options.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
        </select>
        <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
      </div>
    </div>
  );

const RangeField: React.FC<{ label: string; value: number; onChange: (v: number) => void; min?: number; max?: number; labels?: string[] }> =
  ({ label, value, onChange, min = 1, max = 5, labels }) => (
    <div>
      <div className="flex justify-between items-center mb-1.5">
        <label className={labelCls}>{label}</label>
        <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{value}/{max}</span>
      </div>
      {labels && (
        <div className="flex justify-between text-[10px] text-slate-400 mb-1 px-0.5">
          {labels.map((l, i) => <span key={i}>{l}</span>)}
        </div>
      )}
      <input type="range" min={min} max={max} value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full h-2 accent-indigo-600 cursor-pointer"
      />
    </div>
  );

const TagInput: React.FC<{ label: string; values: string[]; onChange: (v: string[]) => void; placeholder?: string }> =
  ({ label, values, onChange, placeholder = 'Type and press Enter' }) => {
    const [input, setInput] = useState('');
    const add = () => {
      const v = input.trim();
      if (v && !values.includes(v) && values.length < 15) {
        onChange([...values, v]);
        setInput('');
      }
    };
    return (
      <div>
        <label className={labelCls}>{label}</label>
        <div className="flex flex-wrap gap-1.5 mb-2">
          {values.map(v => (
            <span key={v} className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 rounded-full text-xs font-medium">
              {v}
              <button type="button" onClick={() => onChange(values.filter(x => x !== v))}><X size={10} /></button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input className={`${inputCls} flex-1`} value={input} placeholder={placeholder}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }}
          />
          <button type="button" onClick={add} className="px-3 py-2 bg-indigo-600 text-white rounded-xl text-sm hover:bg-indigo-700 transition-colors">
            <Plus size={14} />
          </button>
        </div>
      </div>
    );
  };

const Toggle: React.FC<{ label: string; desc?: string; value: boolean; onChange: (v: boolean) => void }> =
  ({ label, desc, value, onChange }) => (
    <label className="flex items-center justify-between cursor-pointer group">
      <div>
        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{label}</span>
        {desc && <p className="text-xs text-slate-400 dark:text-slate-500">{desc}</p>}
      </div>
      <button type="button" onClick={() => onChange(!value)}
        className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 ${value ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-gray-600'}`}>
        <span className={`absolute top-0.5 w-5 h-5 bg-white dark:bg-gray-800 rounded-full shadow transition-transform ${value ? 'translate-x-5' : 'translate-x-0.5'}`} />
      </button>
    </label>
  );

// ── Photo Upload Zone ────────────────────────────────────────────────────────
type UploadZoneProps = {
  label: string;
  currentUrl: string;
  onUploaded: (url: string) => void;
  shape?: 'square' | 'wide';
  uploadFn: (file: File) => Promise<{ success: boolean; data?: { url: string }; message?: string }>;
};

const UploadZone: React.FC<UploadZoneProps> = ({ label, currentUrl, onUploaded, shape = 'square', uploadFn }) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const [justDone, setJustDone] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) { setError('Please select an image file'); return; }
    if (file.size > 8 * 1024 * 1024) { setError('File too large (max 8 MB)'); return; }
    setError(''); setUploading(true);
    try {
      const r = await uploadFn(file);
      if (r.success && r.data?.url) {
        onUploaded(r.data.url);
        setJustDone(true);
        setTimeout(() => setJustDone(false), 2000);
      } else {
        setError(r.message || 'Upload failed — check Cloudinary config');
      }
    } catch { setError('Network error'); }
    setUploading(false);
  }, [uploadFn, onUploaded]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const isWide = shape === 'wide';

  return (
    <div>
      <label className={labelCls}>{label}</label>
      <div
        onClick={() => !uploading && inputRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`relative cursor-pointer rounded-2xl border-2 border-dashed transition-all overflow-hidden
          ${dragging ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' : 'border-slate-200 dark:border-gray-600 hover:border-indigo-400 dark:hover:border-indigo-500'}
          ${isWide ? 'h-28 w-full' : 'h-28 w-28'}`}
      >
        {/* Current photo preview */}
        {currentUrl && (
          <img src={currentUrl} alt="preview"
            className={`absolute inset-0 w-full h-full object-cover ${isWide ? '' : 'rounded-2xl'}`} />
        )}

        {/* Overlay */}
        <div className={`absolute inset-0 flex flex-col items-center justify-center gap-1.5
          ${ currentUrl ? 'bg-black/40 opacity-0 hover:opacity-100' : 'bg-slate-50 dark:bg-gray-700/50' } transition-opacity`}>
          {uploading ? (
            <Loader2 size={22} className="animate-spin text-indigo-500" />
          ) : justDone ? (
            <Check size={22} className="text-emerald-400" />
          ) : (
            <>
              <Upload size={20} className="text-slate-400" />
              <span className="text-[11px] text-slate-400 font-medium text-center px-2">
                {currentUrl ? 'Click to change' : 'Click or drag & drop'}
              </span>
              <span className="text-[10px] text-slate-300">JPG, PNG, WebP</span>
            </>
          )}
        </div>

        {/* Uploading overlay */}
        {uploading && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-2xl">
            <div className="text-center">
              <Loader2 size={24} className="animate-spin text-white mx-auto mb-1" />
              <span className="text-xs text-white">Uploading…</span>
            </div>
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1">
          <AlertCircle size={11} /> {error}
        </p>
      )}

      {/* Current URL badge */}
      {currentUrl && !error && (
        <p className="mt-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
          <Check size={11} /> Photo saved to Cloudinary
        </p>
      )}

      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp"
        className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
    </div>
  );
};

// ── Main component ────────────────────────────────────────────────────────────
const EditRentMateProfile: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState<FormData>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const topRef = useRef<HTMLDivElement>(null);

  // Load existing profile
  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    const load = async () => {
      try {
        const r = await discoverApi.getPublicProfile(user.id);
        if (r.success && r.data) {
          const d = r.data as any;
          const arr = (raw: any): string[] => {
            if (!raw) return [];
            if (Array.isArray(raw)) return raw;
            try { const p = JSON.parse(raw); return Array.isArray(p) ? p : [p]; } catch { return raw ? [raw] : []; }
          };
          setForm({
            display_name: d.display_name || '',
            age: String(d.age || ''),
            gender: d.gender || '',
            occupation: d.occupation || '',
            institution_or_company: d.institution_or_company || '',
            bio: d.bio || '',
            budget_min: String(d.budget_min || ''),
            budget_max: String(d.budget_max || ''),
            preferred_cities: arr(d.preferred_cities),
            move_in_date: d.move_in_date ? String(d.move_in_date).slice(0, 10) : '',
            stay_duration: d.stay_duration || 'flexible',
            sleep_schedule: d.sleep_schedule || 'flexible',
            food_preference: d.food_preference || 'no_preference',
            smoking: d.smoking || 'never',
            drinking: d.drinking || 'never',
            has_pets: !!d.has_pets,
            pet_friendly: !!d.pet_friendly,
            pet_type: d.pet_type || '',
            personality_type: d.personality_type || 'ambivert',
            cleanliness_level: Number(d.cleanliness_level) || 3,
            social_level: Number(d.social_level) || 3,
            noise_tolerance: Number(d.noise_tolerance) || 3,
            work_from_home: !!d.work_from_home,
            guest_frequency: d.guest_frequency || 'sometimes',
            cooking_frequency: d.cooking_frequency || 'few_times_week',
            interests: arr(d.interests),
            languages: arr(d.languages),
            profile_photo_url: d.profile_photo_url || '',
            cover_photo_url: d.cover_photo_url || '',
          });
        }
      } catch (e) { /* use empty form */ }
      setLoading(false);
    };
    load();
  }, [user, navigate]);

  const set = <K extends keyof FormData>(key: K, value: FormData[K]) =>
    setForm(f => ({ ...f, [key]: value }));

  const handleSave = async () => {
    setError(''); setSuccess(''); setSaving(true);
    try {
      const payload: Record<string, any> = {
        ...form,
        age: form.age ? Number(form.age) : undefined,
        budget_min: form.budget_min ? Number(form.budget_min) : undefined,
        budget_max: form.budget_max ? Number(form.budget_max) : undefined,
        move_in_date: form.move_in_date || undefined,
      };
      const r = await profileApi.updateMyProfile(payload);
      if (r.success) {
        setSuccess('Profile updated successfully!');
        topRef.current?.scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => navigate('/rentmate/my-profile'), 1500);
      } else {
        setError(r.message || 'Failed to save');
        topRef.current?.scrollIntoView({ behavior: 'smooth' });
      }
    } catch { setError('Network error. Please try again.'); }
    setSaving(false);
  };

  if (loading) {
    return (
      <div>
        <RentMateNav />
        <div className="flex items-center justify-center py-32">
          <Loader2 size={32} className="animate-spin text-indigo-500" />
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} ref={topRef}>
      <RentMateNav />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 pb-6">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate(-1)} className="p-2 rounded-xl bg-slate-100 dark:bg-gray-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 dark:bg-slate-900/50 dark:hover:bg-gray-600 transition-colors flex-shrink-0">
            <ArrowLeft size={18} />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Edit RentMate Profile</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Changes will reflect on your public profile</p>
          </div>
          {/* Save / Cancel in header */}
          <div className="flex gap-2 flex-shrink-0">
            <button type="button" onClick={() => navigate(-1)}
              className="px-3 py-2 rounded-xl border dark:border-gray-700 border-slate-200 dark:border-gray-600 text-slate-600 dark:text-slate-300 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-900/30 dark:bg-slate-900/30 dark:hover:bg-gray-700 transition-colors">
              Cancel
            </button>
            <button type="button" onClick={handleSave} disabled={saving}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-sm font-semibold shadow-md shadow-indigo-500/25 transition-all disabled:opacity-60">
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </div>

        {/* Alerts */}
        <AnimatePresence>
          {error && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="flex items-start gap-3 p-4 bg-red-50 dark:bg-red-900/20 border dark:border-gray-700 border-red-200 dark:border-red-800 rounded-2xl mb-5 text-sm text-red-700 dark:text-red-300">
              <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
              <span>{error}</span>
              <button onClick={() => setError('')} className="ml-auto"><X size={14} /></button>
            </motion.div>
          )}
          {success && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="flex items-center gap-3 p-4 bg-emerald-50 dark:bg-emerald-900/20 border dark:border-gray-700 border-emerald-200 dark:border-emerald-800 rounded-2xl mb-5 text-sm text-emerald-700 dark:text-emerald-300">
              <Check size={16} />
              {success}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="space-y-4">

          {/* ── Photos ──────────────────────────────────────── */}
          <div className={sectionCls}>
            <h2 className={sectionTitle}><Camera size={16} className="text-indigo-500" /> Photos</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 -mt-2 mb-4">
              Click or drag & drop to upload. Auto-optimized & stored on Cloudinary CDN.
            </p>
            <div className="flex flex-col sm:flex-row gap-5">
              {/* Profile photo — square */}
              <div className="flex-shrink-0">
                <UploadZone
                  label="Profile Photo"
                  currentUrl={form.profile_photo_url}
                  shape="square"
                  uploadFn={uploadApi.uploadProfilePhoto}
                  onUploaded={url => { set('profile_photo_url', url); }}
                />
                <p className="text-[11px] text-slate-400 mt-1.5">400×400 · Max 5 MB</p>
              </div>
              {/* Cover photo — wide */}
              <div className="flex-1 min-w-0">
                <UploadZone
                  label="Cover / Banner Photo"
                  currentUrl={form.cover_photo_url}
                  shape="wide"
                  uploadFn={uploadApi.uploadCoverPhoto}
                  onUploaded={url => { set('cover_photo_url', url); }}
                />
                <p className="text-[11px] text-slate-400 mt-1.5">1200×400 · Max 8 MB</p>
              </div>
            </div>
          </div>

          {/* ── Basic Info ──────────────────────────────────── */}
          <div className={sectionCls}>
            <h2 className={sectionTitle}><User size={16} className="text-indigo-500" /> Basic Info</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className={labelCls}>Display Name *</label>
                <input className={inputCls} value={form.display_name} maxLength={50}
                  onChange={e => set('display_name', e.target.value)} placeholder="How you want to appear" />
              </div>
              <div>
                <label className={labelCls}>Age</label>
                <input className={inputCls} type="number" min={18} max={60} value={form.age}
                  onChange={e => set('age', e.target.value)} placeholder="e.g. 22" />
              </div>
              <SelectField label="Gender" value={form.gender} onChange={v => set('gender', v)} options={[
                { v: 'male', l: 'Male' }, { v: 'female', l: 'Female' },
                { v: 'non_binary', l: 'Non-binary' }, { v: 'prefer_not_to_say', l: 'Prefer not to say' },
              ]} />
              <SelectField label="Occupation" value={form.occupation} onChange={v => set('occupation', v)} options={[
                { v: 'student', l: 'Student' }, { v: 'working_professional', l: 'Working Professional' },
                { v: 'freelancer', l: 'Freelancer' }, { v: 'business_owner', l: 'Business Owner' }, { v: 'other', l: 'Other' },
              ]} />
              <div>
                <label className={labelCls}>College / Company</label>
                <input className={inputCls} value={form.institution_or_company}
                  onChange={e => set('institution_or_company', e.target.value)} placeholder="LPU, TCS, etc." />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Bio ({form.bio.length}/500)</label>
                <textarea className={inputCls} rows={3} maxLength={500} value={form.bio}
                  onChange={e => set('bio', e.target.value)}
                  placeholder="Tell potential roommates about yourself..." />
              </div>
            </div>
          </div>

          {/* ── Location & Budget ───────────────────────────── */}
          <div className={sectionCls}>
            <h2 className={sectionTitle}><MapPin size={16} className="text-indigo-500" /> Location & Budget</h2>
            <div className="space-y-4">
              <TagInput label="Preferred Cities" values={form.preferred_cities}
                onChange={v => set('preferred_cities', v)} placeholder="Type a city and press Enter" />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Min Budget (₹/mo)</label>
                  <input className={inputCls} type="number" min={0} value={form.budget_min}
                    onChange={e => set('budget_min', e.target.value)} placeholder="4000" />
                </div>
                <div>
                  <label className={labelCls}>Max Budget (₹/mo)</label>
                  <input className={inputCls} type="number" min={0} value={form.budget_max}
                    onChange={e => set('budget_max', e.target.value)} placeholder="12000" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Move-in Date</label>
                  <input className={inputCls} type="date" value={form.move_in_date}
                    onChange={e => set('move_in_date', e.target.value)} />
                </div>
                <SelectField label="Stay Duration" value={form.stay_duration} onChange={v => set('stay_duration', v)} options={[
                  { v: 'short_term', l: 'Short term (< 6 months)' },
                  { v: 'long_term', l: 'Long term (> 6 months)' },
                  { v: 'flexible', l: 'Flexible' },
                ]} />
              </div>
            </div>
          </div>

          {/* ── Lifestyle ───────────────────────────────────── */}
          <div className={sectionCls}>
            <h2 className={sectionTitle}><Moon size={16} className="text-indigo-500" /> Lifestyle & Habits</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SelectField label="Sleep Schedule" value={form.sleep_schedule} onChange={v => set('sleep_schedule', v)} options={[
                { v: 'early_bird', l: '🌅 Early Bird' }, { v: 'night_owl', l: '🦉 Night Owl' }, { v: 'flexible', l: '↕️ Flexible' },
              ]} />
              <SelectField label="Food Preference" value={form.food_preference} onChange={v => set('food_preference', v)} options={[
                { v: 'vegetarian', l: '🥗 Vegetarian' }, { v: 'non_vegetarian', l: '🍗 Non-Vegetarian' },
                { v: 'vegan', l: '🌱 Vegan' }, { v: 'eggetarian', l: '🥚 Eggetarian' }, { v: 'no_preference', l: 'No Preference' },
              ]} />
              <SelectField label="Smoking" value={form.smoking} onChange={v => set('smoking', v)} options={[
                { v: 'never', l: '🚭 Never' }, { v: 'outside_only', l: 'Outside Only' },
                { v: 'sometimes', l: 'Sometimes' }, { v: 'regularly', l: 'Regularly' },
              ]} />
              <SelectField label="Drinking" value={form.drinking} onChange={v => set('drinking', v)} options={[
                { v: 'never', l: '🚫 Never' }, { v: 'socially', l: '🥂 Socially' }, { v: 'regularly', l: 'Regularly' },
              ]} />
              <SelectField label="Guest Frequency" value={form.guest_frequency} onChange={v => set('guest_frequency', v)} options={[
                { v: 'never', l: 'Never' }, { v: 'rarely', l: 'Rarely' },
                { v: 'sometimes', l: 'Sometimes' }, { v: 'frequently', l: 'Frequently' },
              ]} />
              <SelectField label="Cooking Frequency" value={form.cooking_frequency} onChange={v => set('cooking_frequency', v)} options={[
                { v: 'daily', l: 'Daily' }, { v: 'few_times_week', l: 'Few times/week' },
                { v: 'rarely', l: 'Rarely' }, { v: 'never', l: 'Never' },
              ]} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 pt-4 border-t dark:border-gray-700 border-slate-100 dark:border-gray-700">
              <Toggle label="Work from Home" desc="I primarily work from home" value={form.work_from_home} onChange={v => set('work_from_home', v)} />
              <Toggle label="Pet Friendly" desc="OK with roommate having pets" value={form.pet_friendly} onChange={v => set('pet_friendly', v)} />
              <Toggle label="I Have Pets" value={form.has_pets} onChange={v => set('has_pets', v)} />
            </div>
            {form.has_pets && (
              <div className="mt-3">
                <label className={labelCls}>Pet type</label>
                <input className={inputCls} value={form.pet_type} onChange={e => set('pet_type', e.target.value)} placeholder="Dog, Cat, etc." />
              </div>
            )}
          </div>

          {/* ── Personality & Traits ─────────────────────────── */}
          <div className={sectionCls}>
            <h2 className={sectionTitle}><Users size={16} className="text-indigo-500" /> Personality & Traits</h2>
            <div className="mb-5">
              <label className={labelCls}>Personality Type</label>
              <div className="flex gap-3 flex-wrap">
                {(['introvert', 'ambivert', 'extrovert'] as const).map(p => (
                  <button key={p} type="button" onClick={() => set('personality_type', p)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all border dark:border-gray-700 ${form.personality_type === p ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-200 dark:shadow-indigo-900' : 'border-slate-200 dark:border-gray-600 text-slate-600 dark:text-slate-300 hover:border-indigo-400'}`}>
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-5">
              <RangeField label="Cleanliness Level" value={form.cleanliness_level}
                onChange={v => set('cleanliness_level', v)}
                labels={['Relaxed', '', 'Moderate', '', 'Spotless']} />
              <RangeField label="Social Level" value={form.social_level}
                onChange={v => set('social_level', v)}
                labels={['Very Private', '', 'Balanced', '', 'Very Social']} />
              <RangeField label="Noise Tolerance" value={form.noise_tolerance}
                onChange={v => set('noise_tolerance', v)}
                labels={['Quiet', '', 'Moderate', '', 'Anything goes']} />
            </div>
          </div>

          {/* ── Interests & Languages ─────────────────────────── */}
          <div className={sectionCls}>
            <h2 className={sectionTitle}><Heart size={16} className="text-indigo-500" /> Interests & Languages</h2>
            <div className="space-y-4">
              <TagInput label="Interests" values={form.interests} onChange={v => set('interests', v)}
                placeholder="coding, cricket, music…" />
              <TagInput label="Languages Spoken" values={form.languages} onChange={v => set('languages', v)}
                placeholder="English, Hindi, Punjabi…" />
            </div>
          </div>

        </div>{/* end space-y-4 */}

        {/* Bottom Save button (secondary — for convenience after scrolling) */}
        <div className="mt-6 flex gap-3">
          <button type="button" onClick={() => navigate(-1)}
            className="flex-1 py-3 rounded-xl border dark:border-gray-700 border-slate-200 dark:border-gray-600 text-slate-600 dark:text-slate-300 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-900/30 dark:bg-slate-900/30 dark:hover:bg-gray-700 transition-colors">
            Cancel
          </button>
          <button type="button" onClick={handleSave} disabled={saving}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-sm font-semibold shadow-lg shadow-indigo-500/30 transition-all disabled:opacity-60 flex items-center justify-center gap-2">
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {saving ? 'Saving…' : 'Save Profile'}
          </button>
        </div>

      </div>
    </motion.div>
  );
};

export default EditRentMateProfile;
