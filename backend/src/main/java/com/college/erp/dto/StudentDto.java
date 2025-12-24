package com.college.erp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StudentDto {
    private Long id;
    private Long userId;
    private String enrollmentNo;
    private String firstName;
    private String lastName;
    private String phone;
    private String address;
    private Integer semester;
    private String batch;
    private BigDecimal gpa;
    private UserDto user;
}

