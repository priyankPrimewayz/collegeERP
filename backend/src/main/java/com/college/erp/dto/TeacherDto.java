package com.college.erp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TeacherDto {
    private Long id;
    private Long userId;
    private String employeeId;
    private String firstName;
    private String lastName;
    private String phone;
    private String department;
    private String qualification;
    private UserDto user;
}

