package com.lms.service;

import com.lms.dto.AdminDashboardStats;
import com.lms.dto.CourseResponse;
import com.lms.dto.UserResponse;
import com.lms.model.Role;
import com.lms.model.User;
import com.lms.repository.CourseRepository;
import com.lms.repository.EnrollmentRepository;
import com.lms.repository.ReviewRepository;
import com.lms.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class AdminService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private EnrollmentRepository enrollmentRepository;

    @Autowired
    private ReviewRepository reviewRepository;

    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .map(UserResponse::new)
                .collect(Collectors.toList());
    }

    public List<UserResponse> getUsersByRole(Role role) {
        return userRepository.findAll().stream()
                .filter(user -> user.getRole() == role)
                .map(UserResponse::new)
                .collect(Collectors.toList());
    }

    public Optional<UserResponse> updateUserRole(Long userId, Role newRole) {
        return userRepository.findById(userId)
                .map(user -> {
                    user.setRole(newRole);
                    User updatedUser = userRepository.save(user);
                    return new UserResponse(updatedUser);
                });
    }

    public boolean deleteUser(Long userId) {
        return userRepository.findById(userId)
                .map(user -> {
                    userRepository.delete(user);
                    return true;
                })
                .orElse(false);
    }

    public List<CourseResponse> getAllCoursesForAdmin() {
        return courseRepository.findAll().stream()
                .map(CourseResponse::new)
                .collect(Collectors.toList());
    }

    public boolean deleteCourse(Long courseId) {
        return courseRepository.findById(courseId)
                .map(course -> {
                    courseRepository.delete(course);
                    return true;
                })
                .orElse(false);
    }

    public AdminDashboardStats getDashboardStats() {
        // Reduce repeated findAll() calls that could cause inconsistent empty data under load
        List<User> all = new ArrayList<>(userRepository.findAll());
        Long totalUsers = (long) all.size();
        Long totalStudents = all.stream().filter(u -> u.getRole() == Role.STUDENT).count();
        Long totalInstructors = all.stream().filter(u -> u.getRole() == Role.INSTRUCTOR).count();
        Long totalAdmins = all.stream().filter(u -> u.getRole() == Role.ADMIN).count();
        Long totalCourses = courseRepository.count();
        Long totalEnrollments = enrollmentRepository.count();
        Long totalReviews = reviewRepository.count();

        return new AdminDashboardStats(
                totalUsers,
                totalStudents,
                totalInstructors,
                totalAdmins,
                totalCourses,
                totalEnrollments,
                totalReviews
        );
    }

    public Optional<UserResponse> getUserById(Long userId) {
        return userRepository.findById(userId)
                .map(UserResponse::new);
    }

    public List<UserResponse> searchUsers(String keyword) {
        return userRepository.findAll().stream()
                .filter(user -> 
                    user.getFirstName().toLowerCase().contains(keyword.toLowerCase()) ||
                    user.getLastName().toLowerCase().contains(keyword.toLowerCase()) ||
                    user.getEmail().toLowerCase().contains(keyword.toLowerCase())
                )
                .map(UserResponse::new)
                .collect(Collectors.toList());
    }
}
