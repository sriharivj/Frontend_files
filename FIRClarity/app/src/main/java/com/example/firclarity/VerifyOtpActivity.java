package com.example.firclarity;

import com.example.firclarity.model.GeneralResponse;
import com.example.firclarity.model.ProfileRequest;
import com.example.firclarity.model.RegisterRequest;
import com.example.firclarity.model.VerifyOtpRequest;
import com.example.firclarity.network.ApiClient;
import com.example.firclarity.network.ApiService;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;


import android.content.Intent;
import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;

import androidx.appcompat.app.AppCompatActivity;

public class VerifyOtpActivity extends AppCompatActivity {

    private EditText otpBox1, otpBox2, otpBox3, otpBox4, otpBox5, otpBox6;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_verify_otp);

        otpBox1 = findViewById(R.id.otp_box_1);
        otpBox2 = findViewById(R.id.otp_box_2);
        otpBox3 = findViewById(R.id.otp_box_3);
        otpBox4 = findViewById(R.id.otp_box_4);
        otpBox5 = findViewById(R.id.otp_box_5);
        otpBox6 = findViewById(R.id.otp_box_6);

        ImageView backArrow = findViewById(R.id.back_arrow);
        backArrow.setOnClickListener(v -> {
            finish();
        });

        timerText = findViewById(R.id.otp_timer_text);
        resendButton = findViewById(R.id.resend_otp_button);
        
        // Start timer immediately
        startTimer();

        resendButton.setOnClickListener(v -> {
            String email = getIntent().getStringExtra("EMAIL");
            if (email != null) {
                resendOtp(email);
            }
        });

        Button verifyOtpButton = findViewById(R.id.verify_otp_button);
        verifyOtpButton.setOnClickListener(v -> {
            String otp = otpBox1.getText().toString() + otpBox2.getText().toString() +
                         otpBox3.getText().toString() + otpBox4.getText().toString() +
                         otpBox5.getText().toString() + otpBox6.getText().toString();

            if (otp.length() < 6) {
                android.widget.Toast.makeText(VerifyOtpActivity.this, "Please enter full OTP", android.widget.Toast.LENGTH_SHORT).show();
                return;
            }

            registerUser(otp);
        });

        setupOtpBoxListeners();
    }

    private void registerUser(String otp) {
        Intent intent = getIntent();
        String fullName = intent.getStringExtra("FULL_NAME");
        String email = intent.getStringExtra("EMAIL");
        String phone = intent.getStringExtra("PHONE");
        String password = intent.getStringExtra("PASSWORD");

        if (fullName == null || email == null) {
             android.widget.Toast.makeText(this, "Registration data missing", android.widget.Toast.LENGTH_SHORT).show();
             return;
        }

        ApiService apiService = ApiClient.getClient().create(ApiService.class);

        // Step 1: Verify OTP
        VerifyOtpRequest verifyRequest = new VerifyOtpRequest(email, otp);
        apiService.verifyEmailOtp(verifyRequest).enqueue(new Callback<GeneralResponse>() {
            @Override
            public void onResponse(Call<GeneralResponse> call, Response<GeneralResponse> response) {
                if (response.isSuccessful()) {
                    // Step 2: Register User (Account Creation)
                    performUserRegistration(apiService, email, password, fullName, phone);
                } else {
                    try {
                        String errorBody = response.errorBody() != null ? response.errorBody().string() : "Unknown error";
                        android.widget.Toast.makeText(VerifyOtpActivity.this, "Failed: " + errorBody, android.widget.Toast.LENGTH_LONG).show();
                    } catch (Exception e) {
                        android.widget.Toast.makeText(VerifyOtpActivity.this, "Verification Failed: " + response.message(), android.widget.Toast.LENGTH_SHORT).show();
                    }
                }
            }

            @Override
            public void onFailure(Call<GeneralResponse> call, Throwable t) {
                android.widget.Toast.makeText(VerifyOtpActivity.this, "Network Error during OTP Verification", android.widget.Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void performUserRegistration(ApiService apiService, String email, String password, String fullName, String phone) {
        RegisterRequest registerRequest = new RegisterRequest(email, password);
        apiService.registerUser(registerRequest).enqueue(new Callback<GeneralResponse>() {
            @Override
            public void onResponse(Call<GeneralResponse> call, Response<GeneralResponse> response) {
                if (response.isSuccessful() || response.code() == 201) {
                     // Step 3: Update Profile
                     updateUserProfile(apiService, email, fullName, phone);
                } else {
                    android.widget.Toast.makeText(VerifyOtpActivity.this, "Registration Failed: " + response.message(), android.widget.Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<GeneralResponse> call, Throwable t) {
                android.widget.Toast.makeText(VerifyOtpActivity.this, "Network Error during Registration", android.widget.Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void updateUserProfile(ApiService apiService, String email, String fullName, String phone) {
        // Prepare RequestBody for text fields
        okhttp3.RequestBody nameBody = okhttp3.RequestBody.create(okhttp3.MediaType.parse("text/plain"), fullName);
        okhttp3.RequestBody emailBody = okhttp3.RequestBody.create(okhttp3.MediaType.parse("text/plain"), email);
        okhttp3.RequestBody phoneBody = okhttp3.RequestBody.create(okhttp3.MediaType.parse("text/plain"), phone);

        // Pass null for the image part as we are only updating text details here
        apiService.updateProfile(null, nameBody, emailBody, phoneBody).enqueue(new Callback<GeneralResponse>() {
            @Override
            public void onResponse(Call<GeneralResponse> call, Response<GeneralResponse> response) {
                if (response.isSuccessful() || response.code() == 201) {
                    android.widget.Toast.makeText(VerifyOtpActivity.this, "Registration Complete!", android.widget.Toast.LENGTH_SHORT).show();
                    Intent i = new Intent(VerifyOtpActivity.this, LoginActivity.class);
                    i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
                    startActivity(i);
                } else {
                    android.widget.Toast.makeText(VerifyOtpActivity.this, "Registered, but profile update failed.", android.widget.Toast.LENGTH_LONG).show();
                    Intent i = new Intent(VerifyOtpActivity.this, LoginActivity.class);
                    i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
                    startActivity(i);
                }
            }

            @Override
            public void onFailure(Call<GeneralResponse> call, Throwable t) {
                android.widget.Toast.makeText(VerifyOtpActivity.this, "Network Error during Profile Update", android.widget.Toast.LENGTH_SHORT).show();
            }
        });
    }

    private android.widget.TextView timerText;
    private android.widget.TextView resendButton;
    private android.os.CountDownTimer countDownTimer;

    private void startTimer() {
        resendButton.setEnabled(false);
        resendButton.setTextColor(getResources().getColor(android.R.color.darker_gray));

        countDownTimer = new android.os.CountDownTimer(300000, 1000) { // 5 minutes
            public void onTick(long millisUntilFinished) {
                 long minutes = (millisUntilFinished / 1000) / 60;
                 long seconds = (millisUntilFinished / 1000) % 60;
                 timerText.setText(String.format("Resend code in %02d:%02d", minutes, seconds));
            }

            public void onFinish() {
                timerText.setText("Code expired");
                resendButton.setEnabled(true);
                resendButton.setTextColor(getResources().getColor(R.color.colorPrimary)); // Make sure colorPrimary is defined or use specific color
                resendButton.setText("Resend OTP");
            }
        }.start();
    }
    
    // Add color handling if R.color.colorPrimary not found, hardcode for safety:
    // resendButton.setTextColor(android.graphics.Color.parseColor("#3F51B5"));

    private void resendOtp(String email) {
        ApiService apiService = ApiClient.getClient().create(ApiService.class);
        com.example.firclarity.model.SendOtpRequest request = new com.example.firclarity.model.SendOtpRequest(email);

        apiService.sendEmailOtp(request).enqueue(new Callback<GeneralResponse>() {
            @Override
            public void onResponse(Call<GeneralResponse> call, Response<GeneralResponse> response) {
                if (response.isSuccessful()) {
                    android.widget.Toast.makeText(VerifyOtpActivity.this, "OTP Resent!", android.widget.Toast.LENGTH_SHORT).show();
                    startTimer(); // Restart timer
                } else {
                    android.widget.Toast.makeText(VerifyOtpActivity.this, "Failed to resend OTP", android.widget.Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<GeneralResponse> call, Throwable t) {
                android.widget.Toast.makeText(VerifyOtpActivity.this, "Network Error", android.widget.Toast.LENGTH_SHORT).show();
            }
        });
    }


    private void setupOtpBoxListeners() {
        otpBox1.addTextChangedListener(new OtpTextWatcher(otpBox1, otpBox2));
        otpBox2.addTextChangedListener(new OtpTextWatcher(otpBox2, otpBox3));
        otpBox3.addTextChangedListener(new OtpTextWatcher(otpBox3, otpBox4));
        otpBox4.addTextChangedListener(new OtpTextWatcher(otpBox4, otpBox5));
        otpBox5.addTextChangedListener(new OtpTextWatcher(otpBox5, otpBox6));
        otpBox6.addTextChangedListener(new OtpTextWatcher(otpBox6, null));
    }

    private static class OtpTextWatcher implements TextWatcher {

        private final EditText currentBox;
        private final EditText nextBox;

        public OtpTextWatcher(EditText currentBox, EditText nextBox) {
            this.currentBox = currentBox;
            this.nextBox = nextBox;
        }

        @Override
        public void beforeTextChanged(CharSequence s, int start, int count, int after) {
        }

        @Override
        public void onTextChanged(CharSequence s, int start, int before, int count) {
            if (s.length() == 1 && nextBox != null) {
                nextBox.requestFocus();
            }
        }

        @Override
        public void afterTextChanged(Editable s) {
        }
    }
}
