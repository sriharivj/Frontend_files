import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpenText, Compass, Scale, Sparkles } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { RiskBadge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { firService } from '../services/firService';
import { buildFallbackIpcSection, getRiskMeta, parseIpcSections } from '../utils/ipcHelpers';
import type { FirAnalysisResult, IPCSection } from '../types/fir';

export const FirSummaryPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const analysis = (location.state as { analysis?: FirAnalysisResult } | null)?.analysis;

  const [ipcDetails, setIpcDetails] = useState<IPCSection[]>([]);
  const [loadingIpc, setLoadingIpc] = useState(false);

  useEffect(() => {
    if (!analysis) {
      navigate('/dashboard', { replace: true });
      return;
    }

    const sections = parseIpcSections(analysis.ipc_sections);
    if (sections.length === 0) {
      setIpcDetails([]);
      return;
    }

    let cancelled = false;
    setLoadingIpc(true);
    firService
      .getIpcDetails(sections)
      .then((res) => {
        if (cancelled) return;
        if (res.length > 0) {
          setIpcDetails(res);
        } else {
          setIpcDetails(sections.map(buildFallbackIpcSection));
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingIpc(false);
      });

    return () => {
      cancelled = true;
    };
  }, [analysis, navigate]);

  if (!analysis) return null;

  const riskMeta = getRiskMeta(analysis.risk_level);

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
            <h1 className="text-2xl font-bold text-slate-900">FIR Analysis Summary</h1>
            <p className="text-sm text-slate-500">
              {analysis.fir_number || analysis.file_name || 'Structured Case Overview'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button
            variant="outline"
            onClick={() => navigate('/what-next', { state: { analysis } })}
          >
            <Compass className="h-4 w-4" />
            What Should I Do Next?
          </Button>
          <Button onClick={() => navigate('/user-understanding', { state: { analysis } })}>
            <BookOpenText className="h-4 w-4" />
            User Understanding
          </Button>
        </div>
      </div>

      {/* Overview + Risk Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-base font-bold text-slate-900 mb-4">Case Overview</h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs font-medium text-slate-500">Case Type</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">{analysis.case_type || 'N/A'}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Sections Involved</dt>
              <dd className="mt-0.5 font-semibold text-[#3F51B5]">{analysis.ipc_sections || 'None detected'}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Accused Name</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">{analysis.accused_name || 'Not specified'}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Police Station</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">{analysis.police_station || 'N/A'}</dd>
            </div>
          </dl>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">Case Seriousness &amp; Bail</h2>
            <RiskBadge riskLevel={analysis.risk_level} />
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1.5">
                <span>Severity Indicator</span>
                <span>{riskMeta.percentage}%</span>
              </div>
              <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${riskMeta.barClass}`}
                  style={{ width: `${riskMeta.percentage}%` }}
                />
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-4 py-3 flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600">Estimated Bail Status</span>
              <span className={`text-sm font-bold ${riskMeta.textClass}`}>{riskMeta.bailStatus}</span>
            </div>
          </div>
        </Card>
      </div>

      {/* AI Summary & Suggestions */}
      {(analysis.ai_summary || analysis.ai_suggestions) && (
        <Card className="border-indigo-200 bg-indigo-50/40">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="h-5 w-5 text-[#3F51B5]" />
            <h2 className="text-base font-bold text-slate-900">AI Insights</h2>
          </div>
          {analysis.ai_summary && (
            <p className="text-sm text-slate-700 leading-relaxed">{analysis.ai_summary}</p>
          )}
          {analysis.ai_suggestions && (
            <div className="mt-3 rounded-xl bg-white border border-indigo-100 p-3.5 text-sm text-slate-700">
              <span className="font-semibold text-[#3F51B5]">Suggested Next Step: </span>
              {analysis.ai_suggestions}
            </div>
          )}
        </Card>
      )}

      {/* IPC Sections Breakdown */}
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <Scale className="h-5 w-5 text-[#3F51B5]" />
          <h2 className="text-base font-bold text-slate-900">IPC Sections Breakdown</h2>
        </div>

        {loadingIpc ? (
          <div className="space-y-3">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : ipcDetails.length === 0 ? (
          <p className="text-sm text-slate-500">No IPC sections were detected in this FIR.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ipcDetails.map((sec) => (
              <div
                key={sec.section_number}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#3F51B5]">
                    IPC Section {sec.section_number}
                  </span>
                  <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                    Severity {sec.severity_level}/5
                  </span>
                </div>
                {sec.section_name && (
                  <p className="text-xs font-semibold text-slate-800">{sec.section_name}</p>
                )}
                <p className="text-xs text-slate-600 leading-relaxed">{sec.description}</p>
                <p className="text-xs text-slate-700">
                  <span className="font-semibold">Punishment:</span> {sec.punishment}
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
