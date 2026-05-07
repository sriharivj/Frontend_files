package com.example.firclarity;

import android.os.Bundle;
import android.widget.ImageView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import java.util.ArrayList;
import java.util.List;

public class MyFirHistoryActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_my_fir_history);

        ImageView backArrow = findViewById(R.id.back_arrow);
        backArrow.setOnClickListener(v -> finish());

        RecyclerView recyclerView = findViewById(R.id.history_recycler_view);
        recyclerView.setLayoutManager(new LinearLayoutManager(this));

        // Get Email
        android.content.SharedPreferences prefs = getSharedPreferences("FIRClientPrefs", MODE_PRIVATE);
        String savedEmail = prefs.getString("user_email", null);

        if (savedEmail != null) {
            fetchHistory(savedEmail, recyclerView);
        } else {
             android.widget.Toast.makeText(this, "User not logged in", android.widget.Toast.LENGTH_SHORT).show();
        }
    }

    private void fetchHistory(String email, RecyclerView recyclerView) {
        com.example.firclarity.network.ApiService apiService = 
                com.example.firclarity.network.ApiClient.getClient().create(com.example.firclarity.network.ApiService.class);

        apiService.getHistory(email).enqueue(new retrofit2.Callback<java.util.List<com.example.firclarity.model.HistoryResponse>>() {
            @Override
            public void onResponse(retrofit2.Call<java.util.List<com.example.firclarity.model.HistoryResponse>> call, 
                                   retrofit2.Response<java.util.List<com.example.firclarity.model.HistoryResponse>> response) {
                if (response.isSuccessful() && response.body() != null) {
                    List<HistoryItem> historyItems = new ArrayList<>();
                    for (com.example.firclarity.model.HistoryResponse item : response.body()) {
                        historyItems.add(new HistoryItem(
                            item.id,
                            item.firNumber != null ? item.firNumber : "FIR #" + item.id, // Use FIR Num or ID
                            item.policeStation != null ? item.policeStation : "N/A",
                            item.riskLevel != null ? item.riskLevel : "Unknown",
                            item.status != null ? item.status : "Completed",
                            item.createdAt != null ? item.createdAt : "N/A",
                            item.caseType != null ? item.caseType : "N/A",
                            item.ipcSections != null ? item.ipcSections : "",
                            item.accusedName != null ? item.accusedName : "N/A"
                        ));
                    }
                    setupAdapter(recyclerView, historyItems);
                } else {
                     android.widget.Toast.makeText(MyFirHistoryActivity.this, "Failed: " + response.code() + " " + response.message(), android.widget.Toast.LENGTH_LONG).show();
                }
            }

            @Override
            public void onFailure(retrofit2.Call<java.util.List<com.example.firclarity.model.HistoryResponse>> call, Throwable t) {
                android.widget.Toast.makeText(MyFirHistoryActivity.this, "Network Error: " + t.getMessage(), android.widget.Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void setupAdapter(RecyclerView recyclerView, List<HistoryItem> items) {
        HistoryAdapter adapter = new HistoryAdapter(items, new HistoryAdapter.OnHistoryActionListener() {
            @Override
            public void onView(HistoryItem item) {
                android.content.Intent intent = new android.content.Intent(MyFirHistoryActivity.this, FirSummaryActivity.class);
                intent.putExtra("RISK_LEVEL", item.getRiskLevel());
                intent.putExtra("POLICE_STATION", item.getPoliceStation());
                intent.putExtra("CASE_TYPE", item.getCaseType());
                intent.putExtra("IPC_SECTIONS", item.getIpcSections());
                intent.putExtra("ACCUSED_NAME", item.getAccusedName());
                intent.putExtra("FILE_NAME", item.getFileName());
                startActivity(intent);
            }

            @Override
            public void onDelete(HistoryItem item) {
                deleteHistoryItem(item, items, recyclerView);
            }
        });
        recyclerView.setAdapter(adapter);
    }

    private void deleteHistoryItem(HistoryItem item, List<HistoryItem> items, RecyclerView recyclerView) {
         com.example.firclarity.network.ApiService apiService = 
                com.example.firclarity.network.ApiClient.getClient().create(com.example.firclarity.network.ApiService.class);
         
         apiService.deleteHistory(item.getId()).enqueue(new retrofit2.Callback<Void>() {
             @Override
             public void onResponse(retrofit2.Call<Void> call, retrofit2.Response<Void> response) {
                 if (response.isSuccessful()) {
                      items.remove(item);
                      recyclerView.getAdapter().notifyDataSetChanged();
                      android.widget.Toast.makeText(MyFirHistoryActivity.this, "History deleted", android.widget.Toast.LENGTH_SHORT).show();
                 } else {
                     android.widget.Toast.makeText(MyFirHistoryActivity.this, "Failed to delete", android.widget.Toast.LENGTH_SHORT).show();
                 }
             }

             @Override
             public void onFailure(retrofit2.Call<Void> call, Throwable t) {
                android.widget.Toast.makeText(MyFirHistoryActivity.this, "Network Error", android.widget.Toast.LENGTH_SHORT).show();
             }
         });
    }
}
