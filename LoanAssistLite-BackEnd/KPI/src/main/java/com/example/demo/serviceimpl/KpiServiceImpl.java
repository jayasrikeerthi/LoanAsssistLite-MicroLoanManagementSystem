package com.example.demo.serviceimpl;

import com.example.demo.dto.KpiDto;
import com.example.demo.entities.KPI;
import com.example.demo.exception.KpiNotFoundException;
import com.example.demo.exception.InvalidKpiDataException;
import com.example.demo.repository.KpiRepository;
import com.example.demo.scheduler.KpiCalculationService;
import com.example.demo.service.KpiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class KpiServiceImpl implements KpiService {

    @Autowired
    private KpiRepository kpiRepository;

    @Autowired
    @Lazy
    private KpiCalculationService kpiCalculationService;

    @Override
    public KpiDto createKpi(KpiDto dto) {
        if (dto == null || dto.getName() == null) {
            throw new InvalidKpiDataException("KPI name cannot be null");
        }
        if (dto.getTarget() == null || dto.getCurrentValue() == null) {
            throw new InvalidKpiDataException("Target and Current Value cannot be null");
        }

        // enforce defaults
        if (dto.getScope() == null) {
            dto.setScope("PORTFOLIO");
        }
        dto.setLastUpdatedAt(LocalDateTime.now());

        KPI kpi = mapToEntity(dto);
        KPI saved = kpiRepository.save(kpi);

        if (saved.getScope() != null && kpiCalculationService != null) {
            kpiCalculationService.refreshByScope(saved.getScope());
            saved = kpiRepository.findById(saved.getKpiId()).orElse(saved);
        }
        return mapToDto(saved);
    }

    @Override
    public KpiDto getKpiById(Long kpiId) {
        KPI kpi = kpiRepository.findById(kpiId)
                .orElseThrow(() -> new KpiNotFoundException("KPI not found with id: " + kpiId));
        return mapToDto(kpi);
    }

    @Override
    public List<KpiDto> getAllKpis() {
        return kpiRepository.findAll()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public KpiDto updateKpi(Long kpiId, KpiDto dto) {
        KPI existing = kpiRepository.findById(kpiId)
                .orElseThrow(() -> new KpiNotFoundException("KPI not found with id: " + kpiId));

        if (dto == null || dto.getTarget() == null || dto.getCurrentValue() == null) {
            throw new InvalidKpiDataException("Target and Current Value cannot be null");
        }

        existing.setName(dto.getName());
        existing.setDefinition(dto.getDefinition());
        existing.setTarget(dto.getTarget());
        existing.setCurrentValue(dto.getCurrentValue());
        existing.setReportingPeriod(dto.getReportingPeriod());
        existing.setScope(dto.getScope() != null ? dto.getScope().toUpperCase() : existing.getScope());

        // refresh timestamp
        existing.setLastUpdatedAt(LocalDateTime.now());

        KPI saved = kpiRepository.save(existing);
        return mapToDto(saved);
    }

    @Override
    public String deleteKpi(Long kpiId) {
        if (!kpiRepository.existsById(kpiId)) {
            throw new KpiNotFoundException("KPI not found with id: " + kpiId);
        }
        kpiRepository.deleteById(kpiId);
        return "KPI deleted successfully with id: " + kpiId;
    }

    @Override
    public String getKpiStatus(Long kpiId) {
        KPI kpi = kpiRepository.findById(kpiId)
                .orElseThrow(() -> new KpiNotFoundException("KPI not found with id: " + kpiId));
        return (kpi.getCurrentValue() >= kpi.getTarget()) ? "Achieved" : "Underperforming";
    }

    @Override
    public KpiDto updateCurrentValue(Long kpiId, Double currentValue) {
        KPI existing = kpiRepository.findById(kpiId)
                .orElseThrow(() -> new KpiNotFoundException("KPI not found with id: " + kpiId));

        existing.setCurrentValue(currentValue);
        existing.setLastUpdatedAt(LocalDateTime.now());

        KPI saved = kpiRepository.save(existing);
        return mapToDto(saved);
    }

    @Override
    public KpiDto setTarget(Long kpiId, Double target) {
        if (target == null) throw new InvalidKpiDataException("Target cannot be null");
        KPI existing = kpiRepository.findById(kpiId)
                .orElseThrow(() -> new KpiNotFoundException("KPI not found with id: " + kpiId));

        existing.setTarget(target);
        existing.setLastUpdatedAt(LocalDateTime.now());

        KPI saved = kpiRepository.save(existing);
        return mapToDto(saved);
    }

    @Override
    public void refreshKpisByScope(String scope) {
        kpiCalculationService.refreshByScope(scope);
    }

    @Override
    public void refreshAllKpis() {
        kpiCalculationService.refreshAll();
    }

    @Override
    public List<KpiDto> getKpisByScope(String scope) {
        return kpiRepository.findByScopeIgnoreCase(scope)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<KpiDto> getKpisByReportingPeriod(String reportingPeriod) {
        return kpiRepository.findByReportingPeriod(reportingPeriod)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    // --- Conversion Helpers ---
    private KpiDto mapToDto(KPI kpi) {
        KpiDto dto = new KpiDto();
        dto.setKpiId(kpi.getKpiId());
        dto.setName(kpi.getName());
        dto.setDefinition(kpi.getDefinition());
        dto.setTarget(kpi.getTarget());
        dto.setCurrentValue(kpi.getCurrentValue());
        dto.setReportingPeriod(kpi.getReportingPeriod());
        dto.setScope(kpi.getScope());
        dto.setLastUpdatedAt(kpi.getLastUpdatedAt());

        if (kpi.getTarget() != null && kpi.getCurrentValue() != null) {
            dto.setOnTrack(kpi.getCurrentValue() <= kpi.getTarget());
        }
        return dto;
    }

    private KPI mapToEntity(KpiDto dto) {
        KPI kpi = new KPI();
        kpi.setKpiId(dto.getKpiId());
        kpi.setName(dto.getName());
        kpi.setDefinition(dto.getDefinition());
        kpi.setTarget(dto.getTarget());
        kpi.setCurrentValue(dto.getCurrentValue());
        kpi.setReportingPeriod(dto.getReportingPeriod());
        kpi.setScope(dto.getScope() != null ? dto.getScope().toUpperCase() : "PORTFOLIO");
        kpi.setLastUpdatedAt(dto.getLastUpdatedAt() != null ? dto.getLastUpdatedAt() : LocalDateTime.now());
        return kpi;
    }
}
