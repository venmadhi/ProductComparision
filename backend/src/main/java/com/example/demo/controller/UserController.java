package com.example.demo.controller;

import com.example.demo.model.User;
import com.example.demo.model.Product;
import com.example.demo.repository.UserRepository;
import com.example.demo.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    // Register New User
    @PostMapping("/register")
    public ResponseEntity<User> register(@RequestBody Map<String, String> payload) {
        String email = payload.get("email");
        String name = payload.get("name");
        String password = payload.get("password"); // Stored plain/mocked for prototyping brevity
        
        if (userRepository.findByEmail(email).isPresent()) {
            return ResponseEntity.badRequest().build();
        }
        
        User newUser = new User(name, email, password);
        return ResponseEntity.ok(userRepository.save(newUser));
    }

    // Standard Login
    @PostMapping("/login")
    public ResponseEntity<User> login(@RequestBody Map<String, String> payload) {
        String email = payload.get("email");
        String password = payload.get("password");
        
        Optional<User> existing = userRepository.findByEmail(email);
        if (existing.isPresent() && existing.get().getPassword().equals(password)) {
            return ResponseEntity.ok(existing.get());
        }
        return ResponseEntity.status(401).build();
    }

    // Forgot Password - Send OTP
    @PostMapping("/password/forgot")
    public ResponseEntity<Map<String, String>> triggerForgotPassword(@RequestBody Map<String, String> payload) {
        String email = payload.get("email");
        Optional<User> existing = userRepository.findByEmail(email);
        if (!existing.isPresent()) {
             return ResponseEntity.badRequest().body(Collections.singletonMap("error", "Email not found"));
        }

        String generatedOtp = String.format("%06d", new Random().nextInt(999999));
        
        System.out.println("\n==================================");
        System.out.println("     PASSWORD RESET OTP           ");
        System.out.println("Email: " + email);
        System.out.println("OTP CODE: " + generatedOtp);
        System.out.println("==================================\n");

        User user = existing.get();
        user.setCurrentOtp(generatedOtp);
        userRepository.save(user);

        return ResponseEntity.ok(Collections.singletonMap("status", "Reset OTP sent!"));
    }

    // Forgot Password - Verify OTP and Reset
    @PostMapping("/password/reset")
    public ResponseEntity<User> resetPassword(@RequestBody Map<String, String> payload) {
        String email = payload.get("email");
        String otp = payload.get("otp");
        String newPassword = payload.get("newPassword");
        
        Optional<User> existing = userRepository.findByEmail(email);
        if (existing.isPresent()) {
            User user = existing.get();
            if (otp != null && otp.equals(user.getCurrentOtp())) {
                user.setCurrentOtp(null);
                user.setPassword(newPassword);
                return ResponseEntity.ok(userRepository.save(user));
            }
        }
        return ResponseEntity.status(401).build();
    }
    
    @GetMapping("/{userId}")
    public ResponseEntity<User> getUser(@PathVariable String userId) {
        return userRepository.findById(userId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // --- WISHLIST ENDPOINTS ---
    @PostMapping("/{userId}/wishlist/{productId}")
    public ResponseEntity<User> addToWishlist(@PathVariable String userId, @PathVariable String productId) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (!user.getWishlist().contains(productId)) {
                user.getWishlist().add(productId);
            }
            return ResponseEntity.ok(userRepository.save(user));
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{userId}/wishlist/{productId}")
    public ResponseEntity<User> removeFromWishlist(@PathVariable String userId, @PathVariable String productId) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            user.getWishlist().remove(productId);
            return ResponseEntity.ok(userRepository.save(user));
        }
        return ResponseEntity.notFound().build();
    }
    
    // Detailed wishlist objects
    @GetMapping("/{userId}/wishlist")
    public ResponseEntity<List<Product>> getWishlistDetailed(@PathVariable String userId) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isPresent()) {
            List<Product> products = new ArrayList<>();
            productRepository.findAllById(userOpt.get().getWishlist()).forEach(products::add);
            return ResponseEntity.ok(products);
        }
        return ResponseEntity.notFound().build();
    }

    // --- ALERTS ENDPOINTS ---
    @PostMapping("/{userId}/alerts")
    public ResponseEntity<User> addAlert(@PathVariable String userId, @RequestBody User.PriceAlert alert) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            user.getAlerts().add(alert);
            return ResponseEntity.ok(userRepository.save(user));
        }
        return ResponseEntity.notFound().build();
    }
    
    @DeleteMapping("/{userId}/alerts/{productId}")
    public ResponseEntity<User> removeAlert(@PathVariable String userId, @PathVariable String productId) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            user.getAlerts().removeIf(a -> a.getProductId().equals(productId));
            return ResponseEntity.ok(userRepository.save(user));
        }
        return ResponseEntity.notFound().build();
    }
    
    // Aggregation for Dashboard
    @GetMapping("/{userId}/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats(@PathVariable String userId) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            Map<String, Object> stats = new HashMap<>();
            stats.put("activeAlerts", user.getAlerts().size());
            stats.put("savedWishlist", user.getWishlist().size());
            // mock random recent compares until persistent
            stats.put("recentComparisons", new Random().nextInt(10)); 
            stats.put("userName", user.getName());
            return ResponseEntity.ok(stats);
        }
        return ResponseEntity.notFound().build();
    }
}
