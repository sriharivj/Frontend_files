package com.example.firclarity;

import android.content.Intent;
import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;

import androidx.appcompat.app.AppCompatActivity;

public class ForgotOtpActivity extends AppCompatActivity {

    private EditText otpBox1, otpBox2, otpBox3, otpBox4, otpBox5, otpBox6;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_forgot_otp);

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

        Button verifyOtpButton = findViewById(R.id.verify_otp_button);
        verifyOtpButton.setOnClickListener(v -> {
            String otp = otpBox1.getText().toString() + otpBox2.getText().toString() +
                         otpBox3.getText().toString() + otpBox4.getText().toString() +
                         otpBox5.getText().toString() + otpBox6.getText().toString();

            if (otp.length() < 6) {
                android.widget.Toast.makeText(ForgotOtpActivity.this, "Please enter full OTP", android.widget.Toast.LENGTH_SHORT).show();
                return;
            }

            verifyOtp(otp);
        });

        setupOtpBoxListeners();
    }

    private void verifyOtp(String otp) {
        String email = getIntent().getStringExtra("email");
        if (email == null) return;

        com.example.firclarity.network.ApiService apiService = 
                com.example.firclarity.network.ApiClient.getClient().create(com.example.firclarity.network.ApiService.class);
        
        com.example.firclarity.model.VerifyOtpRequest request = new com.example.firclarity.model.VerifyOtpRequest(email, otp);

        apiService.verifyForgotPasswordOtp(request).enqueue(new retrofit2.Callback<com.example.firclarity.model.GeneralResponse>() {
            @Override
            public void onResponse(retrofit2.Call<com.example.firclarity.model.GeneralResponse> call, 
                                   retrofit2.Response<com.example.firclarity.model.GeneralResponse> response) {
                if (response.isSuccessful()) {
                    android.widget.Toast.makeText(ForgotOtpActivity.this, "OTP Verified!", android.widget.Toast.LENGTH_SHORT).show();
                    Intent intent = new Intent(ForgotOtpActivity.this, ResetPasswordActivity.class);
                    intent.putExtra("email", email);
                    startActivity(intent);
                    finish();
                } else {
                    android.widget.Toast.makeText(ForgotOtpActivity.this, "Invalid OTP", android.widget.Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(retrofit2.Call<com.example.firclarity.model.GeneralResponse> call, Throwable t) {
                android.widget.Toast.makeText(ForgotOtpActivity.this, "Network Error: " + t.getMessage(), android.widget.Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void setupOtpBoxListeners() {
        otpBox1.addTextChangedListener(new OtpTextWatcher(otpBox1, otpBox2, null));
        otpBox2.addTextChangedListener(new OtpTextWatcher(otpBox2, otpBox3, otpBox1));
        otpBox3.addTextChangedListener(new OtpTextWatcher(otpBox3, otpBox4, otpBox2));
        otpBox4.addTextChangedListener(new OtpTextWatcher(otpBox4, otpBox5, otpBox3));
        otpBox5.addTextChangedListener(new OtpTextWatcher(otpBox5, otpBox6, otpBox4));
        otpBox6.addTextChangedListener(new OtpTextWatcher(otpBox6, null, otpBox5));
        
        // Handle backspace key specifically for empty fields
        android.view.View.OnKeyListener backspaceListener = (v, keyCode, event) -> {
            if (event.getAction() == android.view.KeyEvent.ACTION_DOWN && keyCode == android.view.KeyEvent.KEYCODE_DEL) {
                EditText editText = (EditText) v;
                if (editText.getText().toString().isEmpty()) {
                    // Find previous box
                    if (v == otpBox2) otpBox1.requestFocus();
                    else if (v == otpBox3) otpBox2.requestFocus();
                    else if (v == otpBox4) otpBox3.requestFocus();
                    else if (v == otpBox5) otpBox4.requestFocus();
                    else if (v == otpBox6) otpBox5.requestFocus();
                }
            }
            return false;
        };

        otpBox2.setOnKeyListener(backspaceListener);
        otpBox3.setOnKeyListener(backspaceListener);
        otpBox4.setOnKeyListener(backspaceListener);
        otpBox5.setOnKeyListener(backspaceListener);
        otpBox6.setOnKeyListener(backspaceListener);
    }

    private static class OtpTextWatcher implements TextWatcher {

        private final EditText currentBox;
        private final EditText nextBox;
        private final EditText previousBox;

        public OtpTextWatcher(EditText currentBox, EditText nextBox, EditText previousBox) {
            this.currentBox = currentBox;
            this.nextBox = nextBox;
            this.previousBox = previousBox;
        }

        @Override
        public void beforeTextChanged(CharSequence s, int start, int count, int after) {
        }

        @Override
        public void onTextChanged(CharSequence s, int start, int before, int count) {
            if (s.length() == 1 && nextBox != null) {
                nextBox.requestFocus();
            } else if (s.length() == 0 && previousBox != null) {
               // Optional: Move back on deletion via text change
               // But KeyListener handles explicit backspace better
            }
        }

        @Override
        public void afterTextChanged(Editable s) {
        }
    }
}
