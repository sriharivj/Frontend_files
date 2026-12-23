import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Crown, CheckCircle2, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useToast } from '../store/ToastContext';

export const PremiumPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleStartPremium = () => {
    showToast('Returning to Dashboard.', 'info');
    navigate('/dashboard');
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="rounded-3xl bg-[#1A1A2E] text-white p-6 sm:p-10 shadow-xl border border-[#25254D]">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white mb-6 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </button>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#6A5AE0]/25 text-amber-400">
              <Crown className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">FIR AI Premium</h1>
              <span className="inline-block mt-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                PREMIUM
              </span>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-2xl bg-[#6A5AE0] p-6 text-center">
          <p className="text-4xl font-extrabold">
            ₹100 <span className="text-base font-medium text-indigo-100">/ Month</span>
          </p>
          <p className="mt-1 text-xs text-indigo-100">Cancel anytime</p>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-[#25254D] p-4 space-y-2">
            <div className="flex items-center gap-2 text-amber-300 font-semibold text-sm">
              <CheckCircle2 className="h-4 w-4" />
              Ad-Free Experience
            </div>
            <p className="text-xs text-slate-300">
              Focus on your case analysis without distractions or interruptions.
            </p>
          </div>
          <div className="rounded-2xl bg-[#25254D] p-4 space-y-2">
            <div className="flex items-center gap-2 text-amber-300 font-semibold text-sm">
              <CheckCircle2 className="h-4 w-4" />
              Exclusive Tools
            </div>
            <p className="text-xs text-slate-300">
              Priority document processing and extended plain-language insights.
            </p>
          </div>
        </div>

        <div className="mt-8">
          <Button
            fullWidth
            size="lg"
            onClick={handleStartPremium}
            className="bg-amber-400 text-slate-950 hover:bg-amber-300"
          >
            Start Premium
          </Button>
          <p className="mt-3 text-center text-[11px] text-slate-400">
            Terms &amp; Conditions apply. UI preview matching the Android Premium screen.
          </p>
        </div>
      </div>
    </div>
  );
};
