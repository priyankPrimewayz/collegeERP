package com.college.erp.repository;

import com.college.erp.model.ExamForm;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExamFormRepository extends JpaRepository<ExamForm, Long> {
    List<ExamForm> findByStudentId(Long studentId);
    List<ExamForm> findByExamId(Long examId);
    List<ExamForm> findByStatus(ExamForm.FormStatus status);
}

