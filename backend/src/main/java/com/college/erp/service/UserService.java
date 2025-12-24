package com.college.erp.service;

import com.college.erp.dto.StudentDto;
import com.college.erp.dto.TeacherDto;
import com.college.erp.dto.UserDto;
import com.college.erp.model.*;
import com.college.erp.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private TeacherRepository teacherRepository;

    @Autowired
    private AdminRepository adminRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public List<UserDto> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public List<UserDto> searchUsersByEmail(String email) {
        return userRepository.findByEmailContainingIgnoreCase(email).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public UserDto getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return convertToDto(user);
    }

    public Object getCurrentUserProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (user.getRole() == User.Role.STUDENT) {
            Student student = studentRepository.findByUserId(user.getId())
                    .orElseThrow(() -> new RuntimeException("Student not found"));
            return convertToStudentDto(student);
        } else if (user.getRole() == User.Role.TEACHER) {
            Teacher teacher = teacherRepository.findByUserId(user.getId())
                    .orElseThrow(() -> new RuntimeException("Teacher not found"));
            return convertToTeacherDto(teacher);
        } else {
            return convertToDto(user);
        }
    }

    @Transactional
    public StudentDto createStudent(StudentDto studentDto) {
        if (userRepository.existsByEmail(studentDto.getUser().getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        User user = new User();
        user.setEmail(studentDto.getUser().getEmail());
        user.setPassword(passwordEncoder.encode("defaultPassword123")); // Should be changed on first login
        user.setRole(User.Role.STUDENT);
        user.setStatus(User.UserStatus.ACTIVE);
        user = userRepository.save(user);

        Student student = new Student();
        student.setUser(user);
        student.setEnrollmentNo(studentDto.getEnrollmentNo());
        student.setFirstName(studentDto.getFirstName());
        student.setLastName(studentDto.getLastName());
        student.setPhone(studentDto.getPhone());
        student.setAddress(studentDto.getAddress());
        student.setSemester(studentDto.getSemester());
        student.setBatch(studentDto.getBatch());
        student.setGpa(studentDto.getGpa() != null ? studentDto.getGpa() : java.math.BigDecimal.ZERO);
        student = studentRepository.save(student);

        return convertToStudentDto(student);
    }

    @Transactional
    public TeacherDto createTeacher(TeacherDto teacherDto) {
        if (userRepository.existsByEmail(teacherDto.getUser().getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        User user = new User();
        user.setEmail(teacherDto.getUser().getEmail());
        user.setPassword(passwordEncoder.encode("defaultPassword123")); // Should be changed on first login
        user.setRole(User.Role.TEACHER);
        user.setStatus(User.UserStatus.ACTIVE);
        user = userRepository.save(user);

        Teacher teacher = new Teacher();
        teacher.setUser(user);
        teacher.setEmployeeId(teacherDto.getEmployeeId());
        teacher.setFirstName(teacherDto.getFirstName());
        teacher.setLastName(teacherDto.getLastName());
        teacher.setPhone(teacherDto.getPhone());
        teacher.setDepartment(teacherDto.getDepartment());
        teacher.setQualification(teacherDto.getQualification());
        teacher = teacherRepository.save(teacher);

        return convertToTeacherDto(teacher);
    }

    @Transactional
    public UserDto createAdmin(UserDto userDto) {
        if (userRepository.existsByEmail(userDto.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        User user = new User();
        user.setEmail(userDto.getEmail());
        user.setPassword(passwordEncoder.encode("defaultPassword123")); // Should be changed on first login
        user.setRole(User.Role.ADMIN);
        user.setStatus(User.UserStatus.ACTIVE);
        user = userRepository.save(user);

        Admin admin = new Admin();
        admin.setUser(user);
        admin.setDesignation("Administrator");
        adminRepository.save(admin);

        return convertToDto(user);
    }

    @Transactional
    public UserDto createSimpleUser(UserDto userDto) {
        if (userRepository.existsByEmail(userDto.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        User user = new User();
        user.setEmail(userDto.getEmail());
        user.setPassword(passwordEncoder.encode("defaultPassword123")); // Should be changed on first login
        user.setRole(User.Role.valueOf(userDto.getRole()));
        user.setStatus(User.UserStatus.valueOf(userDto.getStatus() != null ? userDto.getStatus() : "ACTIVE"));
        user = userRepository.save(user);

        return convertToDto(user);
    }

    @Transactional
    public UserDto updateUser(Long id, UserDto userDto) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!user.getEmail().equals(userDto.getEmail()) && userRepository.existsByEmail(userDto.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        user.setEmail(userDto.getEmail());
        user.setStatus(User.UserStatus.valueOf(userDto.getStatus()));
        user = userRepository.save(user);

        return convertToDto(user);
    }

    @Transactional
    public void deleteUser(Long id) {
        if (!userRepository.existsById(id)) {
            throw new RuntimeException("User not found");
        }
        userRepository.deleteById(id);
    }

    private UserDto convertToDto(User user) {
        UserDto dto = new UserDto();
        dto.setId(user.getId());
        dto.setEmail(user.getEmail());
        dto.setRole(user.getRole().name());
        dto.setStatus(user.getStatus().name());
        return dto;
    }

    public StudentDto convertToStudentDto(Student student) {
        StudentDto dto = new StudentDto();
        dto.setId(student.getId());
        dto.setUserId(student.getUser().getId());
        dto.setEnrollmentNo(student.getEnrollmentNo());
        dto.setFirstName(student.getFirstName());
        dto.setLastName(student.getLastName());
        dto.setPhone(student.getPhone());
        dto.setAddress(student.getAddress());
        dto.setSemester(student.getSemester());
        dto.setBatch(student.getBatch());
        dto.setGpa(student.getGpa());
        dto.setUser(convertToDto(student.getUser()));
        return dto;
    }

    public TeacherDto convertToTeacherDto(Teacher teacher) {
        TeacherDto dto = new TeacherDto();
        dto.setId(teacher.getId());
        dto.setUserId(teacher.getUser().getId());
        dto.setEmployeeId(teacher.getEmployeeId());
        dto.setFirstName(teacher.getFirstName());
        dto.setLastName(teacher.getLastName());
        dto.setPhone(teacher.getPhone());
        dto.setDepartment(teacher.getDepartment());
        dto.setQualification(teacher.getQualification());
        dto.setUser(convertToDto(teacher.getUser()));
        return dto;
    }
}

