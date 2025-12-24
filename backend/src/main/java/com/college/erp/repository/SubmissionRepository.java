package com.college.erp.repository;

import com.college.erp.model.Submission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SubmissionRepository extends JpaRepository<Submission, Long> {
    List<Submission> findByAssignmentId(Long assignmentId);
    List<Submission> findByStudent_Id(Long studentId);
    boolean existsByAssignmentIdAndStudent_Id(Long assignmentId, Long studentId);
}

