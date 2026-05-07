package com.example.demo.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "products")
public class Product {
    @Id
    private String id;
    
    private String sourceUrl;
    private String name;
    private String brand;
    private String price;
    private String imageUrl;
    
    private Map<String, String> specs;
    
    private LocalDateTime importedAt = LocalDateTime.now();
    
    // Fallback constructor for standard use-cases without lombok getters/setters during manual binding
    public Product(String sourceUrl, String name, String price, String imageUrl) {
        this.sourceUrl = sourceUrl;
        this.name = name;
        this.price = price;
        this.imageUrl = imageUrl;
        this.importedAt = LocalDateTime.now();
    }
}
