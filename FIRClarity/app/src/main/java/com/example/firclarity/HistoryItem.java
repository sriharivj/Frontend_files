package com.example.firclarity;

public class HistoryItem {
    private int id;
    private String fileName;
    private String policeStation;
    private String riskLevel;
    private String status;
    private String uploadDate;
    private String caseType;
    private String ipcSections;
    private String accusedName;

    public HistoryItem(int id, String fileName, String policeStation, String riskLevel, String status, String uploadDate, String caseType, String ipcSections, String accusedName) {
        this.id = id;
        this.fileName = fileName;
        this.policeStation = policeStation;
        this.riskLevel = riskLevel;
        this.status = status;
        this.uploadDate = uploadDate;
        this.caseType = caseType;
        this.ipcSections = ipcSections;
        this.accusedName = accusedName;
    }

    public int getId() { return id; }

    public String getFileName() {
        return fileName;
    }

    public String getPoliceStation() {
        return policeStation;
    }

    public String getRiskLevel() {
        return riskLevel;
    }

    public String getStatus() {
        return status;
    }

    public String getUploadDate() {
        return uploadDate;
    }

    public String getCaseType() {
        return caseType;
    }

    public String getIpcSections() { return ipcSections; }
    public String getAccusedName() { return accusedName; }
}
