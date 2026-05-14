package com.example.demo.dto;

import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonProperty;

 
public class DocumentDTO 
{

     private Long documentId;

     private String ownerType;
     private Long ownerId;
     private String docType;
     private String fileURI;
     @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
     private String hash;
     private String uploadedBy;
     private LocalDateTime uploadedAt;
     private Long verifiedBy;
     private LocalDateTime verifiedAt;
     private String status;

   public Long getDocumentId() {
	return documentId;
   }

   public void setDocumentId(Long documentId) {
	this.documentId = documentId;
   }

   public String getOwnerType() {
	return ownerType;
   }

   public void setOwnerType(String ownerType) {
	this.ownerType = ownerType;
   }

   public Long getOwnerId() {
	return ownerId;
   }

   public void setOwnerId(Long ownerId) {
	this.ownerId = ownerId;
   }

   public String getDocType() {
	return docType;
   }

   public void setDocType(String docType) {
	this.docType = docType;
   }

   public String getFileURI() {
	return fileURI;
   }

   public void setFileURI(String fileURI) {
	this.fileURI = fileURI;
   }

   public String getHash() {
	return hash;
   }

   public void setHash(String hash) {
	this.hash = hash;
   }

   public String getUploadedBy() {
	return uploadedBy;
   }

   public void setUploadedBy(String uploadedBy) {
	this.uploadedBy = uploadedBy;
   }

   public LocalDateTime getUploadedAt() {
	return uploadedAt;
   }

   public void setUploadedAt(LocalDateTime uploadedAt) {
	this.uploadedAt = uploadedAt;
   }

   public Long getVerifiedBy() {
	return verifiedBy;
   }

   public void setVerifiedBy(Long verifiedBy) {
	this.verifiedBy = verifiedBy;
   }

   public LocalDateTime getVerifiedAt() {
	return verifiedAt;
   }

   public void setVerifiedAt(LocalDateTime verifiedAt) {
	this.verifiedAt = verifiedAt;
   }

   public String getStatus() {
	return status;
   }

   public void setStatus(String status) {
	this.status = status;
   }

}