package com.college.erp.service;

import com.college.erp.model.*;
import com.college.erp.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class HrService {

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private LeaveRepository leaveRepository;

    @Autowired
    private PayrollRepository payrollRepository;

    @Autowired
    private PerformanceAppraisalRepository performanceAppraisalRepository;

    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

    public List<Employee> searchEmployeesByEmployeeId(String employeeId) {
        return employeeRepository.findByEmployeeIdContainingIgnoreCase(employeeId);
    }

    public java.util.Optional<Employee> getEmployeeById(Long id) {
        return employeeRepository.findById(id);
    }

    public Employee createEmployee(Employee employee) {
        return employeeRepository.save(employee);
    }

    @Transactional
    public java.util.Optional<Employee> updateEmployee(Long id, Employee employeeDetails) {
        return employeeRepository.findById(id)
                .map(employee -> {
                    employee.setEmployeeId(employeeDetails.getEmployeeId());
                    employee.setDepartment(employeeDetails.getDepartment());
                    employee.setDesignation(employeeDetails.getDesignation());
                    employee.setJoiningDate(employeeDetails.getJoiningDate());
                    return employeeRepository.save(employee);
                });
    }

    @Transactional
    public void deleteEmployee(Long id) {
        employeeRepository.deleteById(id);
    }

    @Transactional
    public Leave applyLeave(Long employeeId, Leave leave) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        leave.setEmployee(employee);
        return leaveRepository.save(leave);
    }

    @Transactional
    public Leave updateLeaveStatus(Long leaveId, Leave.LeaveStatus status) {
        Leave leave = leaveRepository.findById(leaveId)
                .orElseThrow(() -> new RuntimeException("Leave not found"));
        leave.setStatus(status);
        return leaveRepository.save(leave);
    }

    @Transactional
    public Payroll createPayroll(Long employeeId, Payroll payroll) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        
        // Check if payroll already exists for this employee, month, and year
        if (payrollRepository.findByEmployeeIdAndMonthAndYear(
            employeeId, payroll.getMonth(), payroll.getYear()).isPresent()) {
            throw new RuntimeException("Payroll already exists for this employee for the selected month and year");
        }
        
        payroll.setEmployee(employee);
        
        try {
            return payrollRepository.save(payroll);
        } catch (org.springframework.dao.DataIntegrityViolationException e) {
            // Catch database constraint violation in case the check above didn't catch it
            if (e.getMessage() != null && e.getMessage().contains("unique_payroll")) {
                throw new RuntimeException("Payroll already exists for this employee for the selected month and year");
            }
            throw new RuntimeException("Failed to create payroll: " + e.getMessage());
        }
    }

    public PerformanceAppraisal createPerformanceAppraisal(Long employeeId, PerformanceAppraisal appraisal) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        appraisal.setEmployee(employee);
        return performanceAppraisalRepository.save(appraisal);
    }

    public List<Leave> getAllLeaves() {
        return leaveRepository.findAll();
    }

    public List<Leave> getLeavesByEmployee(Long employeeId) {
        return leaveRepository.findByEmployeeId(employeeId);
    }

    public List<Payroll> getAllPayroll() {
        return payrollRepository.findAll();
    }

    public List<Payroll> getPayrollByEmployee(Long employeeId) {
        return payrollRepository.findByEmployeeId(employeeId);
    }

    public List<PerformanceAppraisal> getAllAppraisals() {
        return performanceAppraisalRepository.findAll();
    }
}

