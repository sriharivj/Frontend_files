import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { firService } from '../services/firService';
import { extractErrorMessage } from '../services/apiClient';
import { useAuth } from '../store/AuthContext';

const steps = [
  { label: 'Uploading FIR Document', targetProgress: 25 },
  { label: 'Detecting Legal & IPC Sections', targetProgress: 50 },
  { label: 'Evaluating Case Severity & Bail Status', targetProgress: 75 },
  { label: 'Generating Plain-Language Summary', targetProgress: 100 },
];

export const AnalyzingFirPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { userEmail } = useAuth();

  const file = (location.state as { file?: File } | null)?.file;

  const [progress, setProgress] = useState(15);
  const [error, setError] = useState('');

  const runAnalysis = useCallback(async () => {
    if (!file) {
      navigate('/upload-fir', { replace: true });
      return;
    }

    setError('');
    setProgress(25);

    const stepTimer = setInterval(() => {
      setProgress((prev) => (prev < 85 ? prev + 15 : prev));
    }, 900);

    try {
      const response = await firService.analyzeFirImage(file, userEmail || 'guest@example.com');
      clearInterval(stepTimer);
      setProgress(100);

      const result = response.analysis_result;
      setTimeout(() => {
        navigate('/fir-summary', {
          replace: true,
          state: {
            analysis: {
              fir_number: result?.fir_number || file.name,
              police_station: result?.police_station || 'Detected Police Station',
              case_type: result?.case_type || 'Criminal IPC',
              accused_name: result?.accused_name || 'Individual',
              risk_level: result?.risk_level || 'Medium',
              ipc_sections: result?.ipc_sections || '',
              ai_summary: result?.ai_summary,
              ai_suggestions: result?.ai_suggestions,
              file_name: file.name,
            },
          },
        });
      }, 450);
    } catch (err) {
      clearInterval(stepTimer);
      setError(extractErrorMessage(err, 'Failed to analyze FIR document. Please try again.'));
    }
  }, [file, navigate, userEmail]);

  useEffect(() => {
    runAnalysis();
  }, [runAnalysis]);

  return (
    <div className="max-w-xl mx-auto py-8 animate-fade-in">
      <Card className="p-6 sm:p-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Analyzing Your FIR</h1>
          <p className="mt-1 text-sm text-slate-500">
            {file ? file.name : 'Processing document...'}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-xs font-semibold text-slate-600 mb-2">
            <span>Progress</span>
            <span>{progress}%</span>
          </div>
          <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#3F51B5] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Step Checklist */}
        <div className="space-y-3">
          {steps.map((step, idx) => {
            const done = progress >= step.targetProgress;
            const active = !done && progress >= (idx === 0 ? 0 : steps[idx - 1].targetProgress);
            return (
              <div
                key={step.label}
                className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm ${
                  done
                    ? 'border-emerald-200 bg-emerald-50/60 text-emerald-900'
                    : active
                    ? 'border-indigo-200 bg-indigo-50/60 text-indigo-900'
                    : 'border-slate-200 bg-white text-slate-500'
                }`}
              >
                {done ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                ) : active ? (
                  <Loader2 className="h-5 w-5 text-[#3F51B5] animate-spin shrink-0" />
                ) : (
                  <div className="h-5 w-5 rounded-full border-2 border-slate-300 shrink-0" />
                )}
                <span className="font-medium">{step.label}</span>
              </div>
            );
          })}
        </div>

        {error && (
          <div className="mt-6 space-y-4">
            <div className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-start gap-2.5 text-sm text-red-700">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => navigate('/upload-fir')}>
                Back to Upload
              </Button>
              <Button onClick={runAnalysis}>Retry Analysis</Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};
