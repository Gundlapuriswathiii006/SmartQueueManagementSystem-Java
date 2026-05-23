package com.smartqueue.controller;

import com.smartqueue.dto.QueueDTOs.*;
import lombok.extern.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Value("${app.staff.pin:1234}")
    private String staffPin;

    @Value("${app.staff.token:smartqueue-staff-secret-2025}")
    private String staffToken;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {
        if (req.getPin() == null || req.getPin().isBlank())
            return ResponseEntity.badRequest().body(Map.of("error", "PIN required"));

        if (req.getPin().equals(staffPin)) {
            log.info("Staff login successful");
            return ResponseEntity.ok(new LoginResponse(staffToken, "staff", "Login successful"));
        }

        log.warn("Wrong PIN attempt");
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
            .body(Map.of("error", "Wrong PIN. Access denied."));
    }

    @PostMapping("/verify")
    public ResponseEntity<?> verify(@RequestHeader(value = "x-staff-token", required = false) String token) {
        if (staffToken.equals(token))
            return ResponseEntity.ok(Map.of("valid", true, "role", "staff"));
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("valid", false));
    }
}
