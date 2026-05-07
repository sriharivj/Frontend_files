package com.example.firclarity;

import android.animation.ObjectAnimator;
import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.widget.ImageView;
import android.widget.ProgressBar;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

public class AnalyzingFirActivity extends AppCompatActivity {

    private int currentStep = 0;
    private final Handler handler = new Handler(Looper.getMainLooper());

    private ImageView uploadingCheck;
    private ImageView detectingCheck;
    private ImageView severityCheck;
    private ImageView completeCheck;
    private ProgressBar progressBar;
    private TextView progressText;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_analyzing_fir);

        uploadingCheck = findViewById(R.id.uploading_check);
        detectingCheck = findViewById(R.id.detecting_check);
        severityCheck = findViewById(R.id.severity_check);
        completeCheck = findViewById(R.id.complete_check);
        progressBar = findViewById(R.id.progress_bar);
        progressText = findViewById(R.id.progress_text);

        startProgressAnimation(); // Keep animation for visuals

        String fileUriString = getIntent().getStringExtra("file_uri");
        if (fileUriString != null) {
            uploadFirImage(android.net.Uri.parse(fileUriString));
        } else {
             // Fallback or Manual entry case? 
             // For now assume image upload.
        }
    }



    private com.example.firclarity.model.FirAnalysisResponse.AnalysisResult analysisResult;
    private boolean isAnimationComplete = false;
    private boolean isApiComplete = false;

    private void startProgressAnimation() {
        handler.postDelayed(() -> {
            currentStep++;
            updateProgress();
            if (currentStep < 4) {
                startProgressAnimation();
            } else {
                isAnimationComplete = true;
                checkAndNavigate();
            }
        }, 1000);
    }

    private void checkAndNavigate() {
        if (isAnimationComplete && isApiComplete && analysisResult != null) {
            handler.postDelayed(() -> {
                android.widget.Toast.makeText(AnalyzingFirActivity.this, "Analysis Successful!", android.widget.Toast.LENGTH_SHORT).show();
                Intent intent = new Intent(AnalyzingFirActivity.this, FirSummaryActivity.class);
                intent.putExtra("RISK_LEVEL", analysisResult.riskLevel);
                intent.putExtra("IPC_SECTIONS", analysisResult.ipcSections);
                intent.putExtra("CASE_TYPE", analysisResult.caseType);
                intent.putExtra("ACCUSED_NAME", analysisResult.accusedName);
                intent.putExtra("POLICE_STATION", analysisResult.policeStation);
                // Also passing file Name if available, though we don't have it easily here unless we parse URI again or store it.
                // intent.putExtra("FILE_NAME", ...); 
                startActivity(intent);
                finish();
            }, 500);
        } else if (isAnimationComplete && !isApiComplete) {
            // Animation done but API still running. Show "Finalizing..." or just wait.
            progressText.setText("Finalizing analysis...");
        }
    }

    private void uploadFirImage(android.net.Uri fileUri) {
        try {
            // Get Email from SharedPreferences
            android.content.SharedPreferences prefs = getSharedPreferences("FIRClientPrefs", MODE_PRIVATE);
            String emailStr = prefs.getString("user_email", "guest@example.com");

            // Create a temporary file to upload
            java.io.File file = createTempFileFromUri(fileUri);
            
            // Determine MIME type
            String mimeType = getContentResolver().getType(fileUri);
            if (mimeType == null) {
                String path = file.getPath();
                if (path.endsWith(".jpg") || path.endsWith(".jpeg")) mimeType = "image/jpeg";
                else if (path.endsWith(".png")) mimeType = "image/png";
                else if (path.endsWith(".pdf")) mimeType = "application/pdf";
                else mimeType = "application/octet-stream";
            }

            okhttp3.RequestBody requestFile = okhttp3.RequestBody.create(okhttp3.MediaType.parse(mimeType), file);
            okhttp3.MultipartBody.Part body = okhttp3.MultipartBody.Part.createFormData("document", file.getName(), requestFile);
            okhttp3.RequestBody email = okhttp3.RequestBody.create(okhttp3.MediaType.parse("text/plain"), emailStr);

            com.example.firclarity.network.ApiService apiService = com.example.firclarity.network.ApiClient.getClient().create(com.example.firclarity.network.ApiService.class);
            apiService.analyzeFirImage(body, email).enqueue(new retrofit2.Callback<com.example.firclarity.model.FirAnalysisResponse>() {
                @Override
                public void onResponse(retrofit2.Call<com.example.firclarity.model.FirAnalysisResponse> call, retrofit2.Response<com.example.firclarity.model.FirAnalysisResponse> response) {
                    if (response.isSuccessful() && response.body() != null) {
                        analysisResult = response.body().getAnalysisResult();
                        isApiComplete = true;
                        checkAndNavigate();
                    } else {
                        android.widget.Toast.makeText(AnalyzingFirActivity.this, "Analysis Failed: " + response.message(), android.widget.Toast.LENGTH_SHORT).show();
                        // Close activity on failure after a delay?
                        new Handler(Looper.getMainLooper()).postDelayed(AnalyzingFirActivity.this::finish, 2000);
                    }
                }

                @Override
                public void onFailure(retrofit2.Call<com.example.firclarity.model.FirAnalysisResponse> call, Throwable t) {
                    android.widget.Toast.makeText(AnalyzingFirActivity.this, "Network Error: " + t.getMessage(), android.widget.Toast.LENGTH_LONG).show();
                    new Handler(Looper.getMainLooper()).postDelayed(AnalyzingFirActivity.this::finish, 2000);
                }
            });

        } catch (Exception e) {
            e.printStackTrace();
            android.widget.Toast.makeText(this, "File Error: " + e.getMessage(), android.widget.Toast.LENGTH_SHORT).show();
        }
    }

    private java.io.File createTempFileFromUri(android.net.Uri uri) throws java.io.IOException {
        android.content.ContentResolver resolver = getContentResolver();
        java.io.InputStream inputStream = resolver.openInputStream(uri);
        String mimeType = resolver.getType(uri);
        String extension = ".tmp";
        if (mimeType != null) {
            if (mimeType.equals("image/jpeg")) extension = ".jpg";
            else if (mimeType.equals("image/png")) extension = ".png";
            else if (mimeType.equals("application/pdf")) extension = ".pdf";
        }
        
        java.io.File tempFile = java.io.File.createTempFile("upload", extension, getCacheDir());
        java.io.FileOutputStream outputStream = new java.io.FileOutputStream(tempFile);
        
        byte[] buffer = new byte[4096];
        int bytesRead;
        while ((bytesRead = inputStream.read(buffer)) != -1) {
            outputStream.write(buffer, 0, bytesRead);
        }
        
        outputStream.close();
        inputStream.close();
        return tempFile;
    }

    private void updateProgress() {
        switch (currentStep) {
            case 1:
                uploadingCheck.setVisibility(View.VISIBLE);
                animateProgress(25);
                break;
            case 2:
                detectingCheck.setVisibility(View.VISIBLE);
                animateProgress(50);
                break;
            case 3:
                severityCheck.setVisibility(View.VISIBLE);
                animateProgress(75);
                break;
            case 4:
                completeCheck.setVisibility(View.VISIBLE);
                animateProgress(100);
                break;
        }
    }

    private void animateProgress(int progress) {
        ObjectAnimator.ofInt(progressBar, "progress", progress)
                .setDuration(500)
                .start();
        progressText.setText(progress + "%");
    }
}
