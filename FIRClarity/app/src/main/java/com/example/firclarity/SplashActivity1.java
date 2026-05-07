package com.example.firclarity;

import android.content.Intent;
import android.os.Bundle;
import android.widget.Button;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.core.splashscreen.SplashScreen;

public class SplashActivity1 extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        SplashScreen.installSplashScreen(this);
        setContentView(R.layout.activity_splash1);

        Button nextButton = findViewById(R.id.next_button);
        nextButton.setOnClickListener(v -> {
            startActivity(new Intent(SplashActivity1.this, SplashActivity2.class));
            finish();
        });

        TextView skipButton = findViewById(R.id.skip_button);
        skipButton.setOnClickListener(v -> {
            startActivity(new Intent(SplashActivity1.this, LoginActivity.class));
            finish();
        });
    }
}
