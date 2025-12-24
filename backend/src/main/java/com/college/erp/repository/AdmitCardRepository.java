package com.college.erp.repository;

import com.college.erp.model.AdmitCard;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AdmitCardRepository extends JpaRepository<AdmitCard, Long> {
    Optional<AdmitCard> findByStudentIdAndExamId(Long studentId, Long examId);
    List<AdmitCard> findByStudentId(Long studentId);
    List<AdmitCard> findByExamId(Long examId);
    Optional<AdmitCard> findByRollNumber(String rollNumber);
}

