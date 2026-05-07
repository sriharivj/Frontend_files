package com.example.firclarity;

import android.content.Intent;
import android.os.Bundle;
import android.widget.Button;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

public class SplashActivity3 extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_splash3);

        Button nextButton = findViewById(R.id.next_button);
        nextButton.setOnClickListener(v -> {
            startActivity(new Intent(SplashActivity3.this, LoginActivity.class));
            finish();
        });

        TextView skipButton = findViewById(R.id.skip_button);
        skipButton.setOnClickListener(v -> {
            startActivity(new Intent(SplashActivity3.this, LoginActivity.class));
            finish();
        });
    }
}
