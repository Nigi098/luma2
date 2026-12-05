import React, { useState } from 'react';
import { Copy, Check, HeartHandshake, ShieldAlert } from 'lucide-react';

const ACCOUNT_NUMBER = '003111332674001';
const PRESET_AMOUNTS = [250, 500, 1000, 2500, 5000];

export const DonationView: React.FC<{ onBackHome: () => void }> = ({ onBackHome }) => {
  const [copied, setCopied] = useState(false);
  const [amountEtb, setAmountEtb] = useState<number>(1000);
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [donorAlias, setDonorAlias] = useState('');
  const [transactionReference, setTransactionReference] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ id: string; status: string; notice: string } | null>(null);
  const [error, setError] = useState('');

  const handleCopy = () => {
    navigator.clipboard.writeText(ACCOUNT_NUMBER);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/donations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amountEtb,
          isAnonymous,
          donorAlias,
          transactionReference,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Could not submit donation.');
      } else {
        setResult({
          id: json.donation.id,
          status: json.donation.status,
          notice: json.notice,
        });
        setTransactionReference('');
      }
    } catch {
      setError('Network error submitting donation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <div className="bg-white p-8 rounded-3xl border border-pink-100 shadow-sm space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-pink-50 text-[#BE185D]">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[#1F2937]">Support Survivor Protection</h1>
              <p className="text-sm text-[#64748B]">
                Contributions support emergency shelter, medical care, legal aid, child protection, and economic empowerment.
              </p>
            </div>
          </div>
          <button
            onClick={onBackHome}
            className="px-4 py-2 rounded-xl border border-pink-200 text-sm font-medium hover:bg-pink-50"
          >
            Back
          </button>
        </div>

        <div className="p-5 rounded-2xl bg-[#FCE7F3]/60 border border-pink-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#9D174D]">
              Designated Donation Account
            </p>
            <p className="text-2xl font-mono font-bold text-[#1F2937] mt-1">{ACCOUNT_NUMBER}</p>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#BE185D] text-white text-sm font-semibold hover:bg-[#9D174D]"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied' : 'Copy Account Number'}
          </button>
        </div>

        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <p>
            Submitting a transaction reference records your donation as <strong>pending_verification</strong>.
            Donations are marked verified only after authorized financial reconciliation.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-[#1F2937] mb-2">
              Select Amount (ETB)
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {PRESET_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setAmountEtb(amt)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold border transition ${
                    amountEtb === amt
                      ? 'bg-[#BE185D] text-white border-[#BE185D]'
                      : 'bg-white text-[#1F2937] border-pink-200 hover:bg-pink-50'
                  }`}
                >
                  {amt.toLocaleString()} ETB
                </button>
              ))}
            </div>
            <input
              type="number"
              min={1}
              value={amountEtb}
              onChange={(e) => setAmountEtb(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-xl border border-pink-200 text-sm"
              placeholder="Custom amount in ETB"
              required
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              id="anon-donation"
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="rounded border-pink-300 text-[#BE185D]"
            />
            <label htmlFor="anon-donation" className="text-sm text-[#1F2937]">
              Keep my donation anonymous
            </label>
          </div>

          {!isAnonymous && (
            <div>
              <label className="block text-sm font-medium text-[#1F2937] mb-1">
                Display Name (Optional)
              </label>
              <input
                type="text"
                value={donorAlias}
                onChange={(e) => setDonorAlias(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-pink-200 text-sm"
                placeholder="Your name or organization"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-[#1F2937] mb-1">
              Bank Transaction Reference
            </label>
            <input
              type="text"
              value={transactionReference}
              onChange={(e) => setTransactionReference(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-pink-200 text-sm"
              placeholder="e.g. FT2634000491"
              required
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          {result && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
              <p className="font-semibold">Recorded ({result.id}) — Status: {result.status}</p>
              <p className="text-xs mt-1">{result.notice}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-2xl bg-[#BE185D] text-white font-semibold hover:bg-[#9D174D] transition"
          >
            {submitting ? 'Submitting...' : 'Submit Donation Reference'}
          </button>
        </form>
      </div>
    </div>
  );
};
