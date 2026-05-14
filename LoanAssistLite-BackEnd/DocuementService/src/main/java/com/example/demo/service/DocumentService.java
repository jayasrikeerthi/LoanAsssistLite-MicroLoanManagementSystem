package com.example.demo.service;

import java.util.List;

import org.springframework.web.multipart.MultipartFile;

import com.example.demo.dto.DocumentDTO;

public interface DocumentService
{
    public DocumentDTO uploadDocument(DocumentDTO document, MultipartFile file);
    public List<DocumentDTO> fetchAllDocuments();
    public DocumentDTO fetchByDocumentId(Long documentId);
    public void deleteByDocumentId(Long documentId); // use Long consistently
    public DocumentDTO updateStatus(Long id, String status); // accept just the new status
    public DocumentDTO updateVerifiedBy(Long documentId, Long verifiedBy);
	public List<DocumentDTO> fetchAll();
	public void deleteDocument(Long id);
    
}
