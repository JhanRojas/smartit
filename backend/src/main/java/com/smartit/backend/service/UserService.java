package com.smartit.backend.service;

import com.smartit.backend.dto.request.UserCreateRequest;
import com.smartit.backend.dto.request.UserUpdateRequest;
import com.smartit.backend.dto.response.UserResponse;
import com.smartit.backend.entity.Role;
import com.smartit.backend.entity.User;
import com.smartit.backend.repository.RoleRepository;
import com.smartit.backend.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public UserResponse create(UserCreateRequest request) {

        String email = request.email().trim().toLowerCase(Locale.ROOT);
        String roleCode = request.roleCode().trim().toUpperCase(Locale.ROOT);

        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException(
                    "Ya existe un usuario registrado con ese correo"
            );
        }

        validateRole(roleCode);

        Role role = roleRepository.findByCode(roleCode)
                .orElseThrow(() ->
                        new IllegalArgumentException("El rol indicado no existe")
                );

        OffsetDateTime now = OffsetDateTime.now();

        User user = User.builder()
                .role(role)
                .firstName(request.firstName().trim())
                .lastName(request.lastName().trim())
                .email(email)
                .passwordHash(passwordEncoder.encode(request.password()))
                .active(true)
                .createdAt(now)
                .updatedAt(now)
                .build();

        return toResponse(userRepository.save(user));
    }

    @Transactional(readOnly = true)
    public List<UserResponse> findAll() {

        return userRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public UserResponse findById(Long id) {

        User user = getUser(id);

        return toResponse(user);
    }

    @Transactional
    public UserResponse update(Long id, UserUpdateRequest request) {

        User user = getUser(id);

        if ("ADMIN".equals(user.getRole().getCode())) {
            throw new IllegalArgumentException(
                    "No está permitido modificar una cuenta ADMIN desde este módulo"
            );
        }

        String email = request.email().trim().toLowerCase(Locale.ROOT);
        String roleCode = request.roleCode().trim().toUpperCase(Locale.ROOT);

        if (userRepository.existsByEmailAndIdNot(email, id)) {
            throw new IllegalArgumentException(
                    "El correo ya está registrado por otro usuario"
            );
        }

        validateRole(roleCode);

        Role role = roleRepository.findByCode(roleCode)
                .orElseThrow(() ->
                        new IllegalArgumentException("El rol indicado no existe")
                );

        user.setFirstName(request.firstName().trim());
        user.setLastName(request.lastName().trim());
        user.setEmail(email);
        user.setRole(role);
        user.setUpdatedAt(OffsetDateTime.now());

        return toResponse(userRepository.save(user));
    }

    @Transactional
    public UserResponse deactivate(Long id) {

        User user = getUser(id);

        if ("ADMIN".equals(user.getRole().getCode())) {
            throw new IllegalArgumentException(
                    "No está permitido desactivar una cuenta ADMIN"
            );
        }

        if (!user.getActive()) {
            throw new IllegalStateException("El usuario ya está desactivado");
        }

        user.setActive(false);
        user.setUpdatedAt(OffsetDateTime.now());

        return toResponse(userRepository.save(user));
    }

    @Transactional
    public UserResponse activate(Long id) {

        User user = getUser(id);

        if (user.getActive()) {
            throw new IllegalStateException("El usuario ya está activo");
        }

        user.setActive(true);
        user.setUpdatedAt(OffsetDateTime.now());

        return toResponse(userRepository.save(user));
    }

    private User getUser(Long id) {

        return userRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("Usuario no encontrado")
                );
    }

    private void validateRole(String roleCode) {

        if (!roleCode.equals("USER") && !roleCode.equals("TECH")) {
            throw new IllegalArgumentException(
                    "Solo se permite utilizar los roles USER o TECH"
            );
        }
    }

    private UserResponse toResponse(User user) {

        return new UserResponse(
                user.getId(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                user.getRole().getCode(),
                user.getActive(),
                user.getCreatedAt()
        );
    }
}