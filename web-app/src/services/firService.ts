import { apiClient } from './apiClient';
import type {
  FirAnalysisResponse,
  FIRSimpleExplanation,
  HistoryItem,
  IPCSection,
  ManualFirRequest,
} from '../types/fir';

export const firService = {
  async analyzeFirImage(file: File, userEmail: string): Promise<FirAnalysisResponse> {
    const formData = new FormData();
    formData.append('document', file);
    formData.append('user_email', userEmail || 'guest@example.com');

    const { data } = await apiClient.post<FirAnalysisResponse>('analyze-fir-image/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  async predictFromFirImage(file: File): Promise<{ detected_sections: string[]; predictions: IPCSection[] }> {
    const formData = new FormData();
    formData.append('fir_image', file);

    const { data } = await apiClient.post<{ detected_sections: string[]; predictions: IPCSection[] }>(
      'predict-from-fir-image/',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return data;
  },

  async createManualFir(payload: ManualFirRequest): Promise<FirAnalysisResponse> {
    const { data } = await apiClient.post<FirAnalysisResponse>('manual-fir/', payload);
    return data;
  },

  async getHistory(email?: string): Promise<HistoryItem[]> {
    const { data } = await apiClient.get<HistoryItem[]>('fir-history/', {
      params: email ? { email } : undefined,
    });
    return Array.isArray(data) ? data : [];
  },

  async deleteHistory(id: number): Promise<void> {
    await apiClient.delete(`fir-history/${id}/`);
  },

  async getIpcDetails(sections: string[]): Promise<IPCSection[]> {
    try {
      const { data } = await apiClient.post<IPCSection[]>('get-ipc-details/', { sections });
      return Array.isArray(data) ? data : [];
    } catch {
      // Backend endpoint get-ipc-details/ may not be registered; caller falls back to local IPC metadata
      return [];
    }
  },

  async getSimpleExplanation(firNumber: string): Promise<FIRSimpleExplanation | null> {
    try {
      const { data } = await apiClient.get<FIRSimpleExplanation>('fir-simple-explanation/', {
        params: { fir_number: firNumber },
      });
      return data;
    } catch {
      return null;
    }
  },
};
