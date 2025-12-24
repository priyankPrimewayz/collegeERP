package com.college.erp.service;

import com.college.erp.model.*;
import com.college.erp.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class TeacherService {

    @Autowired
    private TeacherRepository teacherRepository;

    @SuppressWarnings("unused")
    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private ScheduleRepository scheduleRepository;

    @Autowired
    private EnrollmentRepository enrollmentRepository;

    @SuppressWarnings("unused")
    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private DocumentRepository documentRepository;

    private final String uploadDir = "./uploads";

    public Teacher getTeacherByUserId(Long userId) {
        return teacherRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Teacher not found"));
    }

    public Map<String, Object> getDashboardData(Long teacherId) {
        Teacher teacher = teacherRepository.findById(teacherId)
                .orElseThrow(() -> new RuntimeException("Teacher not found"));

        List<Schedule> schedules = scheduleRepository.findByTeacherId(teacherId);
        List<Course> courses = schedules.stream()
                .map(Schedule::getCourse)
                .distinct()
                .toList();

        int totalStudents = 0;
        for (Course course : courses) {
            totalStudents += enrollmentRepository.findByCourseId(course.getId()).size();
        }

        Map<String, Object> dashboard = new HashMap<>();
        dashboard.put("teacher", teacher);
        dashboard.put("courses", courses); // Return the actual courses list, not just the count
        dashboard.put("coursesCount", courses.size()); // Keep count for backward compatibility
        dashboard.put("totalStudents", totalStudents);
        dashboard.put("schedules", schedules);

        return dashboard;
    }

    public Schedule createSchedule(Schedule schedule, Long teacherId) {
        Teacher teacher = teacherRepository.findById(teacherId)
                .orElseThrow(() -> new RuntimeException("Teacher not found"));
        schedule.setTeacher(teacher);
        
        // Ensure course is properly loaded if only ID is provided
        if (schedule.getCourse() != null && schedule.getCourse().getId() != null) {
            Course course = courseRepository.findById(schedule.getCourse().getId())
                    .orElseThrow(() -> new RuntimeException("Course not found"));
            schedule.setCourse(course);
        }
        
        return scheduleRepository.save(schedule);
    }

    public Schedule updateSchedule(Long id, Schedule schedule) {
        Schedule existing = scheduleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Schedule not found"));
        
        // Ensure course is properly loaded if provided
        if (schedule.getCourse() != null && schedule.getCourse().getId() != null) {
            Course course = courseRepository.findById(schedule.getCourse().getId())
                    .orElseThrow(() -> new RuntimeException("Course not found"));
            existing.setCourse(course);
        }
        
        existing.setDayOfWeek(schedule.getDayOfWeek());
        existing.setStartTime(schedule.getStartTime());
        existing.setEndTime(schedule.getEndTime());
        existing.setRoom(schedule.getRoom());
        
        return scheduleRepository.save(existing);
    }

    public void deleteSchedule(Long id) {
        scheduleRepository.deleteById(id);
    }

    @Transactional
    public Document uploadDocument(MultipartFile file, Long courseId, String documentType, Long teacherId) throws IOException {
        if (file.isEmpty()) {
            throw new RuntimeException("File is empty");
        }

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));
        
        Teacher teacher = teacherRepository.findById(teacherId)
                .orElseThrow(() -> new RuntimeException("Teacher not found"));

        // Create upload directory if it doesn't exist
        Path uploadPath = Paths.get(uploadDir, "documents", courseId.toString());
        Files.createDirectories(uploadPath);

        // Generate unique filename
        String originalFilename = file.getOriginalFilename();
        String extension = originalFilename != null && originalFilename.contains(".") 
            ? originalFilename.substring(originalFilename.lastIndexOf(".")) 
            : "";
        String filename = UUID.randomUUID().toString() + extension;

        // Save file
        Path filePath = uploadPath.resolve(filename);
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        // Create document record
        Document document = new Document();
        document.setCourse(course);
        document.setTeacher(teacher);
        document.setDocumentType(documentType);
        document.setFilePath(filePath.toString());
        document.setOriginalFilename(originalFilename);

        return documentRepository.save(document);
    }

    public List<Document> getDocumentsByTeacher(Long teacherId) {
        return documentRepository.findByTeacherId(teacherId);
    }

    public Document getDocumentById(Long documentId) {
        return documentRepository.findById(documentId)
                .orElseThrow(() -> new RuntimeException("Document not found"));
    }

    public void deleteDocument(Long documentId) {
        Document document = documentRepository.findById(documentId)
                .orElseThrow(() -> new RuntimeException("Document not found"));
        
        // Delete the physical file
        try {
            Path filePath = Paths.get(document.getFilePath());
            Files.deleteIfExists(filePath);
        } catch (IOException e) {
            // Log error but continue with database deletion
            System.err.println("Failed to delete file: " + document.getFilePath());
        }
        
        documentRepository.delete(document);
    }

    public List<Schedule> getSchedules(Long teacherId) {
        return scheduleRepository.findByTeacherId(teacherId);
    }
}

