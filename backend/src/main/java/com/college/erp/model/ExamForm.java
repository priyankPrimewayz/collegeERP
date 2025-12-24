package com.college.erp.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "exam_forms")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ExamForm {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne
    @JoinColumn(name = "exam_id", nullable = false)
    private Exam exam;

    @Column(name = "form_type", nullable = false)
    private String formType; // REGULAR, RE_APPEAR, RE_CHECKING, RE_EVALUATION

    @Column
    @Enumerated(EnumType.STRING)
    private FormStatus status = FormStatus.PENDING;

    @Column(name = "submitted_at")
    private LocalDateTime submittedAt;

    @PrePersist
    protected void onCreate() {
        submittedAt = LocalDateTime.now();
    }

    public enum FormStatus {
        PENDING, APPROVED, REJECTED
    }
}

