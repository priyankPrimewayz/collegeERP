package com.college.erp.controller;

import com.college.erp.dto.StudentDto;
import com.college.erp.dto.TeacherDto;
import com.college.erp.dto.UserDto;
import com.college.erp.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserService userService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UserDto>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<List<UserDto>> searchUsersByEmail(@RequestParam String email) {
        return ResponseEntity.ok(userService.searchUsersByEmail(email));
    }

    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('ADMIN', 'STUDENT', 'TEACHER', 'HR', 'LIBRARIAN', 'EXAMINATION_OFFICER')")
    public ResponseEntity<?> getCurrentUserProfile(org.springframework.security.core.Authentication authentication) {
        String email = authentication.getName();
        return ResponseEntity.ok(userService.getCurrentUserProfile(email));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'STUDENT', 'TEACHER')")
    public ResponseEntity<UserDto> getUserById(@PathVariable Long id) {
        return ResponseEntity.ok(userService.getUserById(id));
    }

    @PostMapping("/students")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<StudentDto> createStudent(@RequestBody StudentDto studentDto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.createStudent(studentDto));
    }

    @PostMapping("/teachers")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<TeacherDto> createTeacher(@RequestBody TeacherDto teacherDto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.createTeacher(teacherDto));
    }

    @PostMapping("/admins")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserDto> createAdmin(@RequestBody UserDto userDto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.createAdmin(userDto));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserDto> createUser(@RequestBody UserDto userDto) {
        // Create user based on role with minimal info
        if ("STUDENT".equals(userDto.getRole())) {
            StudentDto studentDto = new StudentDto();
            studentDto.setUser(userDto);
            studentDto.setEnrollmentNo("ENR" + System.currentTimeMillis());
            studentDto.setFirstName("Student");
            studentDto.setLastName("User");
            studentDto.setSemester(1);
            studentDto.setBatch("2024");
            return ResponseEntity.status(HttpStatus.CREATED).body(userService.createStudent(studentDto).getUser());
        } else if ("TEACHER".equals(userDto.getRole())) {
            TeacherDto teacherDto = new TeacherDto();
            teacherDto.setUser(userDto);
            teacherDto.setEmployeeId("EMP" + System.currentTimeMillis());
            teacherDto.setFirstName("Teacher");
            teacherDto.setLastName("User");
            teacherDto.setDepartment("General");
            return ResponseEntity.status(HttpStatus.CREATED).body(userService.createTeacher(teacherDto).getUser());
        } else if ("ADMIN".equals(userDto.getRole())) {
            return ResponseEntity.status(HttpStatus.CREATED).body(userService.createAdmin(userDto));
        } else if ("LIBRARIAN".equals(userDto.getRole()) || "HR".equals(userDto.getRole()) || "EXAMINATION_OFFICER".equals(userDto.getRole())) {
            // These roles don't have separate entity tables, just create a User record
            return ResponseEntity.status(HttpStatus.CREATED).body(userService.createSimpleUser(userDto));
        } else {
            throw new RuntimeException("Invalid role: " + userDto.getRole());
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserDto> updateUser(@PathVariable Long id, @RequestBody UserDto userDto) {
        return ResponseEntity.ok(userService.updateUser(id, userDto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }
}

