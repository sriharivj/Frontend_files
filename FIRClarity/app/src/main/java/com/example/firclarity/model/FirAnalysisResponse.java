package com.example.firclarity.model;

import com.google.gson.annotations.SerializedName;

public class FirAnalysisResponse {
    private String message;
    
    @SerializedName("analysis_result")
    private AnalysisResult analysisResult;

    public AnalysisResult getAnalysisResult() {
        return analysisResult;
    }

    public class AnalysisResult {
        @SerializedName("fir_number")
        public String firNumber;
        @SerializedName("police_station")
        public String policeStation;
        @SerializedName("case_type")
        public String caseType;
        @SerializedName("accused_name")
        public String accusedName;
        @SerializedName("risk_level")
        public String riskLevel;
        @SerializedName("ipc_sections")
        public String ipcSections;
        @SerializedName("ai_summary")
        public String aiSummary;
        @SerializedName("ai_suggestions")
        public String aiSuggestions;
    }
}
