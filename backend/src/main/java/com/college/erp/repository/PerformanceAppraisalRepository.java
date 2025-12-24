package com.college.erp.repository;

import com.college.erp.model.PerformanceAppraisal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PerformanceAppraisalRepository extends JpaRepository<PerformanceAppraisal, Long> {
    List<PerformanceAppraisal> findByEmployeeId(Long employeeId);
    List<PerformanceAppraisal> findByAppraisalYear(Integer year);
}

