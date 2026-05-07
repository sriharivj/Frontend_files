package com.example.firclarity.model;

import com.google.gson.annotations.SerializedName;

public class FirTextRequest {
    @SerializedName("text")
    private String text;

    @SerializedName("user_email")
    private String userEmail;

    @SerializedName("document_id")
    private int documentId;

    public FirTextRequest(String text, String userEmail, int documentId) {
        this.text = text;
        this.userEmail = userEmail;
        this.documentId = documentId;
    }
}
