import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Copy, Download, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useToast } from '../store/ToastContext';
import { getLegalTermsForSections } from '../utils/ipcHelpers';
import { exportUnderstandingPdf } from '../utils/pdfExport';
import type { FirAnalysisResult } from '../types/fir';

export const UserUnderstandingPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const analysis = (location.state as { analysis?: FirAnalysisResult } | null)?.analysis;
  const [activeTab, setActiveTab] = useState<'simple' | 'original'>('simple');

  useEffect(() => {
    if (!analysis) navigate('/dashboard', { replace: true });
  }, [analysis, navigate]);

  if (!analysis) return null;

  const isHighRisk = analysis.risk_level?.toLowerCase() === 'high';
  const legalTerms = getLegalTermsForSections(analysis.ipc_sections);

  const simpleText = [
    `This ${analysis.case_type || 'FIR'} case (${analysis.fir_number || 'Recorded FIR'}) was registered at ${
      analysis.police_station || 'the concerned police station'
    }.`,
    `The accused listed is ${analysis.accused_name || 'not explicitly named'}.`,
    analysis.ipc_sections
      ? `The relevant Indian Penal Code sections involved are: ${analysis.ipc_sections}.`
      : 'No specific IPC sections were automatically extracted.',
    analysis.ai_summary ? `\nSummary: ${analysis.ai_summary}` : '',
    analysis.ai_suggestions ? `\nRecommended Action: ${analysis.ai_suggestions}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  const originalText = [
    `FIR Number: ${analysis.fir_number || 'N/A'}`,
    `Police Station: ${analysis.police_station || 'N/A'}`,
    `Date: ${analysis.date_of_fir || 'N/A'}`,
    `Case Type: ${analysis.case_type || 'N/A'}`,
    `Accused: ${analysis.accused_name || 'N/A'}`,
    `IPC Sections Applied: ${analysis.ipc_sections || 'N/A'}`,
    analysis.case_description ? `\nCase Description:\n${analysis.case_description}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const activeContent = activeTab === 'simple' ? simpleText : originalText;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeContent);
      showToast('Copied to clipboard!', 'success');
    } catch {
      showToast('Could not copy text.', 'error');
    }
  };

  const handleDownloadPdf = () => {
    exportUnderstandingPdf({
      title: activeTab === 'simple' ? 'Plain-Language FIR Explanation' : 'Original FIR Details',
      firNumber: analysis.fir_number || analysis.file_name || 'N/A',
      policeStation: analysis.police_station || 'N/A',
      caseType: analysis.case_type || 'N/A',
      accusedName: analysis.accused_name || 'N/A',
      riskLevel: analysis.risk_level || 'Low',
      ipcSections: analysis.ipc_sections || 'N/A',
      content: activeContent,
    });
    showToast('PDF downloaded!', 'success');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
            <h1 className="text-2xl font-bold text-slate-900">User Understanding</h1>
            <p className="text-sm text-slate-500">Compare original FIR details with plain-language explanations.</p>
          </div>
        </div>

        <div className="flex gap-2.5">
          <Button variant="outline" onClick={handleCopy}>
            <Copy className="h-4 w-4" />
            Copy
          </Button>
          <Button onClick={handleDownloadPdf}>
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </div>

      {/* Status Box */}
      <div
        className={`rounded-2xl border p-4 flex items-center gap-3 ${
          isHighRisk
            ? 'bg-red-50 border-red-200 text-red-900'
            : 'bg-emerald-50 border-emerald-200 text-emerald-900'
        }`}
      >
        {isHighRisk ? (
          <AlertTriangle className="h-5 w-5 text-red-600 shrink-0" />
        ) : (
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
        )}
        <p className="text-sm font-semibold">
          Current Status: {isHighRisk ? 'Critical / Immediate Action Required' : 'Investigation Underway'}
        </p>
      </div>

      {/* Tabs + Content */}
      <Card>
        <div className="inline-flex rounded-xl bg-slate-100 p-1 mb-5">
          <button
            type="button"
            onClick={() => setActiveTab('simple')}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === 'simple' ? 'bg-white text-[#3F51B5] shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            User Understanding
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('original')}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === 'original' ? 'bg-white text-[#3F51B5] shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Original FIR
          </button>
        </div>

        <h2 className="text-lg font-bold text-slate-900 mb-3">
          {activeTab === 'simple' ? 'Plain-Language Explanation' : 'Original FIR Record'}
        </h2>
        <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 text-sm text-slate-700 whitespace-pre-line leading-relaxed">
          {activeContent}
        </div>
      </Card>

      {/* Legal Terms */}
      <Card>
        <h2 className="text-base font-bold text-slate-900 mb-4">Key Legal Terms Explained</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {legalTerms.map((item) => (
            <div key={item.term} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <h3 className="text-sm font-bold text-[#3F51B5]">{item.term}</h3>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">{item.meaning}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
