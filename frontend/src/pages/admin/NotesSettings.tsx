import React, { useEffect, useState } from 'react';
import { IndianRupee, Save, AlertTriangle, CheckCircle, Loader2, Info } from 'lucide-react';
import { notesAdminApi } from '../../services/notesApi';

const NotesSettings: React.FC = () => {
  const [priceInPaise, setPriceInPaise] = useState<number | null>(null);
  const [inputRs, setInputRs]           = useState('');
  const [loading, setLoading]           = useState(true);
  const [saving, setSaving]             = useState(false);
  const [toast, setToast]               = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const showToast = (type: 'success' | 'error', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    notesAdminApi.getSettings()
      .then(({ notes_download_price_paise }) => {
        setPriceInPaise(notes_download_price_paise);
        setInputRs((notes_download_price_paise / 100).toFixed(0));
      })
      .catch(() => showToast('error', 'Failed to load settings'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const rs = parseFloat(inputRs);
    if (isNaN(rs) || rs < 0) { showToast('error', 'Enter a valid price (≥ 0)'); return; }
    const paise = Math.round(rs * 100);
    setSaving(true);
    try {
      await notesAdminApi.updateSettings(paise);
      setPriceInPaise(paise);
      showToast('success', `Price updated to ₹${rs.toFixed(0)}`);
    } catch (err: any) {
      showToast('error', err?.response?.data?.message || 'Failed to save');
    } finally { setSaving(false); }
  };

  return (
    <div className="max-w-xl space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
          <IndianRupee className="w-6 h-6 text-teal-600"/> Notes Pricing
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Set the flat download price for all Handwritten Notes
        </p>
      </div>

      {/* Toast */}
      {toast && (
        <div className={`flex items-center gap-3 px-5 py-3 rounded-xl text-sm font-medium ${toast.type === 'success' ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300' : 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300'}`}>
          {toast.type === 'success' ? <CheckCircle className="w-4 h-4 flex-shrink-0"/> : <AlertTriangle className="w-4 h-4 flex-shrink-0"/>}
          {toast.msg}
        </div>
      )}

      {/* Settings card */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow border border-gray-100 dark:border-gray-700 p-8">
        {loading ? (
          <div className="flex items-center gap-3 text-gray-400">
            <Loader2 className="w-5 h-5 animate-spin"/> Loading current settings…
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-6">
            {/* Current value display */}
            {priceInPaise !== null && (
              <div className="text-center py-6 bg-gradient-to-br from-teal-50 to-emerald-50 dark:from-teal-900/20 dark:to-emerald-900/20 rounded-xl border border-teal-100 dark:border-teal-800">
                <p className="text-sm text-teal-600 dark:text-teal-400 font-medium mb-1">Current Download Price</p>
                <p className="text-5xl font-bold text-teal-700 dark:text-teal-300">
                  ₹{(priceInPaise / 100).toFixed(0)}
                </p>
                <p className="text-xs text-gray-400 mt-1">{priceInPaise} paise</p>
              </div>
            )}

            {/* Input */}
            <div>
              <label htmlFor="notes-price-input" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                New Price (₹)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 font-semibold text-lg">₹</span>
                <input
                  id="notes-price-input"
                  type="number"
                  min="0"
                  step="1"
                  value={inputRs}
                  onChange={e => setInputRs(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-100 text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="49"
                />
              </div>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1.5">
                Enter whole rupees (e.g. 49). Stored internally as paise (×100).
              </p>
            </div>

            {/* Warning */}
            <div className="flex items-start gap-3 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-100 dark:border-amber-800">
              <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5"/>
              <p className="text-sm text-amber-700 dark:text-amber-300">
                <span className="font-semibold">Heads up:</span> Changing this price affects future Razorpay QR codes only.
                Existing purchase records in <code className="bg-amber-100 dark:bg-amber-900/40 px-1 rounded text-xs">note_purchases</code> are not modified.
              </p>
            </div>

            {/* Info */}
            <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800">
              <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5"/>
              <p className="text-sm text-blue-700 dark:text-blue-300">
                This is a <span className="font-semibold">flat global price</span> — all notes share the same download price. Individual per-note pricing is not supported.
              </p>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 py-3 px-6 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-semibold transition-colors disabled:opacity-60"
            >
              {saving ? <Loader2 className="w-5 h-5 animate-spin"/> : <Save className="w-5 h-5"/>}
              {saving ? 'Saving…' : 'Save Price'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default NotesSettings;
