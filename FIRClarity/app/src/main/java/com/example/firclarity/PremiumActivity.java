package com.example.firclarity;

import android.content.Intent;
import android.os.Bundle;

import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.button.MaterialButton;

public class PremiumActivity extends AppCompatActivity {

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_premium);

        MaterialButton startPremiumButton = findViewById(R.id.start_premium_button);
        startPremiumButton.setOnClickListener(v -> {
            Intent intent = new Intent(PremiumActivity.this, MainActivity.class);
            startActivity(intent);
            finish();
        });
    }
}
