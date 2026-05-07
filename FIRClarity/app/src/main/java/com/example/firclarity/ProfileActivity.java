package com.example.firclarity;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.view.View;
import android.view.inputmethod.InputMethodManager;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;

public class ProfileActivity extends AppCompatActivity {

    private EditText fullNameEdit, emailEdit, phoneNumberEdit;
    private ImageView editButton;
    private ImageView profileImage;
    private Button saveButton;
    private CardView aboutButton;
    private Button logoutButton;
    private boolean isEditing = false;
    private ActivityResultLauncher<Intent> imagePickerLauncher;
    private Uri currentImageUri = null;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_profile);

        fullNameEdit = findViewById(R.id.full_name_edit);
        emailEdit = findViewById(R.id.email_edit);
        phoneNumberEdit = findViewById(R.id.phone_number_edit);
        editButton = findViewById(R.id.edit_button);
        profileImage = findViewById(R.id.profile_image);
        saveButton = findViewById(R.id.save_button);
        aboutButton = findViewById(R.id.about_button);
        logoutButton = findViewById(R.id.logout_button_bottom);

        setEditingState(false);

        imagePickerLauncher = registerForActivityResult(
                new ActivityResultContracts.StartActivityForResult(),
                result -> {
                    if (result.getResultCode() == Activity.RESULT_OK && result.getData() != null) {
                        Uri selectedImageUri = result.getData().getData();
                        if (selectedImageUri != null) {
                            currentImageUri = selectedImageUri;
                            profileImage.setImageURI(selectedImageUri);
                            profileImage.setPadding(0, 0, 0, 0);
                        }
                    }
                });

        ImageView backArrow = findViewById(R.id.back_arrow);
        backArrow.setOnClickListener(v -> {
            if (isEditing) {
                setEditingState(false);
            } else {
                finish();
            }
        });

        profileImage.setOnClickListener(v -> {
            if(isEditing) {
                Intent intent = new Intent(Intent.ACTION_PICK, MediaStore.Images.Media.EXTERNAL_CONTENT_URI);
                imagePickerLauncher.launch(intent);
            }
        });

        editButton.setOnClickListener(v -> {
            setEditingState(true);
        });

        saveButton.setOnClickListener(v -> {
            updateProfile();
        });

        aboutButton.setOnClickListener(v -> {
            startActivity(new Intent(ProfileActivity.this, AboutActivity.class));
        });

        logoutButton.setOnClickListener(v -> {
            startActivity(new Intent(ProfileActivity.this, LoginActivity.class));
            finishAffinity();
        });

        // Fetch Profile Data
        android.content.SharedPreferences prefs = getSharedPreferences("FIRClientPrefs", MODE_PRIVATE);
        String savedEmail = prefs.getString("user_email", null);
        if (savedEmail != null) {
            fetchProfile(savedEmail);
        }
    }

    private void fetchProfile(String email) {
        com.example.firclarity.network.ApiService apiService = 
                com.example.firclarity.network.ApiClient.getClient().create(com.example.firclarity.network.ApiService.class);

        apiService.getProfile(email).enqueue(new retrofit2.Callback<com.example.firclarity.model.ProfileResponse>() {
            @Override
            public void onResponse(retrofit2.Call<com.example.firclarity.model.ProfileResponse> call, 
                                   retrofit2.Response<com.example.firclarity.model.ProfileResponse> response) {
                if (response.isSuccessful() && response.body() != null) {
                    com.example.firclarity.model.ProfileResponse profile = response.body();
                    fullNameEdit.setText(profile.getFullName());
                    emailEdit.setText(profile.getEmail());
                    phoneNumberEdit.setText(profile.getPhoneNumber());
                    // Note: If URL is returned, we need a library like Glide to load it
                    // String photoUrl = profile.getProfilePhoto();
                }
            }

            @Override
            public void onFailure(retrofit2.Call<com.example.firclarity.model.ProfileResponse> call, Throwable t) {
                android.widget.Toast.makeText(ProfileActivity.this, "Failed to load profile", android.widget.Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void updateProfile() {
        String name = fullNameEdit.getText().toString().trim();
        String email = emailEdit.getText().toString().trim();
        String phone = phoneNumberEdit.getText().toString().trim();

        if (name.isEmpty() || email.isEmpty()) {
            android.widget.Toast.makeText(this, "Name and Email are required", android.widget.Toast.LENGTH_SHORT).show();
            return;
        }

        com.example.firclarity.network.ApiService apiService = 
                com.example.firclarity.network.ApiClient.getClient().create(com.example.firclarity.network.ApiService.class);
        
        // Prepare RequestBody for text fields
        okhttp3.RequestBody nameBody = okhttp3.RequestBody.create(okhttp3.MediaType.parse("text/plain"), name);
        okhttp3.RequestBody emailBody = okhttp3.RequestBody.create(okhttp3.MediaType.parse("text/plain"), email);
        okhttp3.RequestBody phoneBody = okhttp3.RequestBody.create(okhttp3.MediaType.parse("text/plain"), phone);
        
        okhttp3.MultipartBody.Part imagePart = null;
        if (currentImageUri != null) {
            try {
                java.io.File file = com.example.firclarity.utils.FileUtils.getFileFromUri(this, currentImageUri);
                // Determine mime type or default to image/*
                okhttp3.RequestBody requestFile = okhttp3.RequestBody.create(okhttp3.MediaType.parse("image/*"), file);
                imagePart = okhttp3.MultipartBody.Part.createFormData("profile_photo", file.getName(), requestFile);
            } catch (Exception e) {
                e.printStackTrace();
                android.widget.Toast.makeText(this, "Failed to process image", android.widget.Toast.LENGTH_SHORT).show();
            }
        }

        apiService.updateProfile(imagePart, nameBody, emailBody, phoneBody).enqueue(new retrofit2.Callback<com.example.firclarity.model.GeneralResponse>() {
            @Override
            public void onResponse(retrofit2.Call<com.example.firclarity.model.GeneralResponse> call, 
                                   retrofit2.Response<com.example.firclarity.model.GeneralResponse> response) {
                if (response.isSuccessful()) {
                    android.widget.Toast.makeText(ProfileActivity.this, "Profile saved successfully", android.widget.Toast.LENGTH_SHORT).show();
                    setEditingState(false);
                } else {
                    android.widget.Toast.makeText(ProfileActivity.this, "Failed to update profile", android.widget.Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(retrofit2.Call<com.example.firclarity.model.GeneralResponse> call, Throwable t) {
                android.widget.Toast.makeText(ProfileActivity.this, "Network Error: " + t.getMessage(), android.widget.Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void setEditingState(boolean editing) {
        isEditing = editing;

        fullNameEdit.setEnabled(editing);
        emailEdit.setEnabled(editing);
        phoneNumberEdit.setEnabled(editing);

        if (editing) {
            editButton.setVisibility(View.GONE);
            saveButton.setVisibility(View.VISIBLE);
            aboutButton.setVisibility(View.GONE);
            logoutButton.setVisibility(View.GONE);

            fullNameEdit.requestFocus();
            InputMethodManager imm = (InputMethodManager) getSystemService(Context.INPUT_METHOD_SERVICE);
            imm.showSoftInput(fullNameEdit, InputMethodManager.SHOW_IMPLICIT);

            fullNameEdit.setBackgroundResource(R.drawable.edit_text_background);
            emailEdit.setBackgroundResource(R.drawable.edit_text_background);
            phoneNumberEdit.setBackgroundResource(R.drawable.edit_text_background);

        } else {
            editButton.setVisibility(View.VISIBLE);
            saveButton.setVisibility(View.GONE);
            aboutButton.setVisibility(View.VISIBLE);
            logoutButton.setVisibility(View.VISIBLE);

            fullNameEdit.setBackgroundResource(android.R.color.transparent);
            emailEdit.setBackgroundResource(android.R.color.transparent);
            phoneNumberEdit.setBackgroundResource(android.R.color.transparent);
        }
    }

    @Override
    public void onBackPressed() {
        if (isEditing) {
            setEditingState(false);
        } else {
            super.onBackPressed();
        }
    }
}
