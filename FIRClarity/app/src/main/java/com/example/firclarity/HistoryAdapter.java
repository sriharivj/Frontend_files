package com.example.firclarity;

import android.content.Intent;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import java.util.List;

public class HistoryAdapter extends RecyclerView.Adapter<HistoryAdapter.HistoryViewHolder> {

    private final List<HistoryItem> historyItems;
    private final OnHistoryActionListener actionListener;

    public interface OnHistoryActionListener {
        void onView(HistoryItem item);
        void onDelete(HistoryItem item);
    }

    public HistoryAdapter(List<HistoryItem> historyItems, OnHistoryActionListener listener) {
        this.historyItems = historyItems;
        this.actionListener = listener;
    }

    @NonNull
    @Override
    public HistoryViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.history_list_item, parent, false);
        return new HistoryViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull HistoryViewHolder holder, int position) {
        HistoryItem currentItem = historyItems.get(position);
        holder.fileName.setText(currentItem.getFileName());
        holder.policeStation.setText(currentItem.getPoliceStation());
        holder.riskLevel.setText(currentItem.getRiskLevel());
        holder.status.setText(currentItem.getStatus());
        holder.uploadDate.setText(currentItem.getUploadDate());
        holder.caseType.setText(currentItem.getCaseType());

        holder.viewButton.setOnClickListener(v -> {
            if (actionListener != null) actionListener.onView(currentItem);
        });

        holder.deleteButton.setOnClickListener(v -> {
             if (actionListener != null) actionListener.onDelete(currentItem);
        });

        holder.downloadButton.setOnClickListener(v -> {
            generateHistoryPdf(v.getContext(), currentItem);
        });

        holder.reanalyzeButton.setOnClickListener(v -> {
             android.widget.Toast.makeText(v.getContext(), "Re-analyze not implemented yet", android.widget.Toast.LENGTH_SHORT).show();
        });
    }

    @Override
    public int getItemCount() {
        return historyItems.size();
    }

    public static class HistoryViewHolder extends RecyclerView.ViewHolder {
        public TextView fileName;
        public TextView policeStation;
        public TextView riskLevel;
        public TextView status;
        public TextView uploadDate;
        public TextView caseType;
        public Button viewButton;
        public TextView deleteButton;
        public TextView downloadButton;
        public TextView reanalyzeButton;

        public HistoryViewHolder(@NonNull View itemView) {
            super(itemView);
            fileName = itemView.findViewById(R.id.file_name);
            policeStation = itemView.findViewById(R.id.police_station);
            riskLevel = itemView.findViewById(R.id.risk_level);
            status = itemView.findViewById(R.id.status);
            uploadDate = itemView.findViewById(R.id.upload_date);
            caseType = itemView.findViewById(R.id.case_type);
            viewButton = itemView.findViewById(R.id.view_button);
            deleteButton = itemView.findViewById(R.id.delete_button);
            downloadButton = itemView.findViewById(R.id.download_button);
            reanalyzeButton = itemView.findViewById(R.id.reanalyze_button);
        }
    }


    private void generateHistoryPdf(android.content.Context context, HistoryItem item) {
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

        canvas.drawText("FIR History Summary", x, y, titlePaint);
        y += 30;

        canvas.drawText("FIR Number/File: " + item.getFileName(), x, y, paint); y+=20;
        canvas.drawText("Police Station: " + item.getPoliceStation(), x, y, paint); y+=20;
        canvas.drawText("Date: " + item.getUploadDate(), x, y, paint); y+=20;
        canvas.drawText("Risk Level: " + item.getRiskLevel(), x, y, paint); y+=20;
        canvas.drawText("Status: " + item.getStatus(), x, y, paint); y+=20;
        canvas.drawText("Case Type: " + item.getCaseType(), x, y, paint); y+=20;

        pdfDocument.finishPage(myPage);

        String filename = "FIR_History_" + item.getFileName().replaceAll("[^a-zA-Z0-9]", "_") + ".pdf";

        android.content.ContentValues values = new android.content.ContentValues();
        values.put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, filename);
        values.put(android.provider.MediaStore.MediaColumns.MIME_TYPE, "application/pdf");
        values.put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH, android.os.Environment.DIRECTORY_DOWNLOADS);

        android.net.Uri uri = context.getContentResolver().insert(android.provider.MediaStore.Files.getContentUri("external"), values);

        try {
            if (uri != null) {
                java.io.OutputStream outputStream = context.getContentResolver().openOutputStream(uri);
                pdfDocument.writeTo(outputStream);
                pdfDocument.close();
                if (outputStream != null) outputStream.close();
                android.widget.Toast.makeText(context, "PDF Saved to Downloads", android.widget.Toast.LENGTH_LONG).show();
            } else {
                 android.widget.Toast.makeText(context, "Failed to create file", android.widget.Toast.LENGTH_SHORT).show();
            }
        } catch (java.io.IOException e) {
            e.printStackTrace();
            android.widget.Toast.makeText(context, "Error saving PDF: " + e.getMessage(), android.widget.Toast.LENGTH_SHORT).show();
        }
    }
}
