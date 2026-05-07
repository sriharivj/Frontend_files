package com.example.firclarity.model;

import com.google.gson.annotations.SerializedName;

public class ResetPasswordRequest {
    private String email;
    @SerializedName("new_password")
    private String newPassword;
    @SerializedName("confirm_password")
    private String confirmPassword;

    public ResetPasswordRequest(String email, String newPassword, String confirmPassword) {
        this.email = email;
        this.newPassword = newPassword;
        this.confirmPassword = confirmPassword;
    }
}
