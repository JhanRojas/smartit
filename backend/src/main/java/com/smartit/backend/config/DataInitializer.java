package com.smartit.backend.config;

import com.smartit.backend.entity.Role;
import com.smartit.backend.entity.User;
import com.smartit.backend.repository.RoleRepository;
import com.smartit.backend.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${smartit.admin.email:admin@smartit.com}")
    private String adminEmail;

    @Value("${smartit.admin.password}")
    private String adminPassword;

    @Override
    @Transactional
    public void run(String... args) {

        if (userRepository.findByEmail(adminEmail).isPresent()) {
            System.out.println(
                    "SmartIT: El administrador inicial ya existe."
            );
            return;
        }

        Role adminRole = roleRepository.findByCode("ADMIN")
                .orElseThrow(() -> new IllegalStateException(
                        "No existe el rol ADMIN en la base de datos."
                ));

        OffsetDateTime now = OffsetDateTime.now();

        User admin = User.builder()
                .role(adminRole)
                .firstName("Administrador")
                .lastName("SmartIT")
                .email(adminEmail)
                .passwordHash(passwordEncoder.encode(adminPassword))
                .active(true)
                .createdAt(now)
                .updatedAt(now)
                .build();

        userRepository.save(admin);

        System.out.println(
                "SmartIT: Administrador inicial creado correctamente."
        );
    }
}