package com.college.erp.controller;

import com.college.erp.service.ReportService;
import com.college.erp.util.ExcelExportUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "*")
public class ReportController {

    @Autowired
    private ReportService reportService;

    @Autowired
    private ExcelExportUtil excelExportUtil;

    @GetMapping("/analytics")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<Map<String, Object>> getDashboardAnalytics() {
        return ResponseEntity.ok(reportService.getDashboardAnalytics());
    }

    @GetMapping("/dashboard")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<Map<String, Object>> getDashboard() {
        return ResponseEntity.ok(reportService.getDashboardAnalytics());
    }

    @GetMapping("/attendance/{courseId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<Map<String, Object>> getAttendanceAnalytics(@PathVariable Long courseId) {
        return ResponseEntity.ok(reportService.getAttendanceAnalytics(courseId));
    }

    @GetMapping("/export/excel")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<byte[]> exportToExcel(
            @RequestParam String reportType,
            @RequestParam(required = false) Long courseId) throws IOException {
        
        List<Map<String, Object>> data = new java.util.ArrayList<>();
        
        if ("attendance".equals(reportType) && courseId != null) {
            Map<String, Object> analytics = reportService.getAttendanceAnalytics(courseId);
            data.add(analytics);
        } else {
            Map<String, Object> analytics = reportService.getDashboardAnalytics();
            data.add(analytics);
        }

        byte[] excelData = excelExportUtil.exportToExcel(data, reportType + "_report");

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
        headers.setContentDispositionFormData("attachment", reportType + "_report.xlsx");

        return ResponseEntity.ok()
                .headers(headers)
                .body(excelData);
    }
}

