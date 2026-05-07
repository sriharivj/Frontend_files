package com.example.firclarity.model;

import com.google.gson.annotations.SerializedName;

public class HistoryResponse {
    @SerializedName("id")
    public int id;
    
    @SerializedName("fir_number")
    public String firNumber;
    
    @SerializedName("police_station")
    public String policeStation;
    
    @SerializedName("risk_level")
    public String riskLevel;
    
    @SerializedName("status")
    public String status;
    
    @SerializedName("created_at")
    public String createdAt;

    @SerializedName("case_type")
    public String caseType;
    
    @SerializedName("ipc_sections")
    public String ipcSections;

    @SerializedName("accused_name")
    public String accusedName;
}
