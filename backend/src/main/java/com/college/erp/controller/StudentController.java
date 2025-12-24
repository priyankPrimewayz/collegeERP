package com.college.erp.controller;

import com.college.erp.model.Course;
import com.college.erp.model.Schedule;
import com.college.erp.model.Student;
import com.college.erp.model.User;
import com.college.erp.repository.UserRepository;
import com.college.erp.service.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = "*")
public class StudentController {

    @Autowired
    private StudentService studentService;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/dashboard")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Map<String, Object>> getDashboard(Authentication authentication) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Student student = studentService.getStudentByUserId(user.getId());
        return ResponseEntity.ok(studentService.getDashboardData(student.getId()));
    }

    @GetMapping("/courses")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<Course>> getEnrolledCourses(Authentication authentication) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Student student = studentService.getStudentByUserId(user.getId());
        return ResponseEntity.ok(studentService.getEnrolledCourses(student.getId()));
    }

    @GetMapping("/schedule")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<Schedule>> getSchedule(Authentication authentication) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Student student = studentService.getStudentByUserId(user.getId());
        return ResponseEntity.ok(studentService.getSchedule(student.getId()));
    }

    @GetMapping("/attendance")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Map<String, Object>> getAttendanceSummary(Authentication authentication) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Student student = studentService.getStudentByUserId(user.getId());
        return ResponseEntity.ok(studentService.getAttendanceSummary(student.getId()));
    }

    @GetMapping("/documents")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<com.college.erp.model.Document>> getMyDocuments(Authentication authentication) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Student student = studentService.getStudentByUserId(user.getId());
        return ResponseEntity.ok(studentService.getDocumentsByStudent(student.getId()));
    }
}

