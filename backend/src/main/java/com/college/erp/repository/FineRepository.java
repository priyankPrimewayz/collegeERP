package com.college.erp.repository;

import com.college.erp.model.Fine;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FineRepository extends JpaRepository<Fine, Long> {
    List<Fine> findByBookIssueId(Long bookIssueId);
    List<Fine> findByStatus(Fine.FineStatus status);
}

