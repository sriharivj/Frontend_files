package com.example.firclarity;

import android.os.Bundle;
import android.widget.ImageView;

import androidx.appcompat.app.AppCompatActivity;

public class ManualFirEntryActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_manual_fir_entry);

        ImageView backArrow = findViewById(R.id.back_arrow);
        backArrow.setOnClickListener(v -> finish());

        android.widget.EditText firNumberInput = findViewById(R.id.fir_number_input);
        android.widget.EditText policeStationInput = findViewById(R.id.police_station_input);
        android.widget.EditText dateOfFilingInput = findViewById(R.id.date_of_filing_input);
        android.widget.EditText caseTypeInput = findViewById(R.id.case_type_input);
        android.widget.LinearLayout ipcSectionsContainer = findViewById(R.id.ipc_sections_container);
        android.widget.EditText ipcSectionsInput = findViewById(R.id.ipc_sections_input); // First one
        android.widget.EditText accusedNameInput = findViewById(R.id.accused_name_input);
        android.widget.EditText descriptionInput = findViewById(R.id.description_input);
        android.widget.Button submitButton = findViewById(R.id.submit_button);
        android.widget.TextView btnAddSection = findViewById(R.id.btn_add_section);

        // Add Section Logic
        btnAddSection.setOnClickListener(v -> {
            android.widget.EditText newSection = new android.widget.EditText(ManualFirEntryActivity.this);
            android.widget.LinearLayout.LayoutParams params = new android.widget.LinearLayout.LayoutParams(
                android.widget.LinearLayout.LayoutParams.MATCH_PARENT,
                android.widget.LinearLayout.LayoutParams.WRAP_CONTENT
            );
            params.setMargins(0, 16, 0, 0); // 8dp approx
            newSection.setLayoutParams(params);
            newSection.setBackgroundResource(R.drawable.edit_text_background);
            newSection.setPadding(32, 32, 32, 32); // 12dp approx
            newSection.setHint("e.g., 302");
            
            ipcSectionsContainer.addView(newSection);
        });

        submitButton.setOnClickListener(v -> {
            String fir = firNumberInput.getText().toString().trim();
            String ps = policeStationInput.getText().toString().trim();
            String date = dateOfFilingInput.getText().toString().trim();
            String type = caseTypeInput.getText().toString().trim();
            
            // Collect all IPC sections
            StringBuilder ipcsBuilder = new StringBuilder();
            for (int i = 0; i < ipcSectionsContainer.getChildCount(); i++) {
                android.view.View child = ipcSectionsContainer.getChildAt(i);
                if (child instanceof android.widget.EditText) {
                    String s = ((android.widget.EditText) child).getText().toString().trim();
                    if (!s.isEmpty()) {
                        if (ipcsBuilder.length() > 0) ipcsBuilder.append(", ");
                        ipcsBuilder.append(s);
                    }
                }
            }
            String ipcs = ipcsBuilder.toString();
            
            String accused = accusedNameInput.getText().toString().trim();
            String desc = descriptionInput.getText().toString().trim();

            if (fir.isEmpty() || ps.isEmpty() || type.isEmpty() || ipcs.isEmpty() || accused.isEmpty()) {
                android.widget.Toast.makeText(ManualFirEntryActivity.this, "Please fill all required fields", android.widget.Toast.LENGTH_SHORT).show();
                return;
            }

            // Convert Date format dd-mm-yyyy -> yyyy-mm-dd
            String formattedDate = date;
            try {
                java.text.SimpleDateFormat inputFormat = new java.text.SimpleDateFormat("dd-mm-yyyy", java.util.Locale.getDefault());
                java.text.SimpleDateFormat outputFormat = new java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.getDefault());
                java.util.Date parsedDate = inputFormat.parse(date);
                if (parsedDate != null) {
                    formattedDate = outputFormat.format(parsedDate);
                }
            } catch (java.text.ParseException e) {
                // If parsing fails, try sending as is or handle error
                e.printStackTrace();
            }

            final String finalFormattedDate = formattedDate;
            com.example.firclarity.model.ManualFirRequest request = new com.example.firclarity.model.ManualFirRequest(
                fir, ps, finalFormattedDate, type, ipcs, accused, desc, getSharedPreferences("FIRClientPrefs", MODE_PRIVATE).getString("user_email", "unknown")
            );

            com.example.firclarity.network.ApiService apiService = com.example.firclarity.network.ApiClient.getClient().create(com.example.firclarity.network.ApiService.class);
            apiService.createManualFir(request).enqueue(new retrofit2.Callback<com.example.firclarity.model.FirAnalysisResponse>() {
                @Override
                public void onResponse(retrofit2.Call<com.example.firclarity.model.FirAnalysisResponse> call, retrofit2.Response<com.example.firclarity.model.FirAnalysisResponse> response) {
                    if (response.isSuccessful() && response.body() != null) {
                        android.widget.Toast.makeText(ManualFirEntryActivity.this, "Details saved and analyzed!", android.widget.Toast.LENGTH_SHORT).show();
                        
                        com.example.firclarity.model.FirAnalysisResponse.AnalysisResult result = response.body().getAnalysisResult();

                        // Navigate to Summary with the entered data
                        android.content.Intent intent = new android.content.Intent(ManualFirEntryActivity.this, FirSummaryActivity.class);
                        
                        if (result != null) {
                            intent.putExtra("RISK_LEVEL", result.riskLevel); 
                            intent.putExtra("IPC_SECTIONS", result.ipcSections);
                            intent.putExtra("CASE_TYPE", result.caseType);
                            intent.putExtra("ACCUSED_NAME", result.accusedName);
                            intent.putExtra("POLICE_STATION", result.policeStation);
                            // Passing AI Summary if FirSummaryActivity is updated to show it, or we can use it to fetch more details
                            // intent.putExtra("AI_SUMMARY", result.aiSummary);
                        } else {
                            // Fallback
                            intent.putExtra("RISK_LEVEL", "Medium"); 
                            intent.putExtra("IPC_SECTIONS", ipcs);
                            intent.putExtra("CASE_TYPE", type);
                            intent.putExtra("ACCUSED_NAME", accused);
                            intent.putExtra("POLICE_STATION", ps);
                        }
                        
                        intent.putExtra("FIR_NUMBER", fir);
                        intent.putExtra("DATE", finalFormattedDate);
                        intent.putExtra("DESCRIPTION", desc);
                        intent.putExtra("FILE_NAME", "Manual Entry: " + fir);
                        startActivity(intent);
                        finish();
                    } else {
                        android.widget.Toast.makeText(ManualFirEntryActivity.this, "Failed to save: " + response.message(), android.widget.Toast.LENGTH_SHORT).show();
                    }
                }

                @Override
                public void onFailure(retrofit2.Call<com.example.firclarity.model.FirAnalysisResponse> call, Throwable t) {
                    android.widget.Toast.makeText(ManualFirEntryActivity.this, "Network Error: " + t.getMessage(), android.widget.Toast.LENGTH_SHORT).show();
                }
            });
        });
    }
}
