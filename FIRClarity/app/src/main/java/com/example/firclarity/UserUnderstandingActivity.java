package com.example.firclarity;

import android.os.Bundle;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.LinearLayout;
import android.widget.Button;
import android.view.View;
import android.graphics.Color;
import androidx.appcompat.app.AppCompatActivity;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

public class UserUnderstandingActivity extends AppCompatActivity {

    private TextView tabOriginal, tabSimple, contentTitle, contentText, statusBox;
    private LinearLayout termsContainer;
    private boolean isOriginalSelected = true;

    // Data Holders
    private String firNumber, policeStation, date, caseType, riskLevel;
    private String complainant, accused, description, ipcSections;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_user_understanding);

        // Initialize UI
        ImageView backArrow = findViewById(R.id.back_arrow);
        tabOriginal = findViewById(R.id.tab_original);
        tabSimple = findViewById(R.id.tab_simple);
        contentTitle = findViewById(R.id.content_title);
        contentText = findViewById(R.id.content_text);
        statusBox = findViewById(R.id.status_box);
        termsContainer = findViewById(R.id.terms_container);
        Button btnDownload = findViewById(R.id.btn_download);

        // Initialize Copy Button
        ImageView btnCopy = findViewById(R.id.btn_copy);
        btnCopy.setOnClickListener(v -> copyToClipboard());

        backArrow.setOnClickListener(v -> finish());
        btnDownload.setOnClickListener(v -> generatePdf());

        // Get Data
        getIntentData();

        // Setup Tabs
        tabOriginal.setOnClickListener(v -> setTab(true));
        tabSimple.setOnClickListener(v -> setTab(false));

        // Load Default (Original)
        setTab(true);
        loadLegalTerms();
    }

    private void getIntentData() {
        android.content.Intent intent = getIntent();
        firNumber = intent.getStringExtra("FIR_NUMBER");
        if (firNumber == null) firNumber = "N/A";

        policeStation = intent.getStringExtra("POLICE_STATION");
        if (policeStation == null) policeStation = "N/A";

        date = intent.getStringExtra("DATE");
        if (date == null) date = "N/A";

        caseType = intent.getStringExtra("CASE_TYPE");
        if (caseType == null) caseType = "N/A";

        riskLevel = intent.getStringExtra("RISK_LEVEL");
        
        complainant = intent.getStringExtra("COMPLAINANT");
        if (complainant == null) complainant = "N/A";

        accused = intent.getStringExtra("ACCUSED_NAME");
        if (accused == null) accused = "N/A";

        description = intent.getStringExtra("DESCRIPTION");
        if (description == null) description = "No description available.";

        ipcSections = intent.getStringExtra("IPC_SECTIONS");
        if (ipcSections == null) ipcSections = "";
    }

    private void setTab(boolean isOriginal) {
        isOriginalSelected = isOriginal;

        if (isOriginal) {
            tabOriginal.setBackgroundResource(R.drawable.toggle_selected);
            tabOriginal.setTextColor(Color.parseColor("#3F51B5")); // Blue
            tabSimple.setBackgroundResource(0);
            tabSimple.setTextColor(Color.parseColor("#FFFFFF")); // White

            contentTitle.setText("Original FIR");
            statusBox.setVisibility(View.GONE);
            loadOriginalContent();
        } else {
            tabSimple.setBackgroundResource(R.drawable.toggle_selected);
            tabSimple.setTextColor(Color.parseColor("#3F51B5"));
            tabOriginal.setBackgroundResource(0);
            tabOriginal.setTextColor(Color.parseColor("#FFFFFF"));

            contentTitle.setText("User Understanding");
            statusBox.setVisibility(View.VISIBLE);
            
            // Dummy status logic based on risk for now
            statusBox.setText("Current Status: " + (riskLevel != null && riskLevel.equals("High") ? "Critical / Immediate Action Required" : "Investigation Underway"));
            
            loadSimpleContent();
        }
    }

    private void loadOriginalContent() {
        StringBuilder sb = new StringBuilder();
        sb.append("First Information Report\n");
        sb.append("Police Station: ").append(policeStation).append("\n");
        sb.append("FIR No: ").append(firNumber).append("\n");
        sb.append("Date: ").append(date).append("\n\n");
        sb.append("Complainant: ").append(complainant).append("\n");
        sb.append("Accused: ").append(accused).append("\n\n");
        sb.append("Details of Offense:\n").append(description).append("\n\n");
        sb.append("Sections Applied:\n");
        
        // Split sections
        String[] sections = ipcSections.split(",");
        for (String sec : sections) {
             String s = sec.trim();
             if (!s.isEmpty()) sb.append("- Section ").append(s).append("\n");
        }
        
        contentText.setText(sb.toString());
    }

    private void loadSimpleContent() {
        StringBuilder sb = new StringBuilder();
        sb.append("First Information Report (Simple Version)\n");
        sb.append("Police Station: ").append(policeStation).append("\n");
        sb.append("FIR Number: ").append(firNumber).append("\n");
        sb.append("Date: ").append(date).append("\n\n");
        
        sb.append("Who complained: ").append(complainant).append("\n");
        sb.append("Who is accused: ").append(accused).append("\n\n");
        
        sb.append("What happened:\n").append(description).append("\n\n");
        
        sb.append("What legal sections are applied:\n");
         // Ideally this comes from a "Simplified Description" mapped to the section
         // For now we list them nicely
        String[] sections = ipcSections.split(",");
        for (String sec : sections) {
             String s = sec.trim();
             if (!s.isEmpty()) {
                 sb.append("- IPC Section ").append(s).append(": (See Legal Terms below for meaning)\n");
             }
        }
        
        contentText.setText(sb.toString());
    }

    private void loadLegalTerms() {
        termsContainer.removeAllViews();
        
        // Static terms plus dynamic based on sections if we had a local DB/map
        // For now, adding static example terms as per screenshot and dynamic placeholder
        
        addTermCard("IPC", "Indian Penal Code - Criminal law of India");
        addTermCard("First Information Report", "First complaint about a crime to police");
        
        // In a real app, we would fetch these descriptions dynamically
        // Since we don't have them in the Intent yet, we can't show specific section meanings here
        // unless we passed them from the Summary.
        
        // Let's add generic ones matching valid sections if present
        if (ipcSections.contains("323")) addTermCard("Section 323", "Punishment for voluntarily causing hurt");
        if (ipcSections.contains("504")) addTermCard("Section 504", "Intentional insult with intent to provoke breach of peace");
        if (ipcSections.contains("506")) addTermCard("Section 506", "Criminal intimidation");
        if (ipcSections.contains("304")) addTermCard("Section 304", "Punishment for culpable homicide not amounting to murder");
        if (ipcSections.contains("304A") || ipcSections.contains("304-A")) addTermCard("Section 304A", "Causing death by negligence");
        if (ipcSections.contains("279")) addTermCard("Section 279", "Rash driving or riding on a public way");
        if (ipcSections.contains("337")) addTermCard("Section 337", "Causing hurt by act endangering life or personal safety of others");
        if (ipcSections.contains("338")) addTermCard("Section 338", "Causing grievous hurt by act endangering life or personal safety of others");

    }

    private void addTermCard(String title, String desc) {
        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setBackgroundResource(R.drawable.rounded_card_background); // Need to create or use simpler approach
        // Using a CardView programmatically is tedious, let's use a simpler background or existing drawable if any
        // Assuming we can just style it simply
        
        // Simulating the blue left border card
        LinearLayout inner = new LinearLayout(this);
        inner.setOrientation(LinearLayout.VERTICAL);
        // inner.setBackgroundColor(Color.parseColor("#F1F8E9")); // Light Blueish
        android.graphics.drawable.GradientDrawable gd = new android.graphics.drawable.GradientDrawable();
        gd.setColor(Color.parseColor("#F1F8E9"));
        gd.setCornerRadius(8);
        inner.setBackground(gd);

        inner.setPadding(16, 16, 16, 16);
        
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        params.setMargins(0, 0, 0, 16);
        inner.setLayoutParams(params);
        
        // Create left border effect (hacky without custom drawable xml)
        // Actually the screenshot has a blue bar on the left. 
        // We can do a Horizontal Layout: [Blue Bar] [Content]
        
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setBackground(gd);
        row.setLayoutParams(params);
        
        View bar = new View(this);
        bar.setLayoutParams(new LinearLayout.LayoutParams(12, LinearLayout.LayoutParams.MATCH_PARENT));
        bar.setBackgroundColor(Color.parseColor("#3F51B5"));
        
        LinearLayout content = new LinearLayout(this);
        content.setOrientation(LinearLayout.VERTICAL);
        content.setPadding(16, 16, 16, 16);
        
        TextView tTitle = new TextView(this);
        tTitle.setText(title);
        tTitle.setTypeface(null, android.graphics.Typeface.BOLD);
        tTitle.setTextColor(Color.BLACK);
        tTitle.setTextSize(16);
        
        TextView tDesc = new TextView(this);
        tDesc.setText(desc);
        tDesc.setTextColor(Color.parseColor("#616161"));
        tDesc.setTextSize(14);
        
        content.addView(tTitle);
        content.addView(tDesc);
        
        row.addView(bar);
        row.addView(content);

        termsContainer.addView(row);
    }

    private void copyToClipboard() {
        android.content.ClipboardManager clipboard = (android.content.ClipboardManager) getSystemService(android.content.Context.CLIPBOARD_SERVICE);
        android.content.ClipData clip = android.content.ClipData.newPlainText("FIR Content", contentText.getText().toString());
        clipboard.setPrimaryClip(clip);
        android.widget.Toast.makeText(this, "Copied to clipboard", android.widget.Toast.LENGTH_SHORT).show();
    }

    private void generatePdf() {
        android.graphics.pdf.PdfDocument pdfDocument = new android.graphics.pdf.PdfDocument();
        android.graphics.Paint paint = new android.graphics.Paint();
        android.graphics.Paint titlePaint = new android.graphics.Paint();

        android.graphics.pdf.PdfDocument.PageInfo myPageInfo = new android.graphics.pdf.PdfDocument.PageInfo.Builder(595, 842, 1).create();
        android.graphics.pdf.PdfDocument.Page myPage = pdfDocument.startPage(myPageInfo);
        android.graphics.Canvas canvas = myPage.getCanvas();

        titlePaint.setTypeface(android.graphics.Typeface.create(android.graphics.Typeface.DEFAULT, android.graphics.Typeface.BOLD));
        titlePaint.setTextSize(16);
        titlePaint.setColor(android.graphics.Color.BLACK);

        paint.setTypeface(android.graphics.Typeface.create(android.graphics.Typeface.DEFAULT, android.graphics.Typeface.NORMAL));
        paint.setTextSize(12);
        paint.setColor(android.graphics.Color.BLACK);

        int x = 40, y = 50;

        // Title
        canvas.drawText("FIR User Understanding Summary", x, y, titlePaint);
        y += 30;

        // Content - Simple wrapping logic (very basic)
        String content = contentText.getText().toString();
        String[] lines = content.split("\n");
        
        for (String line : lines) {
            // Split long lines roughly
            if (line.length() > 80) {
                int start = 0;
                while (start < line.length()) {
                     int end = Math.min(start + 80, line.length());
                     canvas.drawText(line.substring(start, end), x, y, paint);
                     y += 20;
                     start += 80;
                     if (y > 800) { // New Page needed (omitted for simplicity, just stop)
                         break;
                     }
                }
            } else {
                 canvas.drawText(line, x, y, paint);
                 y += 20;
            }
            if (y > 800) break; 
        }

        pdfDocument.finishPage(myPage);

        // Save
        String filename = "FIR_Summary_" + firNumber.replace("/", "_") + ".pdf";
        
        // Save to Downloads using MediaStore
        android.content.ContentValues values = new android.content.ContentValues();
        values.put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, filename);
        values.put(android.provider.MediaStore.MediaColumns.MIME_TYPE, "application/pdf");
        values.put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH, android.os.Environment.DIRECTORY_DOWNLOADS);

        android.net.Uri uri = getContentResolver().insert(android.provider.MediaStore.Files.getContentUri("external"), values);

        try {
            if (uri != null) {
                java.io.OutputStream outputStream = getContentResolver().openOutputStream(uri);
                pdfDocument.writeTo(outputStream);
                pdfDocument.close();
                if (outputStream != null) outputStream.close();
                android.widget.Toast.makeText(this, "PDF Saved to Downloads", android.widget.Toast.LENGTH_LONG).show();
            } else {
                 android.widget.Toast.makeText(this, "Failed to create file", android.widget.Toast.LENGTH_SHORT).show();
            }
        } catch (java.io.IOException e) {
            e.printStackTrace();
            android.widget.Toast.makeText(this, "Error saving PDF: " + e.getMessage(), android.widget.Toast.LENGTH_SHORT).show();
        }
    }
}
