package com.example.firclarity;

import android.annotation.SuppressLint;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;
import androidx.core.content.FileProvider;

import java.io.File;
import java.io.IOException;
import java.text.SimpleDateFormat;
import java.util.Date;

public class UploadFirActivity extends AppCompatActivity {

    private ActivityResultLauncher<Intent> filePickerLauncher;
    private ActivityResultLauncher<Uri> takePictureLauncher;
    private Uri currentPhotoUri;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_upload_fir);

        filePickerLauncher = registerForActivityResult(
                new ActivityResultContracts.StartActivityForResult(),
                result -> {
                    if (result.getResultCode() == RESULT_OK && result.getData() != null) {
                        Uri fileUri = result.getData().getData();
                        if (fileUri != null) {
                            // showFilePreviewDialog(fileUri); // Old flow
                            startCrop(fileUri); // New flow: Crop first
                        }
                    }
                });

        takePictureLauncher = registerForActivityResult(
                new ActivityResultContracts.TakePicture(),
                result -> {
                    if (result) {
                        // showFilePreviewDialog(currentPhotoUri); // Old flow
                        startCrop(currentPhotoUri); // New flow: Crop first
                    }
                });

        ImageView backArrow = findViewById(R.id.back_arrow);
        backArrow.setOnClickListener(v -> finish());

        CardView manualEntryCard = findViewById(R.id.manual_entry_card);
        manualEntryCard.setOnClickListener(v -> startActivity(new Intent(UploadFirActivity.this, ManualFirEntryActivity.class)));

        View.OnClickListener filePickerClickListener = v -> {
            Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
            intent.setType("*/*");
            String[] mimeTypes = {"application/pdf", "image/jpeg", "image/png"};
            intent.putExtra(Intent.EXTRA_MIME_TYPES, mimeTypes);
            filePickerLauncher.launch(intent);
        };

        CardView uploadFileCard = findViewById(R.id.upload_file_card);
        uploadFileCard.setOnClickListener(filePickerClickListener);

        Button clickToSelectButton = findViewById(R.id.click_to_select_button);
        clickToSelectButton.setOnClickListener(filePickerClickListener);

        CardView takePhotoCard = findViewById(R.id.take_photo_card);
        takePhotoCard.setOnClickListener(v -> {
            try {
                currentPhotoUri = createImageFile();
                takePictureLauncher.launch(currentPhotoUri);
            } catch (IOException e) {
                e.printStackTrace();
            }
        });
    }

    private void showFilePreviewDialog(Uri fileUri) {
        AlertDialog.Builder builder = new AlertDialog.Builder(this);
        LayoutInflater inflater = this.getLayoutInflater();
        View dialogView = inflater.inflate(R.layout.dialog_file_preview, null);
        builder.setView(dialogView);

        final AlertDialog dialog = builder.create();

        TextView fileName = dialogView.findViewById(R.id.file_name_label);
        TextView fileSize = dialogView.findViewById(R.id.file_size_label);
        ImageView filePreviewImage = dialogView.findViewById(R.id.file_preview_image);

        fileName.setText("File Name: " + getFileName(fileUri));
        fileSize.setText("File Size: " + getFileSize(fileUri));

        if (fileUri.toString().contains("image") || getFileName(fileUri).endsWith(".jpg") || getFileName(fileUri).endsWith(".png")) {
            filePreviewImage.setImageURI(fileUri);
        } else {
            filePreviewImage.setImageResource(R.drawable.ic_baseline_insert_drive_file_24);
        }

        ImageView closeButton = dialogView.findViewById(R.id.close_button);
        closeButton.setOnClickListener(v -> dialog.dismiss());

        Button uploadAndAnalyzeButton = dialogView.findViewById(R.id.upload_and_analyze_button);
        uploadAndAnalyzeButton.setOnClickListener(v -> {
            Intent intent = new Intent(UploadFirActivity.this, AnalyzingFirActivity.class);
            intent.putExtra("file_uri", fileUri.toString());
            startActivity(intent);
            dialog.dismiss();
        });

        dialog.show();
    }

    @SuppressLint("Range")
    private String getFileName(Uri uri) {
        String result = null;
        if (uri.getScheme().equals("content")) {
            try (Cursor cursor = getContentResolver().query(uri, null, null, null, null)) {
                if (cursor != null && cursor.moveToFirst()) {
                    result = cursor.getString(cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME));
                }
            }
        }
        if (result == null) {
            result = uri.getPath();
            int cut = result.lastIndexOf('/');
            if (cut != -1) {
                result = result.substring(cut + 1);
            }
        }
        return result;
    }

    @SuppressLint("Range")
    private String getFileSize(Uri uri) {
        String fileSizeString = "Unknown";
        try (Cursor cursor = getContentResolver().query(uri, null, null, null, null)) {
            if (cursor != null && cursor.moveToFirst()) {
                int sizeIndex = cursor.getColumnIndex(OpenableColumns.SIZE);
                if (!cursor.isNull(sizeIndex)) {
                    long size = cursor.getLong(sizeIndex);
                    fileSizeString = android.text.format.Formatter.formatFileSize(this, size);
                }
            }
        }
        return fileSizeString;
    }

    private Uri createImageFile() throws IOException {
        String timeStamp = new SimpleDateFormat("yyyyMMdd_HHmmss").format(new Date());
        String imageFileName = "JPEG_" + timeStamp + "_";
        File storageDir = getExternalFilesDir(Environment.DIRECTORY_PICTURES);
        File image = File.createTempFile(
                imageFileName,  /* prefix */
                ".jpg",         /* suffix */
                storageDir      /* directory */
        );

        return FileProvider.getUriForFile(this,
                "com.example.firclarity.provider",
                image);
    }


    private void startCrop(Uri uri) {
        String timeStamp = new SimpleDateFormat("yyyyMMdd_HHmmss").format(new Date());
        String imageFileName = "CROPPED_" + timeStamp + ".jpg";
        Uri destinationUri = Uri.fromFile(new File(getCacheDir(), imageFileName));

        com.yalantis.ucrop.UCrop.Options options = new com.yalantis.ucrop.UCrop.Options();
        options.setToolbarColor(getResources().getColor(R.color.colorPrimary));
        options.setStatusBarColor(getResources().getColor(R.color.colorPrimaryDark));
        options.setToolbarWidgetColor(getResources().getColor(android.R.color.white));
        options.setFreeStyleCropEnabled(true);

        com.yalantis.ucrop.UCrop.of(uri, destinationUri)
                .withOptions(options)
                .start(this);
    }

    @Override
    public void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (resultCode == RESULT_OK && requestCode == com.yalantis.ucrop.UCrop.REQUEST_CROP) {
            final Uri resultUri = com.yalantis.ucrop.UCrop.getOutput(data);
            if (resultUri != null) {
                showFilePreviewDialog(resultUri);
            }
        } else if (resultCode == com.yalantis.ucrop.UCrop.RESULT_ERROR) {
            final Throwable cropError = com.yalantis.ucrop.UCrop.getError(data);
            if (cropError != null) {
                cropError.printStackTrace();
            }
        }
    }
}
