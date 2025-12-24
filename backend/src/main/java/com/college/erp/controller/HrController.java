package com.college.erp.controller;

import com.college.erp.model.*;
import com.college.erp.service.HrService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/hr")
@CrossOrigin(origins = "*")
public class HrController {

    @Autowired
    private HrService hrService;

    @GetMapping("/employees")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<List<Employee>> getAllEmployees() {
        return ResponseEntity.ok(hrService.getAllEmployees());
    }

    @GetMapping("/employees/search")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<List<Employee>> searchEmployeesByEmployeeId(@RequestParam String employeeId) {
        return ResponseEntity.ok(hrService.searchEmployeesByEmployeeId(employeeId));
    }

    @GetMapping("/employees/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<Employee> getEmployeeById(@PathVariable Long id) {
        return hrService.getEmployeeById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/employees")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<Employee> createEmployee(@RequestBody Employee employee) {
        return ResponseEntity.ok(hrService.createEmployee(employee));
    }

    @PutMapping("/employees/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<Employee> updateEmployee(@PathVariable Long id, @RequestBody Employee employee) {
        return hrService.updateEmployee(id, employee)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/employees/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<Void> deleteEmployee(@PathVariable Long id) {
        hrService.deleteEmployee(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/leaves")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR', 'TEACHER')")
    public ResponseEntity<Leave> applyLeave(
            @RequestParam Long employeeId,
            @RequestBody Leave leave) {
        return ResponseEntity.ok(hrService.applyLeave(employeeId, leave));
    }

    @PutMapping("/leaves/{leaveId}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<Leave> updateLeaveStatus(
            @PathVariable Long leaveId,
            @RequestParam Leave.LeaveStatus status) {
        return ResponseEntity.ok(hrService.updateLeaveStatus(leaveId, status));
    }

    @GetMapping("/leaves")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<List<Leave>> getAllLeaves() {
        return ResponseEntity.ok(hrService.getAllLeaves());
    }

    @GetMapping("/leaves/employee/{employeeId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR', 'TEACHER')")
    public ResponseEntity<List<Leave>> getLeavesByEmployee(@PathVariable Long employeeId) {
        return ResponseEntity.ok(hrService.getLeavesByEmployee(employeeId));
    }

    @PostMapping("/payroll")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<Payroll> createPayroll(
            @RequestParam Long employeeId,
            @RequestBody Payroll payroll) {
        return ResponseEntity.ok(hrService.createPayroll(employeeId, payroll));
    }

    @GetMapping("/payroll")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<List<Payroll>> getAllPayroll() {
        return ResponseEntity.ok(hrService.getAllPayroll());
    }

    @GetMapping("/payroll/employee/{employeeId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR', 'TEACHER')")
    public ResponseEntity<List<Payroll>> getPayrollByEmployee(@PathVariable Long employeeId) {
        return ResponseEntity.ok(hrService.getPayrollByEmployee(employeeId));
    }

    @GetMapping("/appraisals")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<List<PerformanceAppraisal>> getAllAppraisals() {
        return ResponseEntity.ok(hrService.getAllAppraisals());
    }

    @PostMapping("/appraisals")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<PerformanceAppraisal> createPerformanceAppraisal(
            @RequestParam Long employeeId,
            @RequestBody PerformanceAppraisal appraisal) {
        return ResponseEntity.ok(hrService.createPerformanceAppraisal(employeeId, appraisal));
    }
}

