package com.college.erp.controller;

import com.college.erp.model.*;
import com.college.erp.service.ExaminationService;
import com.college.erp.util.AdmitCardPdfUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/examination")
@CrossOrigin(origins = "*")
public class ExaminationController {

    @Autowired
    private ExaminationService examinationService;

    @Autowired
    private AdmitCardPdfUtil admitCardPdfUtil;

    @PostMapping("/exams")
    @PreAuthorize("hasAnyRole('ADMIN', 'EXAMINATION_OFFICER')")
    public ResponseEntity<Exam> createExam(@RequestBody Exam exam) {
        return ResponseEntity.ok(examinationService.createExam(exam));
    }

    @GetMapping("/exams")
    public ResponseEntity<List<Exam>> getAllExams() {
        return ResponseEntity.ok(examinationService.getAllExams());
    }

    @GetMapping("/exams/{id}")
    public ResponseEntity<Exam> getExamById(@PathVariable Long id) {
        return examinationService.getExamById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/exams/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'EXAMINATION_OFFICER')")
    public ResponseEntity<Exam> updateExam(@PathVariable Long id, @RequestBody Exam exam) {
        return examinationService.updateExam(id, exam)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/exams/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'EXAMINATION_OFFICER')")
    public ResponseEntity<Void> deleteExam(@PathVariable Long id) {
        examinationService.deleteExam(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/forms")
    @PreAuthorize("hasAnyRole('ADMIN', 'EXAMINATION_OFFICER')")
    public ResponseEntity<List<ExamForm>> getAllExamForms() {
        return ResponseEntity.ok(examinationService.getAllExamForms());
    }

    @PutMapping("/forms/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'EXAMINATION_OFFICER')")
    public ResponseEntity<ExamForm> updateExamFormStatus(
            @PathVariable Long id,
            @RequestParam ExamForm.FormStatus status) {
        return ResponseEntity.ok(examinationService.updateExamFormStatus(id, status));
    }

    @GetMapping("/admit-cards")
    @PreAuthorize("hasAnyRole('ADMIN', 'EXAMINATION_OFFICER')")
    public ResponseEntity<List<AdmitCard>> getAllAdmitCards() {
        return ResponseEntity.ok(examinationService.getAllAdmitCards());
    }

    @GetMapping("/results")
    @PreAuthorize("hasAnyRole('ADMIN', 'EXAMINATION_OFFICER')")
    public ResponseEntity<List<Result>> getAllResults() {
        return ResponseEntity.ok(examinationService.getAllResults());
    }

    @GetMapping("/results/student/{studentId}")
    @PreAuthorize("hasAnyRole('STUDENT', 'ADMIN', 'EXAMINATION_OFFICER')")
    public ResponseEntity<List<Result>> getResultsByStudent(@PathVariable Long studentId) {
        return ResponseEntity.ok(examinationService.getResultsByStudent(studentId));
    }

    @GetMapping("/revaluation")
    @PreAuthorize("hasAnyRole('ADMIN', 'EXAMINATION_OFFICER')")
    public ResponseEntity<List<RevaluationRequest>> getAllRevaluationRequests() {
        return ResponseEntity.ok(examinationService.getAllRevaluationRequests());
    }

    @GetMapping("/revaluation/student/{studentId}")
    @PreAuthorize("hasAnyRole('STUDENT', 'ADMIN', 'EXAMINATION_OFFICER')")
    public ResponseEntity<List<RevaluationRequest>> getRevaluationRequestsByStudent(@PathVariable Long studentId) {
        return ResponseEntity.ok(examinationService.getRevaluationRequestsByStudent(studentId));
    }

    @PutMapping("/revaluation/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'EXAMINATION_OFFICER')")
    public ResponseEntity<RevaluationRequest> updateRevaluationStatus(
            @PathVariable Long id,
            @RequestParam RevaluationRequest.RequestStatus status) {
        return ResponseEntity.ok(examinationService.updateRevaluationStatus(id, status));
    }

    @PostMapping("/forms")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ExamForm> submitExamForm(
            @RequestParam Long studentId,
            @RequestParam Long examId,
            @RequestParam String formType) {
        return ResponseEntity.ok(examinationService.submitExamForm(studentId, examId, formType));
    }

    @GetMapping("/forms/student/{studentId}")
    @PreAuthorize("hasAnyRole('STUDENT', 'ADMIN', 'EXAMINATION_OFFICER')")
    public ResponseEntity<List<ExamForm>> getExamFormsByStudent(@PathVariable Long studentId) {
        return ResponseEntity.ok(examinationService.getExamFormsByStudent(studentId));
    }

    @GetMapping("/admit-cards/student/{studentId}")
    @PreAuthorize("hasAnyRole('STUDENT', 'ADMIN', 'EXAMINATION_OFFICER')")
    public ResponseEntity<List<AdmitCard>> getAdmitCardsByStudent(@PathVariable Long studentId) {
        return ResponseEntity.ok(examinationService.getAdmitCardsByStudent(studentId));
    }

    @PostMapping("/admit-cards")
    @PreAuthorize("hasAnyRole('ADMIN', 'EXAMINATION_OFFICER')")
    public ResponseEntity<AdmitCard> generateAdmitCard(
            @RequestParam Long studentId,
            @RequestParam Long examId) {
        return ResponseEntity.ok(examinationService.generateAdmitCard(studentId, examId));
    }

    @GetMapping("/admit-cards/{admitCardId}/download")
    @PreAuthorize("hasAnyRole('STUDENT', 'ADMIN', 'EXAMINATION_OFFICER')")
    public ResponseEntity<byte[]> downloadAdmitCard(@PathVariable Long admitCardId) throws IOException {
        AdmitCard admitCard = examinationService.getAdmitCardById(admitCardId)
                .orElseThrow(() -> new RuntimeException("Admit card not found"));
        
        byte[] pdfData = admitCardPdfUtil.generateAdmitCardPdf(admitCard);
        
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        String filename = "AdmitCard_" + admitCard.getRollNumber() + ".pdf";
        headers.setContentDispositionFormData("attachment", filename);
        
        return ResponseEntity.ok()
                .headers(headers)
                .body(pdfData);
    }

    @PostMapping("/results")
    @PreAuthorize("hasAnyRole('ADMIN', 'EXAMINATION_OFFICER')")
    public ResponseEntity<Result> createResult(
            @RequestParam(required = false) Long studentId,
            @RequestParam Long examId,
            @RequestParam Double marks,
            @RequestParam String grade,
            @RequestParam(required = false) String enrollmentNo) {
        // Support both old API (by ID) and new API (by enrollment number)
        if (studentId != null) {
            return ResponseEntity.ok(examinationService.createResult(studentId, examId, marks, grade));
        } else if (enrollmentNo != null) {
            return ResponseEntity.ok(examinationService.createResultByEnrollment(enrollmentNo, examId, marks, grade));
        } else {
            return ResponseEntity.badRequest().build();
        }
    }

    @PostMapping("/revaluation")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<RevaluationRequest> submitRevaluationRequest(
            @RequestParam Long resultId,
            @RequestParam String requestType) {
        return ResponseEntity.ok(examinationService.submitRevaluationRequest(resultId, requestType));
    }
}

