package com.college.erp.service;

import com.college.erp.model.*;
import com.college.erp.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ExaminationService {

    @Autowired
    private ExamRepository examRepository;

    @Autowired
    private ExamFormRepository examFormRepository;

    @Autowired
    private AdmitCardRepository admitCardRepository;

    @Autowired
    private ResultRepository resultRepository;

    @Autowired
    private RevaluationRequestRepository revaluationRequestRepository;

    @Autowired
    private StudentRepository studentRepository;

    public Exam createExam(Exam exam) {
        return examRepository.save(exam);
    }

    public ExamForm submitExamForm(Long studentId, Long examId, String formType) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new RuntimeException("Exam not found"));

        ExamForm form = new ExamForm();
        form.setStudent(student);
        form.setExam(exam);
        form.setFormType(formType);
        form.setStatus(ExamForm.FormStatus.PENDING);

        return examFormRepository.save(form);
    }

    @Transactional
    public AdmitCard generateAdmitCard(Long studentId, Long examId) {
        // Check if admit card already exists
        Optional<AdmitCard> existingCard = admitCardRepository.findByStudentIdAndExamId(studentId, examId);
        if (existingCard.isPresent()) {
            return existingCard.get();
        }

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new RuntimeException("Exam not found"));

        AdmitCard admitCard = new AdmitCard();
        admitCard.setStudent(student);
        admitCard.setExam(exam);
        admitCard.setRollNumber(generateRollNumber(examId, studentId));
        admitCard.setHallNumber("HALL-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());

        return admitCardRepository.save(admitCard);
    }

    public Result createResult(Long studentId, Long examId, Double marks, String grade) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new RuntimeException("Exam not found"));

        Result result = new Result();
        result.setStudent(student);
        result.setExam(exam);
        result.setMarks(java.math.BigDecimal.valueOf(marks));
        result.setGrade(grade);
        result.setStatus(Result.ResultStatus.PUBLISHED);

        return resultRepository.save(result);
    }

    public Result createResultByEnrollment(String enrollmentNo, Long examId, Double marks, String grade) {
        Student student = studentRepository.findByEnrollmentNo(enrollmentNo)
                .orElseThrow(() -> new RuntimeException("Student not found with enrollment number: " + enrollmentNo));
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new RuntimeException("Exam not found"));

        Result result = new Result();
        result.setStudent(student);
        result.setExam(exam);
        result.setMarks(java.math.BigDecimal.valueOf(marks));
        result.setGrade(grade);
        result.setStatus(Result.ResultStatus.PUBLISHED);

        return resultRepository.save(result);
    }

    public RevaluationRequest submitRevaluationRequest(Long resultId, String requestType) {
        Result result = resultRepository.findById(resultId)
                .orElseThrow(() -> new RuntimeException("Result not found"));

        RevaluationRequest request = new RevaluationRequest();
        request.setResult(result);
        request.setRequestType(requestType);
        request.setStatus(RevaluationRequest.RequestStatus.PENDING);

        return revaluationRequestRepository.save(request);
    }

    private String generateRollNumber(Long examId, Long studentId) {
        return "EX" + examId + "-" + studentId + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
    }

    public List<Exam> getAllExams() {
        return examRepository.findAll();
    }

    public java.util.Optional<Exam> getExamById(Long id) {
        return examRepository.findById(id);
    }

    @Transactional
    public java.util.Optional<Exam> updateExam(Long id, Exam examDetails) {
        return examRepository.findById(id)
                .map(exam -> {
                    exam.setName(examDetails.getName());
                    exam.setType(examDetails.getType());
                    exam.setSemester(examDetails.getSemester());
                    exam.setExamDate(examDetails.getExamDate());
                    exam.setStatus(examDetails.getStatus());
                    return examRepository.save(exam);
                });
    }

    @Transactional
    public void deleteExam(Long id) {
        examRepository.deleteById(id);
    }

    public List<ExamForm> getExamFormsByStudent(Long studentId) {
        return examFormRepository.findByStudentId(studentId);
    }

    public List<ExamForm> getAllExamForms() {
        return examFormRepository.findAll();
    }

    @Transactional
    public ExamForm updateExamFormStatus(Long id, ExamForm.FormStatus status) {
        ExamForm form = examFormRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Exam form not found"));
        form.setStatus(status);
        return examFormRepository.save(form);
    }

    public List<AdmitCard> getAllAdmitCards() {
        return admitCardRepository.findAll();
    }

    public List<AdmitCard> getAdmitCardsByStudent(Long studentId) {
        return admitCardRepository.findByStudentId(studentId);
    }

    public Optional<AdmitCard> getAdmitCardById(Long id) {
        return admitCardRepository.findById(id);
    }

    public List<Result> getAllResults() {
        return resultRepository.findAll();
    }

    public List<Result> getResultsByStudent(Long studentId) {
        return resultRepository.findByStudentId(studentId);
    }

    public List<RevaluationRequest> getAllRevaluationRequests() {
        return revaluationRequestRepository.findAll();
    }

    public List<RevaluationRequest> getRevaluationRequestsByStudent(Long studentId) {
        // Get all results for the student first, then get revaluation requests for those results
        List<Result> studentResults = resultRepository.findByStudentId(studentId);
        return studentResults.stream()
                .flatMap(result -> revaluationRequestRepository.findByResultId(result.getId()).stream())
                .collect(Collectors.toList());
    }

    @Transactional
    public RevaluationRequest updateRevaluationStatus(Long id, RevaluationRequest.RequestStatus status) {
        RevaluationRequest request = revaluationRequestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Revaluation request not found"));
        request.setStatus(status);
        return revaluationRequestRepository.save(request);
    }
}

