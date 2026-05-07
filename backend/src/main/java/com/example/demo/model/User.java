package com.example.demo.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "users")
public class User {
    @Id
    private String id;
    
    private String name;
    private String email;
    private String password;
    private String currentOtp;
    
    // Arrays holding Product IDs
    private List<String> wishlist = new ArrayList<>();
    // Alerts hold Product IDs mapped to target prices (simplified)
    private List<PriceAlert> alerts = new ArrayList<>();
    
    // Fallback constructor
    public User(String name, String email) {
        this.name = name;
        this.email = email;
    }
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PriceAlert {
        private String productId;
        private double targetPrice;
        private boolean triggered;
    }
}
