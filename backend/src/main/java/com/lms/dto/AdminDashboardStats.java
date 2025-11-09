package com.lms.dto;

public class AdminDashboardStats {
    private Long totalUsers;
    private Long totalStudents;
    private Long totalInstructors;
    private Long totalAdmins;
    private Long totalCourses;
    private Long totalEnrollments;
    private Long totalReviews;

    public AdminDashboardStats() {}

    public AdminDashboardStats(Long totalUsers, Long totalStudents, Long totalInstructors, 
                              Long totalAdmins, Long totalCourses, Long totalEnrollments, Long totalReviews) {
        this.totalUsers = totalUsers;
        this.totalStudents = totalStudents;
        this.totalInstructors = totalInstructors;
        this.totalAdmins = totalAdmins;
        this.totalCourses = totalCourses;
        this.totalEnrollments = totalEnrollments;
        this.totalReviews = totalReviews;
    }

    // Getters and Setters
    public Long getTotalUsers() { return totalUsers; }
    public void setTotalUsers(Long totalUsers) { this.totalUsers = totalUsers; }

    public Long getTotalStudents() { return totalStudents; }
    public void setTotalStudents(Long totalStudents) { this.totalStudents = totalStudents; }

    public Long getTotalInstructors() { return totalInstructors; }
    public void setTotalInstructors(Long totalInstructors) { this.totalInstructors = totalInstructors; }

    public Long getTotalAdmins() { return totalAdmins; }
    public void setTotalAdmins(Long totalAdmins) { this.totalAdmins = totalAdmins; }

    public Long getTotalCourses() { return totalCourses; }
    public void setTotalCourses(Long totalCourses) { this.totalCourses = totalCourses; }

    public Long getTotalEnrollments() { return totalEnrollments; }
    public void setTotalEnrollments(Long totalEnrollments) { this.totalEnrollments = totalEnrollments; }

    public Long getTotalReviews() { return totalReviews; }
    public void setTotalReviews(Long totalReviews) { this.totalReviews = totalReviews; }
}
