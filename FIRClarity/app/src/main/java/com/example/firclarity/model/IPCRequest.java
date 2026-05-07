package com.example.firclarity.model;

import java.util.List;

public class IPCRequest {
    private List<String> sections;

    public IPCRequest(List<String> sections) {
        this.sections = sections;
    }

    public List<String> getSections() {
        return sections;
    }
}
