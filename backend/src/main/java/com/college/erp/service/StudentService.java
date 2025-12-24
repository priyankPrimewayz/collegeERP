package com.college.erp.service;

import com.college.erp.model.*;
import com.college.erp.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class StudentService {

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private EnrollmentRepository enrollmentRepository;

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private ScheduleRepository scheduleRepository;

    @SuppressWarnings("unused")
    @Autowired
    private CourseRepository courseRepository; // Reserved for future use

    @Autowired
    private DocumentRepository documentRepository;

    public Student getStudentByUserId(Long userId) {
        return studentRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Student not found"));
    }

    public List<Course> getEnrolledCourses(Long studentId) {
        List<Enrollment> enrollments = enrollmentRepository.findByStudentId(studentId);
        return enrollments.stream()
                .map(Enrollment::getCourse)
                .collect(Collectors.toList());
    }

    public Map<String, Object> getDashboardData(Long studentId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        List<Enrollment> enrollments = enrollmentRepository.findByStudentId(studentId);
        int enrolledCourses = enrollments.size();

        // Calculate GPA
        BigDecimal gpa = calculateGPA(studentId);

        // Get attendance summary
        Map<String, Object> attendanceSummary = getAttendanceSummary(studentId);

        Map<String, Object> dashboard = new HashMap<>();
        dashboard.put("student", student);
        dashboard.put("gpa", gpa);
        dashboard.put("enrolledCourses", enrolledCourses);
        dashboard.put("attendanceSummary", attendanceSummary);

        return dashboard;
    }

    public List<Schedule> getSchedule(Long studentId) {
        List<Enrollment> enrollments = enrollmentRepository.findByStudentId(studentId);
        List<Long> courseIds = enrollments.stream()
                .map(e -> e.getCourse().getId())
                .collect(Collectors.toList());

        return scheduleRepository.findAll().stream()
                .filter(s -> courseIds.contains(s.getCourse().getId()))
                .collect(Collectors.toList());
    }

    public Map<String, Object> getAttendanceSummary(Long studentId) {
        List<Enrollment> enrollments = enrollmentRepository.findByStudentId(studentId);
        Map<String, Object> summary = new HashMap<>();
        
        // Get all attendance records for the student
        List<Attendance> allAttendanceRecords = attendanceRepository.findByStudentId(studentId);
        
        long totalPresent = 0;
        long totalClasses = 0;

        for (Enrollment enrollment : enrollments) {
            Long courseId = enrollment.getCourse().getId();
            Long present = attendanceRepository.countPresentByStudentAndCourse(studentId, courseId);
            Long total = attendanceRepository.countTotalByStudentAndCourse(studentId, courseId);

            Map<String, Object> courseAttendance = new HashMap<>();
            courseAttendance.put("present", present);
            courseAttendance.put("total", total);
            if (total > 0) {
                double percentage = (present.doubleValue() / total.doubleValue()) * 100;
                courseAttendance.put("percentage", BigDecimal.valueOf(percentage).setScale(2, RoundingMode.HALF_UP));
            } else {
                courseAttendance.put("percentage", BigDecimal.ZERO);
            }

            summary.put(enrollment.getCourse().getCode(), courseAttendance);
            
            totalPresent += present;
            totalClasses += total;
        }
        
        // Calculate overall attendance percentage
        double overallPercentage = 0.0;
        if (totalClasses > 0) {
            overallPercentage = (totalPresent * 100.0) / totalClasses;
        }
        
        // Build result map with summary and records
        Map<String, Object> result = new HashMap<>();
        result.put("attendanceSummary", summary);
        result.put("attendancePercentage", BigDecimal.valueOf(overallPercentage).setScale(2, RoundingMode.HALF_UP));
        result.put("totalClasses", totalClasses);
        result.put("presentClasses", totalPresent);
        result.put("records", allAttendanceRecords); // Include all attendance records
        
        return result;
    }

    private BigDecimal calculateGPA(Long studentId) {
        List<Enrollment> enrollments = enrollmentRepository.findByStudentId(studentId);
        if (enrollments.isEmpty()) {
            return BigDecimal.ZERO;
        }

        BigDecimal totalPoints = BigDecimal.ZERO;
        int totalCredits = 0;

        for (Enrollment enrollment : enrollments) {
            if (enrollment.getGrade() != null && !enrollment.getGrade().isEmpty()) {
                BigDecimal gradePoints = getGradePoints(enrollment.getGrade());
                int credits = enrollment.getCourse().getCredits();
                totalPoints = totalPoints.add(gradePoints.multiply(BigDecimal.valueOf(credits)));
                totalCredits += credits;
            }
        }

        if (totalCredits == 0) {
            return BigDecimal.ZERO;
        }

        return totalPoints.divide(BigDecimal.valueOf(totalCredits), 2, RoundingMode.HALF_UP);
    }

    private BigDecimal getGradePoints(String grade) {
        switch (grade.toUpperCase()) {
            case "A+": case "A": return BigDecimal.valueOf(4.0);
            case "A-": return BigDecimal.valueOf(3.7);
            case "B+": return BigDecimal.valueOf(3.3);
            case "B": return BigDecimal.valueOf(3.0);
            case "B-": return BigDecimal.valueOf(2.7);
            case "C+": return BigDecimal.valueOf(2.3);
            case "C": return BigDecimal.valueOf(2.0);
            case "C-": return BigDecimal.valueOf(1.7);
            case "D": return BigDecimal.valueOf(1.0);
            case "F": return BigDecimal.ZERO;
            default: return BigDecimal.ZERO;
        }
    }

    public List<Document> getDocumentsByStudent(Long studentId) {
        // Get all courses the student is enrolled in
        List<Enrollment> enrollments = enrollmentRepository.findByStudentId(studentId);
        List<Long> courseIds = enrollments.stream()
                .map(e -> e.getCourse().getId())
                .collect(Collectors.toList());
        
        if (courseIds.isEmpty()) {
            return List.of();
        }
        
        // Get all documents for those courses
        return documentRepository.findByCourseIdIn(courseIds);
    }
}

