package com.example.demo.controller;

import com.example.demo.dto.CollectionActionDto;
import com.example.demo.service.CollectionActionService;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/collection-actions")
public class CollectionActionController {

    private final CollectionActionService service;

    public CollectionActionController(CollectionActionService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<CollectionActionDto> createAction(
            @RequestBody CollectionActionDto dto) {
        return new ResponseEntity<>(service.createAction(dto), HttpStatus.CREATED);
    }

    @PutMapping("/{actionId}")
    public ResponseEntity<CollectionActionDto> updateAction(
            @PathVariable Long actionId,
            @RequestBody CollectionActionDto dto) {
        return ResponseEntity.ok(service.updateAction(actionId, dto));
    }

    @GetMapping("/{actionId}")
    public ResponseEntity<CollectionActionDto> getActionById(
            @PathVariable Long actionId) {
        return ResponseEntity.ok(service.getActionById(actionId));
    }

    @GetMapping("/loan/{loanId}")
    public ResponseEntity<List<CollectionActionDto>> getActionsByLoanId(
            @PathVariable Long loanId) {
        return ResponseEntity.ok(service.getActionsByLoanId(loanId));
    }

    @GetMapping("/type/{actionType}")
    public ResponseEntity<List<CollectionActionDto>> getActionsByActionType(
            @PathVariable String actionType) {
        return ResponseEntity.ok(service.getActionsByActionType(actionType));
    }

    @DeleteMapping("/{actionId}")
    public ResponseEntity<Void> deleteAction(
            @PathVariable Long actionId) {
        service.deleteAction(actionId);
        return ResponseEntity.noContent().build();
    }
}