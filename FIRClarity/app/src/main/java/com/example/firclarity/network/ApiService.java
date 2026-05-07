package com.example.firclarity.network;

import com.example.firclarity.model.IPCRequest;
import com.example.firclarity.model.IPCSection;
import com.example.firclarity.model.ForgotPasswordRequest;
import com.example.firclarity.model.GeneralResponse;
import com.example.firclarity.model.SendOtpRequest;
import com.example.firclarity.model.RegisterRequest;
import com.example.firclarity.model.VerifyOtpRequest;
import com.example.firclarity.model.ProfileRequest;

import java.util.List;
import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.POST;

public interface ApiService {
    @POST("get-ipc-details/")
    Call<List<IPCSection>> getIPCDetails(@Body IPCRequest request);

    @POST("forgot-password/send-otp/")
    Call<GeneralResponse> forgotPassword(@Body ForgotPasswordRequest request);

    @POST("forgot-password/verify-otp/")
    Call<GeneralResponse> verifyForgotPasswordOtp(@Body com.example.firclarity.model.VerifyOtpRequest request);

    @POST("forgot-password/reset/")
    Call<GeneralResponse> resetPassword(@Body com.example.firclarity.model.ResetPasswordRequest request);

    @POST("send-email-otp/")
    Call<GeneralResponse> sendEmailOtp(@Body SendOtpRequest request);

    @POST("verify-email-otp/")
    Call<GeneralResponse> verifyEmailOtp(@Body VerifyOtpRequest request);

    @POST("register/")
    Call<GeneralResponse> registerUser(@Body RegisterRequest request);

    @retrofit2.http.Multipart
    @POST("profile/")
    Call<GeneralResponse> updateProfile(
        @retrofit2.http.Part okhttp3.MultipartBody.Part profilePhoto,
        @retrofit2.http.Part("full_name") okhttp3.RequestBody fullName,
        @retrofit2.http.Part("email") okhttp3.RequestBody email,
        @retrofit2.http.Part("phone_number") okhttp3.RequestBody phoneNumber
    );

    @retrofit2.http.GET("profile/")
    Call<com.example.firclarity.model.ProfileResponse> getProfile(@retrofit2.http.Query("email") String email);

    @retrofit2.http.Multipart
    @POST("analyze-fir-image/")
    Call<com.example.firclarity.model.FirAnalysisResponse> analyzeFirImage(
        @retrofit2.http.Part okhttp3.MultipartBody.Part document,
        @retrofit2.http.Part("user_email") okhttp3.RequestBody userEmail
    );

    @POST("manual-fir/")
    Call<com.example.firclarity.model.FirAnalysisResponse> createManualFir(@Body com.example.firclarity.model.ManualFirRequest request);

    @retrofit2.http.GET("fir-history/")
    Call<java.util.List<com.example.firclarity.model.FirAnalysisResponse.AnalysisResult>> getHistory(); // Note: Backend returns list of history items, which maps to AnalysisResult or HistoryItem struct
    
    // Actually, let's verify what the backend serializer returns. 
    // FIRHistorySerializer fields are likely: id, fir_number, police_station, etc.
    // I should create a response model for this or reuse AnalysisResult if compatible.
    // For now, I'll use a generic map or custom model. Let's use HistoryItem-compatible model.
    // But wait, HistoryItem is a UI model. I should use a data model.
    // Let's use `com.example.firclarity.HistoryItem` directly if GSON allows mapping or create a DTO. 
    // To be safe/clean, I will use a DTO `HistoryResponse`.
    
    @retrofit2.http.GET("fir-history/")
    Call<java.util.List<com.example.firclarity.model.HistoryResponse>> getHistory(@retrofit2.http.Query("email") String email);

    @retrofit2.http.DELETE("fir-history/{id}/")
    Call<Void> deleteHistory(@retrofit2.http.Path("id") int id);

    @POST("login/")
    Call<com.example.firclarity.model.LoginResponse> loginUser(@Body com.example.firclarity.model.LoginRequest request);
}
