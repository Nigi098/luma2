import React, { useState } from 'react';
import { Landmark, Calculator, ShieldCheck, ExternalLink } from 'lucide-react';

export const EnatBankView: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [goalAmount, setGoalAmount] = useState(15000);
  const [monthlySave, setMonthlySave] = useState(1500);

  const [loanPrincipal, setLoanPrincipal] = useState(25000);
  const [annualRate, setAnnualRate] = useState(12);
  const [months, setMonths] = useState(12);

  const monthsToGoal = monthlySave > 0 ? Math.ceil(goalAmount / monthlySave) : 0;

  const monthlyRate = annualRate / 100 / 12;
  const monthlyPayment =
    monthlyRate > 0 && months > 0
      ? (loanPrincipal * monthlyRate * Math.pow(1 + monthlyRate, months)) /
        (Math.pow(1 + monthlyRate, months) - 1)
      : months > 0
        ? loanPrincipal / months
        : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="bg-white p-6 rounded-3xl border border-pink-100 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-pink-50 text-[#BE185D]">
            <Landmark className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#1F2937]">Enat Bank — Financial Empowerment</h1>
            <p className="text-sm text-[#64748B]">
              Women-focused savings, entrepreneurship support, and financial independence resources.
            </p>
          </div>
        </div>
        <button
          onClick={onBack}
          className="px-4 py-2 rounded-xl border border-pink-200 text-sm font-medium hover:bg-pink-50"
        >
          Back to Dashboard
        </button>
      </div>

      <div className="p-4 rounded-2xl bg-pink-50 border border-pink-200 text-xs text-[#9D174D] flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
        <p>
          Your privacy is protected: TenaCycle never shares survivor identities or incident reports with any financial
          institution. All calculations run locally in your browser.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Savings Goal Calculator */}
        <div className="bg-white p-6 rounded-3xl border border-pink-100 space-y-4">
          <h2 className="font-bold text-[#1F2937] flex items-center gap-2">
            <Calculator className="w-4 h-4 text-[#BE185D]" /> Emergency Savings Goal Calculator
          </h2>
          <div>
            <label className="block text-xs font-medium text-[#64748B] mb-1">
              Target Savings (ETB)
            </label>
            <input
              type="number"
              min={100}
              value={goalAmount}
              onChange={(e) => setGoalAmount(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-pink-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#64748B] mb-1">
              Monthly Contribution (ETB)
            </label>
            <input
              type="number"
              min={50}
              value={monthlySave}
              onChange={(e) => setMonthlySave(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-pink-200 text-sm"
            />
          </div>
          <div className="p-4 rounded-2xl bg-[#FCE7F3]/50">
            <p className="text-xs text-[#64748B]">Estimated Time to Goal</p>
            <p className="text-2xl font-bold text-[#BE185D]">{monthsToGoal} months</p>
          </div>
        </div>

        {/* Loan Repayment Estimator */}
        <div className="bg-white p-6 rounded-3xl border border-pink-100 space-y-4">
          <h2 className="font-bold text-[#1F2937] flex items-center gap-2">
            <Calculator className="w-4 h-4 text-[#BE185D]" /> Loan Repayment Estimator
          </h2>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs text-[#64748B] mb-1">Amount (ETB)</label>
              <input
                type="number"
                value={loanPrincipal}
                onChange={(e) => setLoanPrincipal(Number(e.target.value))}
                className="w-full px-2.5 py-2 rounded-xl border border-pink-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-[#64748B] mb-1">Rate (%/yr)</label>
              <input
                type="number"
                value={annualRate}
                onChange={(e) => setAnnualRate(Number(e.target.value))}
                className="w-full px-2.5 py-2 rounded-xl border border-pink-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-[#64748B] mb-1">Months</label>
              <input
                type="number"
                value={months}
                onChange={(e) => setMonths(Number(e.target.value))}
                className="w-full px-2.5 py-2 rounded-xl border border-pink-200 text-sm"
              />
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[#FCE7F3]/50">
            <p className="text-xs text-[#64748B]">Estimated Monthly Repayment</p>
            <p className="text-2xl font-bold text-[#BE185D]">
              {Math.round(monthlyPayment).toLocaleString()} ETB / mo
            </p>
            <p className="text-[11px] text-[#64748B] mt-1">
              Illustrative estimate only. Verify official eligibility, rates, and terms directly with Enat Bank.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl border border-pink-100 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-[#1F2937]">Official Enat Bank Information</h3>
          <p className="text-xs text-[#64748B]">
            Explore women&apos;s savings accounts, micro-business financing, and branch locations.
          </p>
        </div>
        <a
          href="https://www.enatbanksc.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#BE185D] text-white text-sm font-semibold hover:bg-[#9D174D]"
        >
          Visit Enat Bank <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
};
