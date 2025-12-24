package com.college.erp.service;

import com.college.erp.dto.LoginRequest;
import com.college.erp.dto.LoginResponse;
import com.college.erp.dto.PasswordResetRequest;
import com.college.erp.dto.PasswordResetConfirmRequest;
import com.college.erp.model.User;
import com.college.erp.repository.UserRepository;
import com.college.erp.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private JavaMailSender mailSender;

    // In-memory storage for reset tokens (in production, use Redis or database)
    private final Map<String, PasswordResetToken> resetTokens = new HashMap<>();

    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid email or password");
        }

        if (user.getStatus() != User.UserStatus.ACTIVE) {
            throw new RuntimeException("User account is not active");
        }

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());

        LoginResponse.UserDto userDto = new LoginResponse.UserDto();
        userDto.setId(user.getId());
        userDto.setEmail(user.getEmail());
        userDto.setRole(user.getRole().name());

        LoginResponse response = new LoginResponse();
        response.setToken(token);
        response.setUser(userDto);

        return response;
    }

    @Transactional
    public void requestPasswordReset(PasswordResetRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        String resetToken = UUID.randomUUID().toString();
        resetTokens.put(resetToken, new PasswordResetToken(user.getId(), System.currentTimeMillis() + 3600000)); // 1 hour expiry

        // Send email with reset link
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(user.getEmail());
        message.setSubject("Password Reset Request");
        message.setText("Click the following link to reset your password: http://localhost:3000/reset-password?token=" + resetToken);
        mailSender.send(message);
    }

    @Transactional
    public void confirmPasswordReset(PasswordResetConfirmRequest request) {
        PasswordResetToken tokenData = resetTokens.get(request.getToken());
        if (tokenData == null || tokenData.expiryTime < System.currentTimeMillis()) {
            throw new RuntimeException("Invalid or expired reset token");
        }

        User user = userRepository.findById(tokenData.userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        resetTokens.remove(request.getToken());
    }

    private static class PasswordResetToken {
        final Long userId;
        final long expiryTime;

        PasswordResetToken(Long userId, long expiryTime) {
            this.userId = userId;
            this.expiryTime = expiryTime;
        }
    }
}

