import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Eye, Download, Trash2, RefreshCw, History as HistoryIcon, AlertCircle } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { RiskBadge, StatusBadge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { firService } from '../services/firService';
import { extractErrorMessage } from '../services/apiClient';
import { exportHistoryItemPdf } from '../utils/pdfExport';
import { useAuth } from '../store/AuthContext';
import { useToast } from '../store/ToastContext';
import type { HistoryItem } from '../types/fir';

export const HistoryPage: React.FC = () => {
  const { userEmail, isGuest } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('All');
  const [deleteTarget, setDeleteTarget] = useState<HistoryItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadHistory = useCallback(async () => {
    if (isGuest || !userEmail) {
      setItems([]);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await firService.getHistory(userEmail);
      setItems(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load FIR history.'));
    } finally {
      setLoading(false);
    }
  }, [isGuest, userEmail]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchesRisk =
        riskFilter === 'All' || (item.risk_level || '').toLowerCase() === riskFilter.toLowerCase();
      if (!matchesRisk) return false;
      if (!q) return true;
      return (
        (item.fir_number || '').toLowerCase().includes(q) ||
        (item.file_name || '').toLowerCase().includes(q) ||
        (item.police_station || '').toLowerCase().includes(q) ||
        (item.case_type || '').toLowerCase().includes(q) ||
        (item.ipc_sections || '').toLowerCase().includes(q)
      );
    });
  }, [items, search, riskFilter]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await firService.deleteHistory(deleteTarget.id);
      setItems((prev) => prev.filter((i) => i.id !== deleteTarget.id));
      showToast('History record deleted.', 'success');
      setDeleteTarget(null);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to delete record.'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleView = (item: HistoryItem) => {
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My FIR History</h1>
          <p className="text-sm text-slate-500">Review, export, or manage your previously analyzed FIRs.</p>
        </div>
        {!isGuest && (
          <Button variant="outline" size="sm" onClick={loadHistory} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        )}
      </div>

      {isGuest ? (
        <Card className="p-10 text-center">
          <HistoryIcon className="mx-auto h-12 w-12 text-slate-300" />
          <h2 className="mt-3 text-lg font-bold text-slate-900">Sign in to view FIR History</h2>
          <p className="mt-1 text-sm text-slate-500">
            Guest sessions do not store personal FIR history. Sign in with your account to access saved records.
          </p>
          <div className="mt-5">
            <Button onClick={() => navigate('/login')}>Go to Login</Button>
          </div>
        </Card>
      ) : (
        <>
          {/* Search & Filter */}
          <Card className="p-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by FIR number, police station, case type, or IPC..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2 text-sm focus:border-[#3F51B5] focus:outline-none focus:ring-2 focus:ring-[#3F51B5]/20"
                />
              </div>
              <select
                value={riskFilter}
                onChange={(e) => setRiskFilter(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 focus:border-[#3F51B5] focus:outline-none"
                aria-label="Filter by risk level"
              >
                <option value="All">All Risk Levels</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </Card>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          ) : error ? (
            <Card className="border-red-200 bg-red-50 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 text-sm text-red-700">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <span>{error}</span>
              </div>
              <Button variant="outline" size="sm" onClick={loadHistory}>
                Retry
              </Button>
            </Card>
          ) : filtered.length === 0 ? (
            <Card className="p-10 text-center">
              <HistoryIcon className="mx-auto h-12 w-12 text-slate-300" />
              <h3 className="mt-3 text-base font-semibold text-slate-800">No matching FIR records</h3>
              <p className="mt-1 text-xs text-slate-500">
                {items.length === 0 ? 'Upload an FIR to get started.' : 'Try adjusting your search or filter.'}
              </p>
            </Card>
          ) : (
            <div className="space-y-3">
              {filtered.map((item) => (
                <Card key={item.id} className="p-4 sm:p-5">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900 truncate">
                          {item.fir_number || item.file_name || `FIR #${item.id}`}
                        </h3>
                        <RiskBadge riskLevel={item.risk_level} />
                        <StatusBadge status={item.status} />
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600">
                        {item.police_station} &bull; {item.case_type}
                        {item.ipc_sections ? ` • IPC: ${item.ipc_sections}` : ''}
                      </p>
                      <p className="text-xs text-slate-400">
                        Date: {item.uploaded_date || (item.created_at ? item.created_at.slice(0, 10) : 'N/A')}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Button variant="secondary" size="sm" onClick={() => handleView(item)}>
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          exportHistoryItemPdf(item);
                          showToast('PDF downloaded!', 'success');
                        }}
                      >
                        <Download className="h-3.5 w-3.5" />
                        PDF
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteTarget(item)}
                        className="text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete FIR Record?"
        description={`Are you sure you want to delete "${
          deleteTarget?.fir_number || deleteTarget?.file_name || 'this record'
        }"? This cannot be undone.`}
        confirmLabel="Delete"
        danger
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
