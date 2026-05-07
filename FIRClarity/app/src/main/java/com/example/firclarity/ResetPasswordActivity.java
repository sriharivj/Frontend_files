package com.example.firclarity;

import android.annotation.SuppressLint;
import android.content.Intent;
import android.os.Bundle;
import android.text.method.PasswordTransformationMethod;
import android.view.MotionEvent;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

public class ResetPasswordActivity extends AppCompatActivity {

    private EditText newPassword;
    private EditText confirmNewPassword;

    @SuppressLint("ClickableViewAccessibility")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_reset_password);

        newPassword = findViewById(R.id.new_password);
        confirmNewPassword = findViewById(R.id.confirm_new_password);

        ImageView backArrow = findViewById(R.id.back_arrow);
        backArrow.setOnClickListener(v -> {
            finish();
        });

        Button resetPasswordButton = findViewById(R.id.reset_password_button);
        resetPasswordButton.setOnClickListener(v -> {
            String newPass = newPassword.getText().toString().trim();
            String confirmPass = confirmNewPassword.getText().toString().trim();

            if (newPass.length() < 6) {
                newPassword.setError("Password must be at least 6 characters");
                return;
            }
            if (!newPass.equals(confirmPass)) {
                confirmNewPassword.setError("Passwords do not match");
                return;
            }

            performResetPassword(newPass, confirmPass);
        });

        TextView backToLoginButton = findViewById(R.id.back_to_login_button);
        backToLoginButton.setOnClickListener(v -> {
            startActivity(new Intent(ResetPasswordActivity.this, LoginActivity.class));
            finishAffinity();
        });

        newPassword.setOnTouchListener((v, event) -> {
            if (event.getAction() == MotionEvent.ACTION_UP) {
                if (event.getRawX() >= (newPassword.getRight() - newPassword.getCompoundDrawables()[2].getBounds().width())) {
                    togglePasswordVisibility(newPassword);
                    return true;
                }
            }
            return false;
        });

        confirmNewPassword.setOnTouchListener((v, event) -> {
            if (event.getAction() == MotionEvent.ACTION_UP) {
                if (event.getRawX() >= (confirmNewPassword.getRight() - confirmNewPassword.getCompoundDrawables()[2].getBounds().width())) {
                    togglePasswordVisibility(confirmNewPassword);
                    return true;
                }
            }
            return false;
        });
    }

    private void performResetPassword(String newPass, String confirmPass) {
        String email = getIntent().getStringExtra("email");
        if (email == null) return;

        com.example.firclarity.network.ApiService apiService = 
                com.example.firclarity.network.ApiClient.getClient().create(com.example.firclarity.network.ApiService.class);
        
        com.example.firclarity.model.ResetPasswordRequest request = 
                new com.example.firclarity.model.ResetPasswordRequest(email, newPass, confirmPass);

        apiService.resetPassword(request).enqueue(new retrofit2.Callback<com.example.firclarity.model.GeneralResponse>() {
            @Override
            public void onResponse(retrofit2.Call<com.example.firclarity.model.GeneralResponse> call, 
                                   retrofit2.Response<com.example.firclarity.model.GeneralResponse> response) {
                if (response.isSuccessful()) {
                    android.widget.Toast.makeText(ResetPasswordActivity.this, "Password Reset Successful!", android.widget.Toast.LENGTH_SHORT).show();
                    startActivity(new Intent(ResetPasswordActivity.this, LoginActivity.class));
                    finishAffinity();
                } else {
                    android.widget.Toast.makeText(ResetPasswordActivity.this, "Reset Failed: " + response.message(), android.widget.Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(retrofit2.Call<com.example.firclarity.model.GeneralResponse> call, Throwable t) {
                android.widget.Toast.makeText(ResetPasswordActivity.this, "Network Error: " + t.getMessage(), android.widget.Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void togglePasswordVisibility(EditText editText) {
        if (editText.getTransformationMethod() == null) {
            editText.setTransformationMethod(new PasswordTransformationMethod());
            editText.setCompoundDrawablesWithIntrinsicBounds(0, 0, R.drawable.ic_eye, 0);
        } else {
            editText.setTransformationMethod(null);
            editText.setCompoundDrawablesWithIntrinsicBounds(0, 0, R.drawable.ic_eye_off, 0);
        }
    }
}
