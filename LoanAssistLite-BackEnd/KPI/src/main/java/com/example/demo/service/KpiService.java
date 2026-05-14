package com.example.demo.service;
 
import java.util.List;
import com.example.demo.dto.KpiDto;
 
public interface KpiService {
 
    KpiDto createKpi(KpiDto dto);
    KpiDto getKpiById(Long kpiId);
    List<KpiDto> getAllKpis();
    KpiDto updateKpi(Long kpiId, KpiDto dto);
    String deleteKpi(Long kpiId);
    String getKpiStatus(Long kpiId);
    KpiDto updateCurrentValue(Long kpiId, Double currentValue);

    /** Admin sets only the target; currentValue is system-calculated */
    KpiDto setTarget(Long kpiId, Double target);

    /** Triggered after a report is generated for a scope, or by weekly scheduler */
    void refreshKpisByScope(String scope);

    /** Refresh all KPIs - called by weekly scheduler */
    void refreshAllKpis();

    List<KpiDto> getKpisByScope(String scope);
    List<KpiDto> getKpisByReportingPeriod(String reportingPeriod);
 }
 