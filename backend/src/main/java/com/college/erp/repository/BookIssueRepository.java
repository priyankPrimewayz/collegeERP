package com.college.erp.repository;

import com.college.erp.model.BookIssue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface BookIssueRepository extends JpaRepository<BookIssue, Long> {
    List<BookIssue> findByStudentId(Long studentId);
    List<BookIssue> findByBookId(Long bookId);
    List<BookIssue> findByStatus(BookIssue.IssueStatus status);
    List<BookIssue> findByDueDateBeforeAndStatus(LocalDate date, BookIssue.IssueStatus status);
}

