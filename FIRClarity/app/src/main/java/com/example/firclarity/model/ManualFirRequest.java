package com.example.firclarity.model;

import com.google.gson.annotations.SerializedName;

public class ManualFirRequest {
    @SerializedName("fir_number")
    private String firNumber;
    @SerializedName("police_station")
    private String policeStation;
    @SerializedName("date_of_fir")
    private String dateOfFiling;
    @SerializedName("case_type")
    private String caseType;
    @SerializedName("ipc_sections")
    private String ipcSections;
    @SerializedName("accused_name")
    private String accusedName;
    @SerializedName("case_description")
    private String description;
    @SerializedName("user_email")
    private String userEmail;

    public ManualFirRequest(String firNumber, String policeStation, String dateOfFiling, String caseType, String ipcSections, String accusedName, String description, String userEmail) {
        this.firNumber = firNumber;
        this.policeStation = policeStation;
        this.dateOfFiling = dateOfFiling;
        this.caseType = caseType;
        this.ipcSections = ipcSections;
        this.accusedName = accusedName;
        this.description = description;
        this.userEmail = userEmail;
    }
}
