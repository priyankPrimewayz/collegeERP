package com.college.erp.repository;

import com.college.erp.model.Assignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AssignmentRepository extends JpaRepository<Assignment, Long> {
    @Query("SELECT DISTINCT a FROM Assignment a LEFT JOIN FETCH a.course LEFT JOIN FETCH a.teacher")
    List<Assignment> findAllWithCourseAndTeacher();
    
    List<Assignment> findByCourseId(Long courseId);
    List<Assignment> findByTeacherId(Long teacherId);
}

