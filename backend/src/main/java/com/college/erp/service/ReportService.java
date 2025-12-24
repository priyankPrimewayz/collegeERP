package com.college.erp.service;

import com.college.erp.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ReportService {

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private TeacherRepository teacherRepository;

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private EnrollmentRepository enrollmentRepository;

    @Autowired
    private AttendanceRepository attendanceRepository;

    public Map<String, Object> getDashboardAnalytics() {
        Map<String, Object> analytics = new HashMap<>();
        
        analytics.put("totalStudents", studentRepository.count());
        analytics.put("totalTeachers", teacherRepository.count());
        analytics.put("totalCourses", courseRepository.count());
        analytics.put("totalEnrollments", enrollmentRepository.count());
        
        return analytics;
    }

    public Map<String, Object> getAttendanceAnalytics(Long courseId) {
        Map<String, Object> analytics = new HashMap<>();
        
        List<com.college.erp.model.Attendance> attendances = attendanceRepository.findByCourseId(courseId);
        long total = attendances.size();
        long present = attendances.stream()
                .filter(a -> a.getStatus() == com.college.erp.model.Attendance.AttendanceStatus.PRESENT)
                .count();
        
        analytics.put("total", total);
        analytics.put("present", present);
        analytics.put("absent", total - present);
        if (total > 0) {
            analytics.put("attendancePercentage", (present * 100.0) / total);
        } else {
            analytics.put("attendancePercentage", 0.0);
        }
        
        return analytics;
    }
}

