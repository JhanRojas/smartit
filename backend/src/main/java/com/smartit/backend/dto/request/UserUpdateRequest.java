package com.smartit.backend.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UserUpdateRequest(

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 100)
    String firstName,

    @NotBlank(message = "El apellido es obligatorio")
    @Size(max = 100)
    String lastName,

    @NotBlank(message = "El correo es obligatorio")
    @Email(message = "El correo no es válido")
    @Size(max = 150)
    String email,

    @NotBlank(message = "El rol es obligatorio")
    String roleCode

) {}