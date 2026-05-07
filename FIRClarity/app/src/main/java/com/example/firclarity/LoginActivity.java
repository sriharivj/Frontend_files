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

public class LoginActivity extends AppCompatActivity {

    private EditText password;
    private EditText emailInput;

    @SuppressLint("ClickableViewAccessibility")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_login);

        password = findViewById(R.id.password);
        emailInput = findViewById(R.id.email_input);

        Button loginButton = findViewById(R.id.login_button);
        loginButton.setOnClickListener(v -> {
            String email = emailInput.getText().toString().trim();
            String pass = password.getText().toString().trim();

            if (email.isEmpty()) {
                emailInput.setError("Email is required");
                return;
            }
            if (pass.isEmpty()) {
                password.setError("Password is required");
                return;
            }

            if (isValidEmail(email)) {
                performLogin(email, pass);
            } else {
                emailInput.setError("Invalid email format");
            }
        });

        TextView registerButton = findViewById(R.id.register_button);
        registerButton.setOnClickListener(v -> {
            startActivity(new Intent(LoginActivity.this, RegisterActivity.class));
        });

        TextView guestLoginButton = findViewById(R.id.guest_login_button);
        guestLoginButton.setOnClickListener(v -> {
            startActivity(new Intent(LoginActivity.this, MainActivity.class));
            finish();
        });

        TextView forgotPasswordButton = findViewById(R.id.forgot_password_button);
        forgotPasswordButton.setOnClickListener(v -> {
            startActivity(new Intent(LoginActivity.this, ForgotPasswordActivity.class));
        });

        password.setOnTouchListener((v, event) -> {
            if (event.getAction() == MotionEvent.ACTION_UP) {
                if (event.getRawX() >= (password.getRight() - password.getCompoundDrawables()[2].getBounds().width())) {
                    togglePasswordVisibility(password);
                    return true;
                }
            }
            return false;
        });
    }

    private void performLogin(String email, String password) {
        com.example.firclarity.network.ApiService apiService = 
                com.example.firclarity.network.ApiClient.getClient().create(com.example.firclarity.network.ApiService.class);
        
        com.example.firclarity.model.LoginRequest request = new com.example.firclarity.model.LoginRequest(email, password);

        apiService.loginUser(request).enqueue(new retrofit2.Callback<com.example.firclarity.model.LoginResponse>() {
            @Override
            public void onResponse(retrofit2.Call<com.example.firclarity.model.LoginResponse> call, 
                                   retrofit2.Response<com.example.firclarity.model.LoginResponse> response) {
                if (response.isSuccessful()) {
                    android.widget.Toast.makeText(LoginActivity.this, "Login Successful!", android.widget.Toast.LENGTH_SHORT).show();
                    
                    // Save Email to SharedPreferences
                    android.content.SharedPreferences prefs = getSharedPreferences("FIRClientPrefs", MODE_PRIVATE);
                    android.content.SharedPreferences.Editor editor = prefs.edit();
                    editor.putString("user_email", email);
                    editor.apply();

                    // Navigate to Home
                    startActivity(new Intent(LoginActivity.this, MainActivity.class));
                    finish();
                } else {
                    android.widget.Toast.makeText(LoginActivity.this, "Login Failed: Invalid Credentials", android.widget.Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(retrofit2.Call<com.example.firclarity.model.LoginResponse> call, Throwable t) {
                android.widget.Toast.makeText(LoginActivity.this, "Network Error: " + t.getMessage(), android.widget.Toast.LENGTH_SHORT).show();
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

    private boolean isValidEmail(CharSequence target) {
        return (target != null && Patterns.EMAIL_ADDRESS.matcher(target).matches());
    }
}
