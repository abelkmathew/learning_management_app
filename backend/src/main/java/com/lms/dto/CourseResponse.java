package com.lms.dto;

import com.lms.model.Course;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class CourseResponse {
    private Long id;
    private String title;
    private String description;
    private BigDecimal price;
    private String thumbnail;
    private LocalDateTime createdAt;
    private String instructorName;
    private String instructorEmail;
    private Long enrollmentCount;
    private Double averageRating;
    private Long reviewCount;

    public CourseResponse(Course course) {
        this.id = course.getId();
        this.title = course.getTitle();
        this.description = course.getDescription();
        this.price = course.getPrice();
        this.thumbnail = course.getThumbnail();
        this.createdAt = course.getCreatedAt();
        this.instructorName = course.getInstructor().getFirstName() + " " + course.getInstructor().getLastName();
        this.instructorEmail = course.getInstructor().getEmail();
        this.enrollmentCount = (long) course.getEnrollments().size();
        this.averageRating = course.getReviews().stream()
                .mapToInt(review -> review.getRating())
                .average()
                .orElse(0.0);
        this.reviewCount = (long) course.getReviews().size();
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }

    public String getThumbnail() { return thumbnail; }
    public void setThumbnail(String thumbnail) { this.thumbnail = thumbnail; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public String getInstructorName() { return instructorName; }
    public void setInstructorName(String instructorName) { this.instructorName = instructorName; }

    public String getInstructorEmail() { return instructorEmail; }
    public void setInstructorEmail(String instructorEmail) { this.instructorEmail = instructorEmail; }

    public Long getEnrollmentCount() { return enrollmentCount; }
    public void setEnrollmentCount(Long enrollmentCount) { this.enrollmentCount = enrollmentCount; }

    public Double getAverageRating() { return averageRating; }
    public void setAverageRating(Double averageRating) { this.averageRating = averageRating; }

    public Long getReviewCount() { return reviewCount; }
    public void setReviewCount(Long reviewCount) { this.reviewCount = reviewCount; }
}
