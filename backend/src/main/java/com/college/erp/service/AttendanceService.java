package com.college.erp.service;

import com.college.erp.model.Attendance;
import com.college.erp.model.Course;
import com.college.erp.model.Student;
import com.college.erp.repository.AttendanceRepository;
import com.college.erp.repository.CourseRepository;
import com.college.erp.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class AttendanceService {

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private CourseRepository courseRepository;

    @Transactional
    public Attendance markAttendance(Long studentId, Long courseId, LocalDate date, Attendance.AttendanceStatus status, String remarks) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        // Check if attendance already exists for this student, course, and date
        List<Attendance> existing = attendanceRepository.findByStudentIdAndCourseId(studentId, courseId);
        Attendance attendance = existing.stream()
                .filter(a -> a.getDate().equals(date))
                .findFirst()
                .orElse(null);

        if (attendance != null) {
            // Update existing attendance
            attendance.setStatus(status);
            attendance.setRemarks(remarks);
            return attendanceRepository.save(attendance);
        } else {
            // Create new attendance record
            Attendance newAttendance = new Attendance();
            newAttendance.setStudent(student);
            newAttendance.setCourse(course);
            newAttendance.setDate(date);
            newAttendance.setStatus(status);
            newAttendance.setRemarks(remarks);
            return attendanceRepository.save(newAttendance);
        }
    }

    @Transactional
    public List<Attendance> markBulkAttendance(Long courseId, LocalDate date, List<AttendanceRecord> records) {
        // Verify course exists
        courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        return records.stream()
                .map(record -> {
                    Student student = studentRepository.findById(record.getStudentId())
                            .orElseThrow(() -> new RuntimeException("Student not found: " + record.getStudentId()));
                    
                    return markAttendance(student.getId(), courseId, date, record.getStatus(), record.getRemarks());
                })
                .toList();
    }

    public List<Attendance> getAttendanceByStudent(Long studentId) {
        return attendanceRepository.findByStudentId(studentId);
    }

    public List<Attendance> getAttendanceByCourse(Long courseId) {
        return attendanceRepository.findByCourseId(courseId);
    }

    public List<Attendance> getAttendanceByCourseAndDate(Long courseId, LocalDate date) {
        return attendanceRepository.findByCourseId(courseId).stream()
                .filter(a -> a.getDate().equals(date))
                .toList();
    }

    public static class AttendanceRecord {
        private Long studentId;
        private Attendance.AttendanceStatus status;
        private String remarks;

        public Long getStudentId() {
            return studentId;
        }

        public void setStudentId(Long studentId) {
            this.studentId = studentId;
        }

        public Attendance.AttendanceStatus getStatus() {
            return status;
        }

        public void setStatus(Attendance.AttendanceStatus status) {
            this.status = status;
        }

        public String getRemarks() {
            return remarks;
        }

        public void setRemarks(String remarks) {
            this.remarks = remarks;
        }
    }
}

