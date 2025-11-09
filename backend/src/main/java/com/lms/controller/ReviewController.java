package com.lms.controller;

import com.lms.dto.ReviewRequest;
import com.lms.dto.ReviewResponse;
import com.lms.security.UserPrincipal;
import com.lms.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/api")
public class ReviewController {

    @Autowired
    private ReviewService reviewService;

    // Get all reviews for a specific course (public access)
    @GetMapping("/courses/{courseId}/reviews")
    public ResponseEntity<List<ReviewResponse>> getCourseReviews(@PathVariable Long courseId) {
        List<ReviewResponse> reviews = reviewService.getReviewsByCourse(courseId);
        return ResponseEntity.ok(reviews);
    }

    // Get course statistics (average rating and review count)
    @GetMapping("/courses/{courseId}/reviews/stats")
    public ResponseEntity<Map<String, Object>> getCourseReviewStats(@PathVariable Long courseId) {
        Double averageRating = reviewService.getAverageRating(courseId);
        Long reviewCount = reviewService.getReviewCount(courseId);
        
        Map<String, Object> stats = Map.of(
            "averageRating", averageRating,
            "reviewCount", reviewCount
        );
        
        return ResponseEntity.ok(stats);
    }

    // Add a review to a course (students only)
    @PostMapping("/courses/{courseId}/reviews")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<?> addReview(@PathVariable Long courseId,
                                      @Valid @RequestBody ReviewRequest reviewRequest,
                                      Authentication authentication) {
        try {
            UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
            ReviewResponse review = reviewService.addReview(courseId, reviewRequest, userPrincipal.getEmail())
                    .orElseThrow(() -> new RuntimeException("Failed to create review"));
            
            return ResponseEntity.ok(review);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Update a review (students can only update their own reviews)
    @PutMapping("/reviews/{reviewId}")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<?> updateReview(@PathVariable Long reviewId,
                                         @Valid @RequestBody ReviewRequest reviewRequest,
                                         Authentication authentication) {
        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        
        return reviewService.updateReview(reviewId, reviewRequest, userPrincipal.getEmail())
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Delete a review (students can only delete their own reviews)
    @DeleteMapping("/reviews/{reviewId}")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<?> deleteReview(@PathVariable Long reviewId, Authentication authentication) {
        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        boolean deleted = reviewService.deleteReview(reviewId, userPrincipal.getEmail());
        
        if (deleted) {
            return ResponseEntity.ok().build();
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    // Get all reviews by current student
    @GetMapping("/reviews/my-reviews")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<ReviewResponse>> getMyReviews(Authentication authentication) {
        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        List<ReviewResponse> reviews = reviewService.getReviewsByStudent(userPrincipal.getEmail());
        return ResponseEntity.ok(reviews);
    }

    // Check if current student has reviewed a specific course
    @GetMapping("/courses/{courseId}/reviews/check")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Boolean> hasReviewedCourse(@PathVariable Long courseId, Authentication authentication) {
        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        boolean hasReviewed = reviewService.hasUserReviewedCourse(courseId, userPrincipal.getEmail());
        return ResponseEntity.ok(hasReviewed);
    }
}
