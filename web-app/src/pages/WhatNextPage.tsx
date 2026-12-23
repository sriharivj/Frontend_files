import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, XCircle, FileText, ShieldCheck, Sparkles } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import type { FirAnalysisResult } from '../types/fir';
import { getRiskMeta } from '../utils/ipcHelpers';

export const WhatNextPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const analysis = (location.state as { analysis?: FirAnalysisResult } | null)?.analysis;
  const riskMeta = getRiskMeta(analysis?.risk_level);

  const isHighRisk = riskMeta.label === 'High';

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="rounded-xl p-2 text-slate-500 hover:bg-slate-200/70 transition-colors cursor-pointer"
          aria-label="Go back"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">What Should I Do Next?</h1>
          <p className="text-sm text-slate-500">Practical guidance based on your FIR analysis.</p>
        </div>
      </div>

      <Card className="border-indigo-200 bg-indigo-50/50">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="h-5 w-5 text-[#3F51B5]" />
          <h2 className="text-base font-bold text-slate-900">Suggested Action Plan</h2>
        </div>
        <p className="text-sm text-slate-700 leading-relaxed">
          {analysis?.ai_suggestions ||
            'Obtain a certified copy of the FIR, review the applied IPC sections carefully, and consult a criminal defense lawyer to plan your response.'}
        </p>
      </Card>

      <Card>
        <h2 className="text-base font-bold text-slate-900 mb-2">Can I Apply for Anticipatory Bail?</h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          {isHighRisk
            ? 'Because this case is flagged as High Risk (potentially non-bailable), consult a lawyer immediately to evaluate filing for anticipatory bail under Section 438 CrPC / BNSS.'
            : `Based on the current risk indicator (${riskMeta.bailStatus}), anticipatory bail may not be urgently required, but you should verify each IPC section with legal counsel.`}
        </p>
      </Card>

      <Card>
        <div className="flex items-center gap-2 mb-3">
          <FileText className="h-5 w-5 text-[#3F51B5]" />
          <h2 className="text-base font-bold text-slate-900">Documents to Prepare</h2>
        </div>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-slate-700">
          {[
            'Copy of the FIR',
            'Government ID Proof (Aadhaar / PAN)',
            'Relevant messages, emails, or call records',
            'Witness contact details & alibi proof',
          ].map((doc) => (
            <li key={doc} className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5">
              {doc}
            </li>
          ))}
        </ul>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card className="border-emerald-200">
          <div className="flex items-center gap-2 mb-3 text-emerald-700">
            <CheckCircle2 className="h-5 w-5" />
            <h2 className="text-base font-bold">Do&apos;s</h2>
          </div>
          <ul className="space-y-2 text-sm text-slate-600">
            <li>• Cooperate respectfully with lawful notices.</li>
            <li>• Keep copies of all submitted documents.</li>
            <li>• Consult a qualified advocate early.</li>
          </ul>
        </Card>

        <Card className="border-red-200">
          <div className="flex items-center gap-2 mb-3 text-red-700">
            <XCircle className="h-5 w-5" />
            <h2 className="text-base font-bold">Don&apos;ts</h2>
          </div>
          <ul className="space-y-2 text-sm text-slate-600">
            <li>• Do not ignore police notices or court summons.</li>
            <li>• Do not tamper with evidence or contact witnesses improperly.</li>
            <li>• Do not sign blank papers without reading them.</li>
          </ul>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button onClick={() => navigate('/your-rights')}>
          <ShieldCheck className="h-4 w-4" />
          View Your Legal Rights
        </Button>
      </div>
    </div>
  );
};
