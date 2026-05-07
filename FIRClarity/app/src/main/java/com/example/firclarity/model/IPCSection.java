package com.example.firclarity.model;

import com.google.gson.annotations.SerializedName;

public class IPCSection {
    @SerializedName("section_number")
    private String sectionNumber;

    @SerializedName("section_name")
    private String sectionName;

    @SerializedName("description")
    private String description;

    @SerializedName("punishment")
    private String punishment;

    @SerializedName("bailable_status")
    private String bailableStatus;

    @SerializedName("severity")
    private String severity;
    
    @SerializedName("severity_level")
    private String severityLevel;

    public String getSectionNumber() { return sectionNumber; }
    public String getSectionName() { return sectionName; }
    public String getDescription() { return description; }
    public String getPunishment() { return punishment; }
    public String getBailableStatus() { return bailableStatus; }
    public String getSeverity() { return severity; }
    public String getSeverityLevel() { return severityLevel; }
}
