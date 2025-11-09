package com.lms.dto;

import com.lms.model.Role;
import jakarta.validation.constraints.NotNull;

public class UserRoleUpdateRequest {
    @NotNull(message = "Role is required")
    private Role role;

    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }
}
