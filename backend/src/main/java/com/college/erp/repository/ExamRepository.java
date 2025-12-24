package com.college.erp.repository;

import com.college.erp.model.Exam;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExamRepository extends JpaRepository<Exam, Long> {
    List<Exam> findByType(String type);
    List<Exam> findBySemester(Integer semester);
    List<Exam> findByStatus(Exam.ExamStatus status);
}

