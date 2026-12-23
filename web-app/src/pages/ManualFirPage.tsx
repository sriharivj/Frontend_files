import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Info } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { firService } from '../services/firService';
import { extractErrorMessage } from '../services/apiClient';
import { useAuth } from '../store/AuthContext';
import { useToast } from '../store/ToastContext';

export const ManualFirPage: React.FC = () => {
  const navigate = useNavigate();
  const { userEmail } = useAuth();
  const { showToast } = useToast();

  const [firNumber, setFirNumber] = useState('');
  const [policeStation, setPoliceStation] = useState('');
  const [dateOfFir, setDateOfFir] = useState('');
  const [caseType, setCaseType] = useState('');
  const [ipcSections, setIpcSections] = useState<string[]>(['']);
  const [accusedName, setAccusedName] = useState('');
  const [caseDescription, setCaseDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const addSectionField = () => setIpcSections((prev) => [...prev, '']);

  const updateSectionField = (idx: number, val: string) => {
    setIpcSections((prev) => prev.map((item, i) => (i === idx ? val : item)));
  };

  const removeSectionField = (idx: number) => {
    setIpcSections((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const combinedSections = ipcSections
      .map((s) => s.trim())
      .filter(Boolean)
      .join(', ');

    if (
      !firNumber.trim() ||
      !policeStation.trim() ||
      !dateOfFir ||
      !caseType.trim() ||
      !combinedSections ||
      !accusedName.trim() ||
      !caseDescription.trim()
    ) {
      setError('Please fill in all required FIR fields.');
      return;
    }

    setLoading(true);
    try {
      const response = await firService.createManualFir({
        fir_number: firNumber.trim(),
        police_station: policeStation.trim(),
        date_of_fir: dateOfFir,
        case_type: caseType.trim(),
        ipc_sections: combinedSections,
        accused_name: accusedName.trim(),
        case_description: caseDescription.trim(),
        user_email: userEmail || 'unknown',
      });

      const result = response.analysis_result;
      showToast('Manual FIR saved & analyzed!', 'success');

      navigate('/fir-summary', {
        replace: true,
        state: {
          analysis: {
            fir_number: result?.fir_number || firNumber.trim(),
            police_station: result?.police_station || policeStation.trim(),
            case_type: result?.case_type || caseType.trim(),
            accused_name: result?.accused_name || accusedName.trim(),
            risk_level: result?.risk_level || 'Medium',
            ipc_sections: result?.ipc_sections || combinedSections,
            ai_summary: result?.ai_summary,
            ai_suggestions: result?.ai_suggestions,
            date_of_fir: dateOfFir,
            case_description: caseDescription.trim(),
            file_name: `Manual FIR ${firNumber.trim()}`,
          },
        },
      });
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to submit manual FIR.');
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto animate-fade-in">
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
          <h1 className="text-2xl font-bold text-slate-900">Manual FIR Entry</h1>
          <p className="text-sm text-slate-500">Enter your FIR details directly for structured analysis.</p>
        </div>
      </div>

      <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-4 flex items-start gap-3">
        <Info className="h-5 w-5 text-[#3F51B5] shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-indigo-900">
          Enter the exact details printed on your FIR copy. You can add multiple IPC sections using the button below.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="FIR Number"
              placeholder="e.g., 123/2025"
              value={firNumber}
              onChange={(e) => setFirNumber(e.target.value)}
            />
            <Input
              label="Police Station"
              placeholder="e.g., Central Police Station"
              value={policeStation}
              onChange={(e) => setPoliceStation(e.target.value)}
            />
            <Input
              label="Date of Filing"
              type="date"
              value={dateOfFir}
              onChange={(e) => setDateOfFir(e.target.value)}
            />
            <Input
              label="Case Type"
              placeholder="e.g., Theft, Criminal IPC, Fraud"
              value={caseType}
              onChange={(e) => setCaseType(e.target.value)}
            />
          </div>

          <Input
            label="Accused Name"
            placeholder="Name of accused person(s)"
            value={accusedName}
            onChange={(e) => setAccusedName(e.target.value)}
          />

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-slate-700">IPC Sections</label>
              <Button type="button" variant="secondary" size="sm" onClick={addSectionField}>
                <Plus className="h-3.5 w-3.5" />
                Add Another Section
              </Button>
            </div>
            <div className="space-y-2">
              {ipcSections.map((sec, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Input
                    placeholder={`IPC Section ${idx + 1} (e.g., 323, 420)`}
                    value={sec}
                    onChange={(e) => updateSectionField(idx, e.target.value)}
                  />
                  {ipcSections.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSectionField(idx)}
                      className="rounded-xl p-2.5 text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                      aria-label="Remove section"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="case-description" className="block text-sm font-medium text-slate-700 mb-1.5">
              Case Description
            </label>
            <textarea
              id="case-description"
              rows={4}
              placeholder="Describe the incident or allegations mentioned in the FIR..."
              value={caseDescription}
              onChange={(e) => setCaseDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#3F51B5] focus:outline-none focus:ring-2 focus:ring-[#3F51B5]/20"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => navigate('/upload-fir')}>
              Cancel
            </Button>
            <Button type="submit" size="lg" loading={loading}>
              Submit &amp; Analyze FIR
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
