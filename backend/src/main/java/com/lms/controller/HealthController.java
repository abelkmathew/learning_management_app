package com.lms.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.HashMap;
import java.util.Map;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/api")
public class HealthController {

    @Autowired
    private DataSource dataSource;

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        Map<String, Object> response = new HashMap<>();
        try (Connection connection = dataSource.getConnection()) {
            response.put("status", "UP");
            response.put("database", "CONNECTED");
            response.put("timestamp", System.currentTimeMillis());
            response.put("message", "Backend is running successfully!");

            // Minimal row counts (defensive: ignore errors)
            response.put("usersCount", safeCount(connection, "SELECT COUNT(*) FROM users"));
            response.put("coursesCount", safeCount(connection, "SELECT COUNT(*) FROM courses"));
            response.put("enrollmentsCount", safeCount(connection, "SELECT COUNT(*) FROM enrollments"));
            response.put("reviewsCount", safeCount(connection, "SELECT COUNT(*) FROM reviews"));

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("status", "DOWN");
            response.put("database", "DISCONNECTED");
            response.put("error", e.getMessage());
            response.put("timestamp", System.currentTimeMillis());
            return ResponseEntity.status(503).body(response);
        }
    }

    private Long safeCount(Connection c, String sql) {
        try (PreparedStatement ps = c.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            return rs.next() ? rs.getLong(1) : 0L;
        } catch (Exception ex) {
            return -1L; // indicates failure to count
        }
    }

    @GetMapping("/info")
    public ResponseEntity<Map<String, Object>> info() {
        Map<String, Object> response = new HashMap<>();
        response.put("app", "Learning Management System");
        response.put("version", "1.0.0");
        response.put("description", "Online Learning Management System Backend");
        response.put("port", 8080);
        response.put("endpoints", Map.of(
            "auth", "/api/auth/*",
            "courses", "/api/courses/*", 
            "admin", "/api/admin/*",
            "reviews", "/api/reviews/*"
        ));
        
        return ResponseEntity.ok(response);
    }
}
