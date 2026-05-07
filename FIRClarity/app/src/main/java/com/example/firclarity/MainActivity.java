package com.example.firclarity;

import android.content.Intent;
import android.os.Bundle;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.LinearLayout;

import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.button.MaterialButton;

public class MainActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        ImageView logoutButton = findViewById(R.id.logout_button);
        logoutButton.setOnClickListener(v -> {
            startActivity(new Intent(MainActivity.this, LoginActivity.class));
            finish();
        });

        ImageView personButton = findViewById(R.id.person_button);
        personButton.setOnClickListener(v -> {
            startActivity(new Intent(MainActivity.this, ProfileActivity.class));
        });

        Button uploadFirButton = findViewById(R.id.upload_fir_button);
        uploadFirButton.setOnClickListener(v -> {
            startActivity(new Intent(MainActivity.this, UploadFirActivity.class));
        });

        LinearLayout historyButton = findViewById(R.id.history_button);
        historyButton.setOnClickListener(v -> {
            startActivity(new Intent(MainActivity.this, MyFirHistoryActivity.class));
        });

        LinearLayout yourRightsButton = findViewById(R.id.your_rights_button);
        yourRightsButton.setOnClickListener(v -> {
            startActivity(new Intent(MainActivity.this, YourRightsActivity.class));
        });

        MaterialButton subscribeButton = findViewById(R.id.subscribe_button);
        subscribeButton.setOnClickListener(v -> {
            startActivity(new Intent(MainActivity.this, PremiumActivity.class));
        });
    }
}
