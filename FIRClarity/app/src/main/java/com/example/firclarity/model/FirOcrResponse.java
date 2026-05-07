package com.example.firclarity.model;

import com.google.gson.annotations.SerializedName;

public class FirOcrResponse {
    @SerializedName("message")
    private String message;
    
    @SerializedName("extracted_text")
    private String extractedText;
    
    @SerializedName("document_id")
    private int documentId;
    
    @SerializedName("document_url")
    private String documentUrl;

    public String getMessage() {
        return message;
    }

    public String getExtractedText() {
        return extractedText;
    }

    public int getDocumentId() {
        return documentId;
    }

    public String getDocumentUrl() {
        return documentUrl;
    }
}
