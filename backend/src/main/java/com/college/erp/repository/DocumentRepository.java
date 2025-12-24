package com.college.erp.repository;

import com.college.erp.model.Document;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DocumentRepository extends JpaRepository<Document, Long> {
    List<Document> findByTeacherId(Long teacherId);
    List<Document> findByCourseId(Long courseId);
    List<Document> findByTeacherIdAndCourseId(Long teacherId, Long courseId);
    List<Document> findByCourseIdIn(List<Long> courseIds);
}

