package com.example.demo.controller;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.demo.dto.KpiDto;
import com.example.demo.service.KpiService;

@RestController
@RequestMapping("/loanAssistLite/kpi")
public class KpiController {

    @Autowired
    private KpiService kpiService;

    @PostMapping("/add")
    public ResponseEntity<KpiDto> createKPI(@RequestBody KpiDto dto) {
        KpiDto created = kpiService.createKpi(dto);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<KpiDto> updateKPI(@PathVariable Long id, @RequestBody KpiDto dto) {
        KpiDto updated = kpiService.updateKpi(id, dto);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/{id}")
    public ResponseEntity<KpiDto> getKPIById(@PathVariable Long id) {
        return ResponseEntity.ok(kpiService.getKpiById(id));
    }

    @GetMapping("/all")
    public ResponseEntity<List<KpiDto>> getAllKPIs() {
        return ResponseEntity.ok(kpiService.getAllKpis());
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<String> deleteKPI(@PathVariable Long id) {
        String msg = kpiService.deleteKpi(id);
        return ResponseEntity.ok(msg);
    }
}
