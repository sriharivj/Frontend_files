package com.example.firclarity;

import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;

public class LanguageSimplificationActivity extends AppCompatActivity {

    private TextView originalFirButton;
    private TextView simpleVersionButton;
    private CardView originalFirView;
    private CardView simpleEnglishView;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_language_simplification);

        originalFirButton = findViewById(R.id.original_fir_button);
        simpleVersionButton = findViewById(R.id.simple_version_button);
        originalFirView = findViewById(R.id.original_fir_view);
        simpleEnglishView = findViewById(R.id.simple_english_view);

        ImageView backArrow = findViewById(R.id.back_arrow);
        backArrow.setOnClickListener(v -> finish());

        originalFirButton.setOnClickListener(v -> {
            originalFirView.setVisibility(View.VISIBLE);
            simpleEnglishView.setVisibility(View.GONE);
            originalFirButton.setBackgroundColor(getResources().getColor(android.R.color.white));
            originalFirButton.setTextColor(getResources().getColor(R.color.colorPrimary));
            simpleVersionButton.setBackgroundColor(getResources().getColor(android.R.color.transparent));
            simpleVersionButton.setTextColor(getResources().getColor(android.R.color.white));
        });

        simpleVersionButton.setOnClickListener(v -> {
            originalFirView.setVisibility(View.GONE);
            simpleEnglishView.setVisibility(View.VISIBLE);
            simpleVersionButton.setBackgroundColor(getResources().getColor(android.R.color.white));
            simpleVersionButton.setTextColor(getResources().getColor(R.color.colorPrimary));
            originalFirButton.setBackgroundColor(getResources().getColor(android.R.color.transparent));
            originalFirButton.setTextColor(getResources().getColor(android.R.color.white));
        });
    }
}
