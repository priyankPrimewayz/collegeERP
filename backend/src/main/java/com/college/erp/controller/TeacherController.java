package com.college.erp.controller;

import com.college.erp.model.Document;
import com.college.erp.model.Schedule;
import com.college.erp.model.Teacher;
import com.college.erp.model.User;
import com.college.erp.repository.UserRepository;
import com.college.erp.service.TeacherService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/teachers")
@CrossOrigin(origins = "*")
public class TeacherController {

    @Autowired
    private TeacherService teacherService;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/dashboard")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<Map<String, Object>> getDashboard(Authentication authentication) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Teacher teacher = teacherService.getTeacherByUserId(user.getId());
        return ResponseEntity.ok(teacherService.getDashboardData(teacher.getId()));
    }

    @GetMapping("/schedules")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<List<Schedule>> getSchedules(Authentication authentication) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Teacher teacher = teacherService.getTeacherByUserId(user.getId());
        return ResponseEntity.ok(teacherService.getSchedules(teacher.getId()));
    }

    @PostMapping("/schedules")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<Schedule> createSchedule(@RequestBody Schedule schedule, Authentication authentication) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Teacher teacher = teacherService.getTeacherByUserId(user.getId());
        return ResponseEntity.ok(teacherService.createSchedule(schedule, teacher.getId()));
    }

    @PutMapping("/schedules/{id}")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<Schedule> updateSchedule(@PathVariable Long id, @RequestBody Schedule schedule) {
        return ResponseEntity.ok(teacherService.updateSchedule(id, schedule));
    }

    @DeleteMapping("/schedules/{id}")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<Void> deleteSchedule(@PathVariable Long id) {
        teacherService.deleteSchedule(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/documents/upload")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<Document> uploadDocument(
            @RequestParam("file") MultipartFile file,
            @RequestParam("courseId") Long courseId,
            @RequestParam("documentType") String documentType,
            Authentication authentication) {
        try {
            String email = authentication.getName();
            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("User not found"));
            Teacher teacher = teacherService.getTeacherByUserId(user.getId());
            
            Document document = teacherService.uploadDocument(file, courseId, documentType, teacher.getId());
            return ResponseEntity.ok(document);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/documents")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<List<Document>> getDocuments(Authentication authentication) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Teacher teacher = teacherService.getTeacherByUserId(user.getId());
        return ResponseEntity.ok(teacherService.getDocumentsByTeacher(teacher.getId()));
    }

    @DeleteMapping("/documents/{documentId}")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<Void> deleteDocument(@PathVariable Long documentId) {
        teacherService.deleteDocument(documentId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/documents/{documentId}/download")
    @PreAuthorize("hasAnyRole('TEACHER', 'STUDENT')")
    public ResponseEntity<byte[]> downloadDocument(@PathVariable Long documentId) throws IOException {
        Document document = teacherService.getDocumentById(documentId);
        
        if (document.getFilePath() == null || document.getFilePath().isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        
        Path filePath = Paths.get(document.getFilePath());
        if (!Files.exists(filePath)) {
            return ResponseEntity.notFound().build();
        }
        
        byte[] fileData = Files.readAllBytes(filePath);
        
        HttpHeaders headers = new HttpHeaders();
        String fileName = document.getOriginalFilename() != null && !document.getOriginalFilename().isEmpty()
            ? document.getOriginalFilename() 
            : filePath.getFileName().toString();
        
        String contentType = Files.probeContentType(filePath);
        if (contentType == null) {
            if (fileName.toLowerCase().endsWith(".pdf")) {
                contentType = MediaType.APPLICATION_PDF_VALUE;
            } else if (fileName.toLowerCase().endsWith(".doc") || fileName.toLowerCase().endsWith(".docx")) {
                contentType = "application/msword";
            } else if (fileName.toLowerCase().endsWith(".ppt") || fileName.toLowerCase().endsWith(".pptx")) {
                contentType = "application/vnd.ms-powerpoint";
            } else {
                contentType = MediaType.APPLICATION_OCTET_STREAM_VALUE;
            }
        }
        
        headers.setContentType(MediaType.parseMediaType(contentType));
        headers.setContentDispositionFormData("attachment", fileName);
        
        return ResponseEntity.ok()
                .headers(headers)
                .body(fileData);
    }
}

