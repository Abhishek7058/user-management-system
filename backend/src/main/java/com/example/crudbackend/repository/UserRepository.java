package com.example.crudbackend.repository;

import com.example.crudbackend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    
    // Find user by email
    Optional<User> findByEmail(String email);
    
    // Find users by name containing (case insensitive)
    @Query("SELECT u FROM User u WHERE LOWER(u.name) LIKE LOWER(CONCAT('%', :name, '%'))")
    List<User> findByNameContainingIgnoreCase(@Param("name") String name);
    
    // Find users by phone
    Optional<User> findByPhone(String phone);
    
    // Check if email exists
    boolean existsByEmail(String email);
    
    // Find all users ordered by name
    @Query("SELECT u FROM User u ORDER BY u.name ASC")
    List<User> findAllOrderByName();
    
    // Find all users ordered by creation date (newest first)
    @Query("SELECT u FROM User u ORDER BY u.createdAt DESC")
    List<User> findAllOrderByCreatedAtDesc();
}