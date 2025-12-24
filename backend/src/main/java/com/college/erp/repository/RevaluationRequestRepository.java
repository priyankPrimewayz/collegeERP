package com.college.erp.repository;

import com.college.erp.model.RevaluationRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RevaluationRequestRepository extends JpaRepository<RevaluationRequest, Long> {
    List<RevaluationRequest> findByResultId(Long resultId);
    List<RevaluationRequest> findByStatus(RevaluationRequest.RequestStatus status);
}

