package com.lms.service;

import com.lms.dto.CourseRequest;
import com.lms.dto.CourseResponse;
import com.lms.model.Course;
import com.lms.model.User;
import com.lms.repository.CourseRepository;
import com.lms.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class CourseService {

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private UserRepository userRepository;

    public List<CourseResponse> getAllCourses() {
        return courseRepository.findAll().stream()
                .map(CourseResponse::new)
                .collect(Collectors.toList());
    }

    public Optional<CourseResponse> getCourseById(Long id) {
        return courseRepository.findById(id)
                .map(CourseResponse::new);
    }

    public List<CourseResponse> getCoursesByInstructor(String instructorEmail) {
        User instructor = userRepository.findByEmail(instructorEmail)
                .orElseThrow(() -> new RuntimeException("Instructor not found"));
        
        return courseRepository.findByInstructor(instructor).stream()
                .map(CourseResponse::new)
                .collect(Collectors.toList());
    }

    public CourseResponse createCourse(CourseRequest courseRequest, String instructorEmail) {
        User instructor = userRepository.findByEmail(instructorEmail)
                .orElseThrow(() -> new RuntimeException("Instructor not found"));

        Course course = new Course();
        course.setTitle(courseRequest.getTitle());
        course.setDescription(courseRequest.getDescription());
        course.setPrice(courseRequest.getPrice());
        course.setThumbnail(courseRequest.getThumbnail());
        course.setInstructor(instructor);

        Course savedCourse = courseRepository.save(course);
        return new CourseResponse(savedCourse);
    }

    public Optional<CourseResponse> updateCourse(Long id, CourseRequest courseRequest, String instructorEmail) {
        return courseRepository.findById(id)
                .filter(course -> course.getInstructor().getEmail().equals(instructorEmail))
                .map(course -> {
                    course.setTitle(courseRequest.getTitle());
                    course.setDescription(courseRequest.getDescription());
                    course.setPrice(courseRequest.getPrice());
                    course.setThumbnail(courseRequest.getThumbnail());
                    return new CourseResponse(courseRepository.save(course));
                });
    }

    public boolean deleteCourse(Long id, String instructorEmail) {
        return courseRepository.findById(id)
                .filter(course -> course.getInstructor().getEmail().equals(instructorEmail))
                .map(course -> {
                    courseRepository.delete(course);
                    return true;
                })
                .orElse(false);
    }

    public List<CourseResponse> searchCourses(String keyword) {
        return courseRepository.findByTitleContainingOrDescriptionContaining(keyword).stream()
                .map(CourseResponse::new)
                .collect(Collectors.toList());
    }
}
