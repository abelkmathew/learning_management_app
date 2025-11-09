package com.lms.service;

import com.lms.dto.ReviewRequest;
import com.lms.dto.ReviewResponse;
import com.lms.model.Course;
import com.lms.model.Review;
import com.lms.model.User;
import com.lms.repository.CourseRepository;
import com.lms.repository.EnrollmentRepository;
import com.lms.repository.ReviewRepository;
import com.lms.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class ReviewService {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EnrollmentRepository enrollmentRepository;

    public List<ReviewResponse> getReviewsByCourse(Long courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        return reviewRepository.findByCourseOrderByCreatedAtDesc(course).stream()
                .map(ReviewResponse::new)
                .collect(Collectors.toList());
    }

    public Optional<ReviewResponse> addReview(Long courseId, ReviewRequest reviewRequest, String studentEmail) {
        User student = userRepository.findByEmail(studentEmail)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        // Check if student is enrolled in the course
        if (!enrollmentRepository.existsByStudentAndCourse(student, course)) {
            throw new RuntimeException("You must be enrolled in this course to review it");
        }

        // Check if student has already reviewed this course
        if (reviewRepository.existsByStudentAndCourse(student, course)) {
            throw new RuntimeException("You have already reviewed this course");
        }

        Review review = new Review();
        review.setRating(reviewRequest.getRating());
        review.setComment(reviewRequest.getComment());
        review.setStudent(student);
        review.setCourse(course);

        Review savedReview = reviewRepository.save(review);
        return Optional.of(new ReviewResponse(savedReview));
    }

    public Optional<ReviewResponse> updateReview(Long reviewId, ReviewRequest reviewRequest, String studentEmail) {
        User student = userRepository.findByEmail(studentEmail)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        return reviewRepository.findById(reviewId)
                .filter(review -> review.getStudent().getEmail().equals(studentEmail))
                .map(review -> {
                    review.setRating(reviewRequest.getRating());
                    review.setComment(reviewRequest.getComment());
                    return new ReviewResponse(reviewRepository.save(review));
                });
    }

    public boolean deleteReview(Long reviewId, String studentEmail) {
        return reviewRepository.findById(reviewId)
                .filter(review -> review.getStudent().getEmail().equals(studentEmail))
                .map(review -> {
                    reviewRepository.delete(review);
                    return true;
                })
                .orElse(false);
    }

    public List<ReviewResponse> getReviewsByStudent(String studentEmail) {
        User student = userRepository.findByEmail(studentEmail)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        return reviewRepository.findByStudent(student).stream()
                .map(ReviewResponse::new)
                .collect(Collectors.toList());
    }

    public Double getAverageRating(Long courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        Double avgRating = reviewRepository.findAverageRatingByCourse(course);
        return avgRating != null ? avgRating : 0.0;
    }

    public Long getReviewCount(Long courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        return reviewRepository.countByCourse(course);
    }

    public boolean hasUserReviewedCourse(Long courseId, String studentEmail) {
        User student = userRepository.findByEmail(studentEmail)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        return reviewRepository.existsByStudentAndCourse(student, course);
    }
}
