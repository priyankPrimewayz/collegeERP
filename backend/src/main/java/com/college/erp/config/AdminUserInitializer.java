package com.college.erp.config;

import com.college.erp.model.Admin;
import com.college.erp.model.User;
import com.college.erp.repository.AdminRepository;
import com.college.erp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminUserInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AdminRepository adminRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Check if admin user exists
        if (!userRepository.existsByEmail("admin@college.edu")) {
            // Create admin user
            User adminUser = new User();
            adminUser.setEmail("admin@college.edu");
            adminUser.setPassword(passwordEncoder.encode("defaultPassword123"));
            adminUser.setRole(User.Role.ADMIN);
            adminUser.setStatus(User.UserStatus.ACTIVE);
            adminUser = userRepository.save(adminUser);

            // Create admin record
            Admin admin = new Admin();
            admin.setUser(adminUser);
            admin.setDesignation("Super Administrator");
            adminRepository.save(admin);

            System.out.println("Default admin user created: admin@college.edu / defaultPassword123");
        } else {
            // Update password if user exists but password might be wrong
            User adminUser = userRepository.findByEmail("admin@college.edu").orElse(null);
            if (adminUser != null) {
                // Update password to ensure it's correct
                adminUser.setPassword(passwordEncoder.encode("defaultPassword123"));
                adminUser.setStatus(User.UserStatus.ACTIVE);
                userRepository.save(adminUser);
                System.out.println("Default admin user password updated: admin@college.edu / defaultPassword123");
            }
        }
    }
}

