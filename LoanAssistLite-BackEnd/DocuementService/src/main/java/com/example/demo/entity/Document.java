package com.example.demo.entity;


import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity 
public class Document 
{
     @Id
     @GeneratedValue(strategy = GenerationType.IDENTITY)
     private Long documentId;

     @Enumerated(EnumType.STRING)
     private OwnerType ownerType;
     private Long ownerId;
     private String docType;
     private String fileURI;
     private String hash;
     private String uploadedBy;
     private LocalDateTime uploadedAt;
     private Long verifiedBy;
     private LocalDateTime verifiedAt;
     private String status;

     public Document(){}
     
     public enum OwnerType
     {
    	 Applicant, Loan 
     }

   public Document(Long documentId, OwnerType ownerType, Long ownerId, String docType, String fileURI, String hash,
	        String uploadedBy, LocalDateTime uploadedAt, Long verifiedBy, LocalDateTime verifiedAt, String status) {   
	   this.documentId = documentId;
	   this.ownerType = ownerType;
	   this.ownerId = ownerId;
	   this.docType = docType;
	   this.fileURI = fileURI;
	   this.hash = hash;
	   this.uploadedBy = uploadedBy;
	   this.uploadedAt = uploadedAt;
	   this.verifiedBy = verifiedBy;
	   this.verifiedAt = verifiedAt;
	   this.status = status;
   }

   public Long getDocumentId() {
	return documentId;
   }

   public void setDocumentId(Long documentId) {
	this.documentId = documentId;
   }

   public OwnerType getOwnerType() {
	return ownerType;
   }

   public void setOwnerType(OwnerType ownerType) {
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

   @Override
   public String toString() {
	return "Document [documentId=" + documentId + ", ownerType=" + ownerType + ", ownerId=" + ownerId + ", docType="
			+ docType + ", fileURI=" + fileURI + ", hash=" + hash + ", uploadedBy=" + uploadedBy + ", uploadedAt="
			+ uploadedAt + ", verifiedBy=" + verifiedBy + ", verifiedAt=" + verifiedAt + ", status=" + status + "]";
   }
 
}