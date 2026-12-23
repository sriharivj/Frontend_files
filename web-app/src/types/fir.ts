export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  email: string;
  user_id?: number;
}

export interface RegisterRequest {
  email: string;
  password: string;
}

export interface SendOtpRequest {
  email: string;
}

export interface VerifyOtpRequest {
  email: string;
  otp: string;
}

export interface ResetPasswordRequest {
  email: string;
  new_password: string;
  confirm_password: string;
}

export interface GeneralResponse {
  message?: string;
  status?: string;
  error?: string;
}

export interface UserProfile {
  email: string;
  full_name: string;
  phone_number: string;
  profile_photo: string | null;
}

export interface FirAnalysisResult {
  id?: number;
  source_type?: 'upload' | 'manual' | 'scan';
  fir_number?: string | null;
  police_station?: string | null;
  case_type: string;
  accused_name: string;
  risk_level: string;
  ipc_sections: string;
  ai_summary?: string;
  ai_suggestions?: string;
  date_of_fir?: string;
  case_description?: string;
  file_name?: string;
  created_at?: string;
}

export interface FirAnalysisResponse {
  message?: string;
  uploaded_document?: {
    id: number;
    document: string;
  };
  analysis_result?: FirAnalysisResult;
  data?: FirAnalysisResult;
}

export interface ManualFirRequest {
  fir_number: string;
  police_station: string;
  date_of_fir: string; // yyyy-MM-dd
  case_type: string;
  ipc_sections: string;
  accused_name: string;
  case_description: string;
  user_email?: string;
}

export interface HistoryItem {
  id: number;
  file_name?: string;
  fir_number?: string;
  police_station: string;
  case_type: string;
  risk_level: string;
  status: string;
  uploaded_date?: string;
  created_at?: string;
  source_type?: string;
  ipc_sections?: string;
  accused_name?: string;
  user_email?: string;
}

export interface IPCSection {
  section_number: string;
  section_name?: string;
  description: string;
  punishment: string;
  bailable_status?: string;
  severity?: string;
  severity_level: number | string;
}

export interface FIRSimpleExplanation {
  id?: number;
  fir_number: string;
  police_station: string;
  fir_date: string;
  accused_name: string;
  complainant_name: string;
  original_fir_text: string;
  simple_explanation: string;
  ipc_explanations: string;
  important_notes: string;
}
