package com.lms.repository;

import com.lms.model.Course;
import com.lms.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {
    List<Course> findByInstructor(User instructor);
    
    @Query("SELECT c FROM Course c " +
	       "WHERE LOWER(c.title) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
	       "   OR LOWER(c.description) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Course> findByTitleContainingOrDescriptionContaining(@Param("keyword") String keyword);
    
    @Query("SELECT c FROM Course c ORDER BY SIZE(c.enrollments) DESC")
    List<Course> findMostPopularCourses();
}
