import { apiClient } from './apiClient';
import type {
  GeneralResponse,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  ResetPasswordRequest,
  SendOtpRequest,
  UserProfile,
  VerifyOtpRequest,
} from '../types/fir';

export const authService = {
  async login(payload: LoginRequest): Promise<LoginResponse> {
    const { data } = await apiClient.post<LoginResponse>('login/', payload);
    return data;
  },

  async sendEmailOtp(payload: SendOtpRequest): Promise<GeneralResponse> {
    const { data } = await apiClient.post<GeneralResponse>('send-email-otp/', payload);
    return data;
  },

  async verifyEmailOtp(payload: VerifyOtpRequest): Promise<GeneralResponse> {
    const { data } = await apiClient.post<GeneralResponse>('verify-email-otp/', payload);
    return data;
  },

  async register(payload: RegisterRequest): Promise<GeneralResponse> {
    const { data } = await apiClient.post<GeneralResponse>('register/', payload);
    return data;
  },

  async forgotPasswordSendOtp(payload: SendOtpRequest): Promise<GeneralResponse> {
    const { data } = await apiClient.post<GeneralResponse>('forgot-password/send-otp/', payload);
    return data;
  },

  async forgotPasswordVerifyOtp(payload: VerifyOtpRequest): Promise<GeneralResponse> {
    const { data } = await apiClient.post<GeneralResponse>('forgot-password/verify-otp/', payload);
    return data;
  },

  async resetPassword(payload: ResetPasswordRequest): Promise<GeneralResponse> {
    const { data } = await apiClient.post<GeneralResponse>('forgot-password/reset/', payload);
    return data;
  },

  async getProfile(email: string): Promise<UserProfile> {
    const { data } = await apiClient.get<UserProfile>('profile/', {
      params: { email },
    });
    return data;
  },

  async saveProfile(params: {
    email: string;
    fullName: string;
    phoneNumber: string;
    profilePhoto?: File | null;
  }): Promise<{ message: string; data: UserProfile }> {
    const formData = new FormData();
    formData.append('email', params.email);
    formData.append('full_name', params.fullName);
    formData.append('phone_number', params.phoneNumber);
    if (params.profilePhoto) {
      formData.append('profile_photo', params.profilePhoto);
    }

    const { data } = await apiClient.post<{ message: string; data: UserProfile }>('profile/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
};
