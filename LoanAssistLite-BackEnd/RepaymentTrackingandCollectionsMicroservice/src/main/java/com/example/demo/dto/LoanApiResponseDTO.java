package com.example.demo.dto;

public class LoanApiResponseDTO {

    private String message;
    private LoanWrapperDTO data;

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public LoanWrapperDTO getData() {
        return data;
    }

    public void setData(LoanWrapperDTO data) {
        this.data = data;
    }
}
