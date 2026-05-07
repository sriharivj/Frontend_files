package com.example.firclarity;

import android.content.Intent;
import android.os.Bundle;
import android.widget.Button;
import android.widget.ImageView;

import androidx.appcompat.app.AppCompatActivity;

public class WhatShouldIDoNextActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_what_should_i_do_next);

        ImageView backArrow = findViewById(R.id.back_arrow);
        backArrow.setOnClickListener(v -> finish());

        Button viewYourRightsButton = findViewById(R.id.view_your_rights_button);
        viewYourRightsButton.setOnClickListener(v -> {
            startActivity(new Intent(WhatShouldIDoNextActivity.this, YourRightsActivity.class));
        });
    }
}
