package com.example.firclarity;

import android.annotation.SuppressLint;
import android.content.Intent;
import android.os.Bundle;
import android.text.method.PasswordTransformationMethod;
import android.util.Patterns;
import android.view.MotionEvent;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

public class RegisterActivity extends AppCompatActivity {

    private EditText password;
    private EditText confirmPassword;
    private EditText emailInput;

    @SuppressLint("ClickableViewAccessibility")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_register);

        password = findViewById(R.id.password);
        confirmPassword = findViewById(R.id.confirm_password);
        emailInput = findViewById(R.id.email_input);
        EditText fullNameInput = findViewById(R.id.fullname_input);
        EditText phoneInput = findViewById(R.id.phone_input);

        Button sendOtpButton = findViewById(R.id.send_otp_button);
        sendOtpButton.setOnClickListener(v -> {
            String fullName = fullNameInput.getText().toString().trim();
            String email = emailInput.getText().toString().trim();
            String phone = phoneInput.getText().toString().trim();
            String pass = password.getText().toString().trim();
            String confirmPass = confirmPassword.getText().toString().trim();

            if (fullName.isEmpty()) {
                fullNameInput.setError("Full Name is required");
                return;
            }
            if (!isValidEmail(email)) {
                emailInput.setError("Invalid email format");
                return;
            }
            if (phone.isEmpty()) {
                phoneInput.setError("Phone Number is required");
                return;
            }
            if (pass.isEmpty() || pass.length() < 6) {
                password.setError("Password must be at least 6 characters");
                return;
            }
            if (!pass.equals(confirmPass)) {
                confirmPassword.setError("Passwords do not match");
                return;
            }

            sendOtp(fullName, email, phone, pass);
        });

        TextView loginButton = findViewById(R.id.login_button);
        loginButton.setOnClickListener(v -> {
            startActivity(new Intent(RegisterActivity.this, LoginActivity.class));
            finish();
        });

        setupPasswordVisibilityListeners();
    }

    private void sendOtp(String fullName, String email, String phone, String password) {
        com.example.firclarity.network.ApiService apiService = com.example.firclarity.network.ApiClient.getClient().create(com.example.firclarity.network.ApiService.class);
        com.example.firclarity.model.SendOtpRequest request = new com.example.firclarity.model.SendOtpRequest(email);

        apiService.sendEmailOtp(request).enqueue(new retrofit2.Callback<com.example.firclarity.model.GeneralResponse>() {
            @Override
            public void onResponse(retrofit2.Call<com.example.firclarity.model.GeneralResponse> call, retrofit2.Response<com.example.firclarity.model.GeneralResponse> response) {
                if (response.isSuccessful()) {
                    android.widget.Toast.makeText(RegisterActivity.this, "OTP Sent to Email", android.widget.Toast.LENGTH_SHORT).show();
                    Intent intent = new Intent(RegisterActivity.this, VerifyOtpActivity.class);
                    intent.putExtra("FULL_NAME", fullName);
                    intent.putExtra("EMAIL", email);
                    intent.putExtra("PHONE", phone);
                    intent.putExtra("PASSWORD", password);
                    startActivity(intent);
                } else {
                     try {
                        String errorBody = response.errorBody() != null ? response.errorBody().string() : "Unknown error";
                        android.widget.Toast.makeText(RegisterActivity.this, "Failed: " + errorBody, android.widget.Toast.LENGTH_SHORT).show();
                     } catch (Exception e) {
                         android.widget.Toast.makeText(RegisterActivity.this, "Failed with error code: " + response.code(), android.widget.Toast.LENGTH_SHORT).show();
                     }
                }
            }

            @Override
            public void onFailure(retrofit2.Call<com.example.firclarity.model.GeneralResponse> call, Throwable t) {
                 android.widget.Toast.makeText(RegisterActivity.this, "Network Error: " + t.getMessage(), android.widget.Toast.LENGTH_LONG).show();
                 android.util.Log.e("RegisterActivity", "Network Failure", t);
            }
        });
    }

    private void setupPasswordVisibilityListeners() {
        password.setOnTouchListener((v, event) -> {
            if (event.getAction() == MotionEvent.ACTION_UP) {
                if (event.getRawX() >= (password.getRight() - password.getCompoundDrawables()[2].getBounds().width())) {
                    togglePasswordVisibility(password);
                    return true;
                }
            }
            return false;
        });

        confirmPassword.setOnTouchListener((v, event) -> {
            if (event.getAction() == MotionEvent.ACTION_UP) {
                if (event.getRawX() >= (confirmPassword.getRight() - confirmPassword.getCompoundDrawables()[2].getBounds().width())) {
                    togglePasswordVisibility(confirmPassword);
                    return true;
                }
            }
            return false;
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

    private boolean isValidEmail(CharSequence target) {
        return (target != null && Patterns.EMAIL_ADDRESS.matcher(target).matches());
    }
}
