import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  History,
  ShieldCheck,
  Crown,
  FileText,
  ArrowRight,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { RiskBadge, StatusBadge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { useAuth } from '../store/AuthContext';
import { firService } from '../services/firService';
import { extractErrorMessage } from '../services/apiClient';
import type { HistoryItem } from '../types/fir';

export const DashboardPage: React.FC = () => {
  const { userEmail, isGuest, profile } = useAuth();
  const navigate = useNavigate();

  const [recentHistory, setRecentHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchRecent = useCallback(async () => {
    if (isGuest || !userEmail) {
      setRecentHistory([]);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const items = await firService.getHistory(userEmail);
      setRecentHistory(items);
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not load recent FIR analyses.'));
    } finally {
      setLoading(false);
    }
  }, [isGuest, userEmail]);

  useEffect(() => {
    fetchRecent();
  }, [fetchRecent]);

  const greetingName = isGuest ? 'Guest' : profile?.full_name || userEmail?.split('@')[0] || 'User';
  const highRiskCount = recentHistory.filter((i) => i.risk_level?.toLowerCase() === 'high').length;

  const openHistoryItem = (item: HistoryItem) => {
    navigate('/fir-summary', {
      state: {
        analysis: {
          fir_number: item.fir_number || item.file_name,
          police_station: item.police_station,
          case_type: item.case_type,
          accused_name: item.accused_name || 'Not specified',
          risk_level: item.risk_level,
          ipc_sections: item.ipc_sections || '',
          file_name: item.file_name,
          date_of_fir: item.uploaded_date || item.created_at,
        },
      },
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#3F51B5] to-[#303F9F] p-6 sm:p-8 text-white shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-200">FIR Simplified</p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold">Welcome back, {greetingName}!</h1>
            <p className="mt-1.5 text-sm text-indigo-100 max-w-xl">
              Upload an FIR document or enter details manually to get plain-language legal insights and IPC breakdowns.
            </p>
          </div>
          <Button
            variant="secondary"
            size="lg"
            onClick={() => navigate('/upload-fir')}
            className="bg-white text-[#3F51B5] hover:bg-indigo-50 shrink-0"
          >
            <UploadCloud className="h-5 w-5" />
            Upload FIR
          </Button>
        </div>
      </div>

      {/* Quick Actions Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link to="/upload-fir" className="group">
          <Card className="h-full transition-all group-hover:border-[#3F51B5]/50 group-hover:shadow-md">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-[#3F51B5]">
              <UploadCloud className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-semibold text-slate-900">Upload FIR</h3>
            <p className="mt-1 text-xs text-slate-500">Scan image, upload PDF, or enter manually</p>
          </Card>
        </Link>

        <Link to="/history" className="group">
          <Card className="h-full transition-all group-hover:border-[#3F51B5]/50 group-hover:shadow-md">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <History className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-semibold text-slate-900">My FIR History</h3>
            <p className="mt-1 text-xs text-slate-500">View past reports, export PDFs, manage cases</p>
          </Card>
        </Link>

        <Link to="/your-rights" className="group">
          <Card className="h-full transition-all group-hover:border-[#3F51B5]/50 group-hover:shadow-md">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-semibold text-slate-900">Your Rights</h3>
            <p className="mt-1 text-xs text-slate-500">Accused rights, interrogation &amp; arrest rules</p>
          </Card>
        </Link>

        <Link to="/premium" className="group">
          <Card className="h-full bg-[#1A1A2E] border-[#25254D] text-white transition-all group-hover:shadow-md">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#6A5AE0]/25 text-amber-300">
              <Crown className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-semibold">FIR AI Premium</h3>
            <p className="mt-1 text-xs text-slate-300">Ad-free experience &amp; exclusive tools</p>
          </Card>
        </Link>
      </div>

      {/* Live Stats Row for Logged-in Users */}
      {!isGuest && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card>
            <p className="text-xs font-medium text-slate-500">Total FIRs Analyzed</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{loading ? '—' : recentHistory.length}</p>
          </Card>
          <Card>
            <p className="text-xs font-medium text-slate-500">High Risk Cases</p>
            <p className="mt-1 text-2xl font-bold text-red-600">{loading ? '—' : highRiskCount}</p>
          </Card>
          <Card>
            <p className="text-xs font-medium text-slate-500">Account Status</p>
            <p className="mt-1 text-2xl font-bold text-[#3F51B5]">Verified</p>
          </Card>
        </div>
      )}

      {/* Recent Analyses */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Recent Analyses</h2>
            <p className="text-xs text-slate-500">Your latest FIR records from the database</p>
          </div>
          {!isGuest && (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={fetchRecent} disabled={loading}>
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Link to="/history" className="text-xs font-semibold text-[#3F51B5] hover:underline">
                View All
              </Link>
            </div>
          )}
        </div>

        {isGuest ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center">
            <FileText className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-700">Guest Mode Active</p>
            <p className="mt-1 text-xs text-slate-500">
              Sign in with your account to save and view your FIR history across devices.
            </p>
            <div className="mt-4">
              <Button size="sm" onClick={() => navigate('/upload-fir')}>
                Analyze an FIR Now
              </Button>
            </div>
          </div>
        ) : loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
            <Button variant="outline" size="sm" onClick={fetchRecent}>
              Retry
            </Button>
          </div>
        ) : recentHistory.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center">
            <FileText className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-700">No FIRs uploaded yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Upload your first FIR document or enter details manually to see your analysis here.
            </p>
            <div className="mt-4">
              <Button size="sm" onClick={() => navigate('/upload-fir')}>
                Upload First FIR
              </Button>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentHistory.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {item.fir_number || item.file_name || `FIR #${item.id}`}
                    </p>
                    <RiskBadge riskLevel={item.risk_level} />
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="mt-1 text-xs text-slate-500 truncate">
                    {item.police_station} &bull; {item.case_type} &bull;{' '}
                    {item.uploaded_date || (item.created_at ? item.created_at.slice(0, 10) : '')}
                  </p>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => openHistoryItem(item)}
                  className="shrink-0 self-start sm:self-center"
                >
                  View Summary
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
