package com.example.firclarity;

import android.content.Intent;
import android.os.Bundle;
import android.util.Patterns;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

public class ForgotPasswordActivity extends AppCompatActivity {

    private EditText emailInput;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_forgot_password);

        emailInput = findViewById(R.id.email_input);

        ImageView backArrow = findViewById(R.id.back_arrow);
        backArrow.setOnClickListener(v -> {
            finish();
        });

        Button sendOtpButton = findViewById(R.id.send_otp_button);
        sendOtpButton.setOnClickListener(v -> {
            String email = emailInput.getText().toString().trim();
            if (isValidEmail(email)) {
                performForgotPassword(email);
            } else {
                emailInput.setError("Invalid email format");
            }
        });

        TextView backToLoginButton = findViewById(R.id.back_to_login_button);
        backToLoginButton.setOnClickListener(v -> {
            finish();
        });
    }

    private void performForgotPassword(String email) {
        // Show loading state here if applicable (e.g., disable button, show progress)
        
        com.example.firclarity.network.ApiService apiService = 
                com.example.firclarity.network.ApiClient.getClient().create(com.example.firclarity.network.ApiService.class);
        
        com.example.firclarity.model.ForgotPasswordRequest request = 
                new com.example.firclarity.model.ForgotPasswordRequest(email);

        retrofit2.Call<com.example.firclarity.model.GeneralResponse> call = apiService.forgotPassword(request);
        call.enqueue(new retrofit2.Callback<com.example.firclarity.model.GeneralResponse>() {
            @Override
            public void onResponse(retrofit2.Call<com.example.firclarity.model.GeneralResponse> call, 
                                   retrofit2.Response<com.example.firclarity.model.GeneralResponse> response) {
                if (response.isSuccessful()) { // 2xx code
                    // Navigate to OTP screen
                    android.widget.Toast.makeText(ForgotPasswordActivity.this, "OTP Sent Successfully", android.widget.Toast.LENGTH_SHORT).show();
                    Intent intent = new Intent(ForgotPasswordActivity.this, ForgotOtpActivity.class);
                    // Pass email if needed for next step
                    intent.putExtra("email", email);
                    startActivity(intent);
                } else {
                    android.widget.Toast.makeText(ForgotPasswordActivity.this, "Failed: " + response.message(), android.widget.Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(retrofit2.Call<com.example.firclarity.model.GeneralResponse> call, Throwable t) {
                android.widget.Toast.makeText(ForgotPasswordActivity.this, "Error: " + t.getMessage(), android.widget.Toast.LENGTH_SHORT).show();
            }
        });
    }

    private boolean isValidEmail(CharSequence target) {
        return (target != null && Patterns.EMAIL_ADDRESS.matcher(target).matches());
    }
}
