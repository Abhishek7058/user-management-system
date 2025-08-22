package com.example.crudbackend.service;

import com.example.crudbackend.entity.User;
import com.example.crudbackend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class UserService {
    
    @Autowired
    private UserRepository userRepository;
    
    // Create a new user
    public User createUser(User user) {
        // Check if email already exists
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new RuntimeException("Email already exists: " + user.getEmail());
        }
        return userRepository.save(user);
    }
    
    // Get all users
    public List<User> getAllUsers() {
        return userRepository.findAllOrderByCreatedAtDesc();
    }
    
    // Get user by ID
    public Optional<User> getUserById(Long id) {
        return userRepository.findById(id);
    }
    
    // Get user by email
    public Optional<User> getUserByEmail(String email) {
        return userRepository.findByEmail(email);
    }
    
    // Search users by name
    public List<User> searchUsersByName(String name) {
        return userRepository.findByNameContainingIgnoreCase(name);
    }
    
    // Update user
    public User updateUser(Long id, User userDetails) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
        
        // Check if email is being changed and if new email already exists
        if (!user.getEmail().equals(userDetails.getEmail()) && 
            userRepository.existsByEmail(userDetails.getEmail())) {
            throw new RuntimeException("Email already exists: " + userDetails.getEmail());
        }
        
        user.setName(userDetails.getName());
        user.setEmail(userDetails.getEmail());
        user.setPhone(userDetails.getPhone());
        user.setAddress(userDetails.getAddress());
        
        return userRepository.save(user);
    }
    
    // Delete user
    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
        userRepository.delete(user);
    }
    
    // Check if user exists
    public boolean userExists(Long id) {
        return userRepository.existsById(id);
    }
    
    // Get total user count
    public long getTotalUserCount() {
        return userRepository.count();
    }
    
    // Advanced search with multiple criteria
    public List<User> searchUsers(String name, String email, String phone, String address) {
        List<User> allUsers = userRepository.findAll();
        return allUsers.stream()
                .filter(user -> name == null || user.getName().toLowerCase().contains(name.toLowerCase()))
                .filter(user -> email == null || user.getEmail().toLowerCase().contains(email.toLowerCase()))
                .filter(user -> phone == null || (user.getPhone() != null && user.getPhone().contains(phone)))
                .filter(user -> address == null || (user.getAddress() != null && user.getAddress().toLowerCase().contains(address.toLowerCase())))
                .collect(Collectors.toList());
    }
    
    // Get users with pagination and sorting
    public Map<String, Object> getUsersPaginated(int page, int size, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("desc") ? 
                Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<User> userPage = userRepository.findAll(pageable);
        
        Map<String, Object> response = new HashMap<>();
        response.put("users", userPage.getContent());
        response.put("currentPage", userPage.getNumber());
        response.put("totalItems", userPage.getTotalElements());
        response.put("totalPages", userPage.getTotalPages());
        response.put("hasNext", userPage.hasNext());
        response.put("hasPrevious", userPage.hasPrevious());
        
        return response;
    }
    
    // Filter users by date range
    public List<User> filterUsersByDateRange(String startDate, String endDate) {
        List<User> allUsers = userRepository.findAll();
        
        if (startDate == null && endDate == null) {
            return allUsers;
        }
        
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
        
        return allUsers.stream()
                .filter(user -> {
                    if (user.getCreatedAt() == null) return false;
                    
                    LocalDateTime userDate = user.getCreatedAt();
                    
                    if (startDate != null) {
                        LocalDateTime start = LocalDateTime.parse(startDate + "T00:00:00");
                        if (userDate.isBefore(start)) return false;
                    }
                    
                    if (endDate != null) {
                        LocalDateTime end = LocalDateTime.parse(endDate + "T23:59:59");
                        if (userDate.isAfter(end)) return false;
                    }
                    
                    return true;
                })
                .collect(Collectors.toList());
    }
}