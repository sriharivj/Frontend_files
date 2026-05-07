package com.example.firclarity;

import android.content.Intent;
import android.content.res.ColorStateList;
import android.os.Bundle;
import android.os.Handler;
import android.widget.ImageView;
import android.widget.ProgressBar;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.core.content.ContextCompat;

public class FirSummaryActivity extends AppCompatActivity {

    private android.widget.LinearLayout ipcSectionsContainer;
    private TextView caseTypeText;
    private TextView sectionInvolvedText;
    private TextView accusedNameText;
    private TextView policeStationText;
    private TextView bailStatusText;
    private ProgressBar riskLevelProgressBar;
    private TextView riskLevelText;
    private TextView riskLevelPercentage;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_fir_summary);

        riskLevelProgressBar = findViewById(R.id.risk_level_progress_bar);
        riskLevelText = findViewById(R.id.risk_level_text);
        riskLevelPercentage = findViewById(R.id.risk_level_percentage);
        ipcSectionsContainer = findViewById(R.id.ipc_sections_container);
        
        caseTypeText = findViewById(R.id.case_type_text);
        sectionInvolvedText = findViewById(R.id.section_involved_text);
        accusedNameText = findViewById(R.id.accused_name_text);
        policeStationText = findViewById(R.id.police_station_text);
        bailStatusText = findViewById(R.id.bail_status_text);

        ImageView backArrow = findViewById(R.id.back_arrow);
        backArrow.setOnClickListener(v -> finish());
        
        TextView title = findViewById(R.id.fir_summary_title);
        TextView subtitle = findViewById(R.id.fir_summary_subtitle);

        String riskLevel = getIntent().getStringExtra("RISK_LEVEL");
        String ipcSections = getIntent().getStringExtra("IPC_SECTIONS");
        String caseType = getIntent().getStringExtra("CASE_TYPE");
        String accusedName = getIntent().getStringExtra("ACCUSED_NAME");
        String policeStation = getIntent().getStringExtra("POLICE_STATION");
        String fileName = getIntent().getStringExtra("FILE_NAME");
        String firNumber = getIntent().getStringExtra("FIR_NUMBER");
        String date = getIntent().getStringExtra("DATE");
        String complainant = getIntent().getStringExtra("COMPLAINANT");
        String description = getIntent().getStringExtra("DESCRIPTION");

        TextView viewInSimpleLanguageButton = findViewById(R.id.view_in_simple_language_button);
        viewInSimpleLanguageButton.setOnClickListener(v -> {
            Intent intent = new Intent(FirSummaryActivity.this, UserUnderstandingActivity.class);
            intent.putExtra("RISK_LEVEL", riskLevel);
            intent.putExtra("IPC_SECTIONS", ipcSections);
            intent.putExtra("CASE_TYPE", caseType);
            intent.putExtra("ACCUSED_NAME", accusedName);
            intent.putExtra("POLICE_STATION", policeStation);
            intent.putExtra("FIR_NUMBER", firNumber);
            intent.putExtra("DATE", date);
            intent.putExtra("COMPLAINANT", complainant);
            intent.putExtra("DESCRIPTION", description);
            startActivity(intent);
        });
        
        // Populate Basic Data
        if (fileName != null) subtitle.setText(fileName);
        if (caseType != null) caseTypeText.setText(caseType);
        if (ipcSections != null && sectionInvolvedText != null) sectionInvolvedText.setText(ipcSections);
        if (accusedNameText != null && accusedName != null) accusedNameText.setText(accusedName);
        if (policeStation != null) policeStationText.setText(policeStation);

        setRiskLevel(riskLevel != null ? riskLevel : "Medium");

        // Fetch IPC Details
        if (ipcSections != null && !ipcSections.isEmpty()) {
            fetchIPCDetails(ipcSections);
        }
    }

    private void fetchIPCDetails(String ipcSectionsRaw) {
        java.util.List<String> sectionsList = new java.util.ArrayList<>();
        String[] parts = ipcSectionsRaw.split(",");
        for (String part : parts) {
            String trimmed = part.trim().replaceAll("[^0-9A-Za-z]", ""); // Keep digits and letters
            if (!trimmed.isEmpty()) {
                sectionsList.add(trimmed);
            }
        }
        
        if (sectionsList.isEmpty()) return;

        com.example.firclarity.network.ApiService apiService = 
            com.example.firclarity.network.ApiClient.getClient().create(com.example.firclarity.network.ApiService.class);

        com.example.firclarity.model.IPCRequest request = new com.example.firclarity.model.IPCRequest(sectionsList);
        
        apiService.getIPCDetails(request).enqueue(new retrofit2.Callback<java.util.List<com.example.firclarity.model.IPCSection>>() {
            @Override
            public void onResponse(retrofit2.Call<java.util.List<com.example.firclarity.model.IPCSection>> call, retrofit2.Response<java.util.List<com.example.firclarity.model.IPCSection>> response) {
                 if (response.isSuccessful() && response.body() != null) {
                     for (com.example.firclarity.model.IPCSection section : response.body()) {
                         addIPCCard(section);
                     }
                 }
            }

            @Override
            public void onFailure(retrofit2.Call<java.util.List<com.example.firclarity.model.IPCSection>> call, Throwable t) {
                // Ideally show error toast
                android.util.Log.e("FirSummaryActivity", "API Failed: " + t.getMessage());
            }
        });
    }

    private void addIPCCard(com.example.firclarity.model.IPCSection section) {
        androidx.cardview.widget.CardView card = new androidx.cardview.widget.CardView(this);
        android.widget.LinearLayout.LayoutParams params = new android.widget.LinearLayout.LayoutParams(
                android.widget.LinearLayout.LayoutParams.MATCH_PARENT,
                android.widget.LinearLayout.LayoutParams.WRAP_CONTENT
        );
        params.setMargins(0, 32, 0, 0); // 8dp
        card.setLayoutParams(params);
        card.setRadius(48); // 16dp
        card.setCardElevation(12); // 4dp
        card.setUseCompatPadding(true);

        android.widget.LinearLayout content = new android.widget.LinearLayout(this);
        content.setOrientation(android.widget.LinearLayout.VERTICAL);
        content.setPadding(48, 48, 48, 48); // 16dp
        card.addView(content);

        // Header: Section Number + Badge
        android.widget.LinearLayout header = new android.widget.LinearLayout(this);
        header.setOrientation(android.widget.LinearLayout.HORIZONTAL);
        header.setGravity(android.view.Gravity.CENTER_VERTICAL);
        
        TextView title = new TextView(this);
        title.setText("IPC Section " + section.getSectionNumber());
        title.setTextColor(android.graphics.Color.BLACK);
        title.setTypeface(null, android.graphics.Typeface.BOLD);
        title.setLayoutParams(new android.widget.LinearLayout.LayoutParams(0, android.widget.LinearLayout.LayoutParams.WRAP_CONTENT, 1.0f));
        
        TextView badge = new TextView(this);
        badge.setText(section.getSeverityLevel());
        badge.setPadding(32, 8, 32, 8);
        
        // Dynamic Badge Color
        int badgeBgInfo = R.drawable.label_background_low; 
        int badgeTextColor = android.graphics.Color.parseColor("#1B5E20"); // Green
        
        if ("Medium".equalsIgnoreCase(section.getSeverityLevel())) {
            badgeBgInfo = R.drawable.label_background_medium;
            badgeTextColor = android.graphics.Color.parseColor("#E65100"); // Orange
        } else if ("High".equalsIgnoreCase(section.getSeverityLevel())) {
             badgeBgInfo = R.drawable.label_background_high;
             badgeTextColor = android.graphics.Color.parseColor("#B71C1C"); // Red
        }
        
        badge.setBackgroundResource(badgeBgInfo);
        badge.setTextColor(badgeTextColor);

        header.addView(title);
        header.addView(badge);
        content.addView(header);

        // Description
        TextView desc = new TextView(this);
        desc.setText(section.getDescription());
        desc.setPadding(0, 12, 0, 0);
        content.addView(desc);

        // Meaning Label
        TextView meaningLabel = new TextView(this);
        meaningLabel.setText("Meaning:");
        meaningLabel.setTextColor(android.graphics.Color.BLACK);
        meaningLabel.setPadding(0, 48, 0, 0);
        content.addView(meaningLabel);

        // Meaning Text (Same as Description for now, or use specific field if available)
        TextView meaningText = new TextView(this);
        meaningText.setText(section.getDescription()); // Assuming description is meaning for now
        meaningText.setPadding(0, 12, 0, 0);
        content.addView(meaningText);

        // Punishment Label
        TextView punishmentLabel = new TextView(this);
        punishmentLabel.setText("Punishment:");
        punishmentLabel.setTextColor(android.graphics.Color.BLACK);
        punishmentLabel.setPadding(0, 48, 0, 0);
        content.addView(punishmentLabel);

        // Punishment Text
        TextView punishmentText = new TextView(this);
        punishmentText.setText(section.getPunishment());
        punishmentText.setPadding(0, 12, 0, 0);
        content.addView(punishmentText);

        // Add before the last child (Users Understanding button)
        int childCount = ipcSectionsContainer.getChildCount();
        ipcSectionsContainer.addView(card, childCount - 1);
    }

    private void setRiskLevel(String risk) {
        riskLevelProgressBar.setIndeterminate(false);
        riskLevelText.setVisibility(android.view.View.VISIBLE);
        riskLevelPercentage.setVisibility(android.view.View.VISIBLE);

        switch (risk) {
            case "Low":
                riskLevelProgressBar.setProgress(30);
                riskLevelProgressBar.setProgressDrawable(ContextCompat.getDrawable(this, R.drawable.progress_bar_green));
                riskLevelText.setText("No Risk");
                riskLevelText.setBackgroundResource(R.drawable.label_background_completed);
                riskLevelText.setTextColor(ContextCompat.getColor(this, R.color.risk_no_risk_green));
                riskLevelPercentage.setText("30%");
                riskLevelPercentage.setTextColor(ContextCompat.getColor(this, R.color.risk_no_risk_green));
                bailStatusText.setText("Bailable");
                bailStatusText.setTextColor(android.graphics.Color.parseColor("#4CAF50")); // Green
                break;
            case "Medium":
                riskLevelProgressBar.setProgress(60);
                riskLevelProgressBar.setProgressDrawable(ContextCompat.getDrawable(this, R.drawable.progress_bar_yellow));
                riskLevelText.setText("Medium");
                riskLevelText.setBackgroundResource(R.drawable.label_background_medium);
                riskLevelText.setTextColor(ContextCompat.getColor(this, R.color.risk_medium_yellow));
                riskLevelPercentage.setText("60%");
                riskLevelPercentage.setTextColor(ContextCompat.getColor(this, R.color.risk_medium_yellow));
                bailStatusText.setText("Maybe Bailable");
                bailStatusText.setTextColor(android.graphics.Color.parseColor("#FFA000")); // Orange
                break;
            case "High":
                riskLevelProgressBar.setProgress(90);
                riskLevelProgressBar.setProgressDrawable(ContextCompat.getDrawable(this, R.drawable.progress_bar_red));
                riskLevelText.setText("High");
                riskLevelText.setBackgroundResource(R.drawable.label_background_high);
                riskLevelText.setTextColor(ContextCompat.getColor(this, R.color.risk_low_red));
                riskLevelPercentage.setText("90%");
                riskLevelPercentage.setTextColor(ContextCompat.getColor(this, R.color.risk_low_red));
                bailStatusText.setText("Non-Bailable");
                bailStatusText.setTextColor(android.graphics.Color.parseColor("#D32F2F")); // Red
                break;
        }
    }
}
