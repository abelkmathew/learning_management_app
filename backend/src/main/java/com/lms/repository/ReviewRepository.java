package com.lms.repository;

import com.lms.model.Course;
import com.lms.model.Review;
import com.lms.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByCourse(Course course);
    List<Review> findByStudent(User student);
    Optional<Review> findByStudentAndCourse(User student, Course course);
    boolean existsByStudentAndCourse(User student, Course course);
    
    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.course = :course")
    Double findAverageRatingByCourse(@Param("course") Course course);
    
    @Query("SELECT COUNT(r) FROM Review r WHERE r.course = :course")
    Long countByCourse(@Param("course") Course course);
    
    @Query("SELECT r FROM Review r WHERE r.course = :course ORDER BY r.createdAt DESC")
    List<Review> findByCourseOrderByCreatedAtDesc(@Param("course") Course course);
}
