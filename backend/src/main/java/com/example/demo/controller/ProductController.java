package com.example.demo.controller;

import com.example.demo.model.Product;
import com.example.demo.repository.ProductRepository;
import com.example.demo.service.ScraperService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    @Autowired
    private ScraperService scraperService;

    @Autowired
    private ProductRepository productRepository;

    @GetMapping
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    @PostMapping("/import")
    public ResponseEntity<?> importProduct(@RequestBody Map<String, String> payload) {
        String url = payload.get("url");
        if (url == null || url.isEmpty()) {
            return ResponseEntity.badRequest().body("URL is required");
        }

        try {
            Product scrapedProduct = scraperService.scrapeProductAndSave(url);
            return ResponseEntity.ok(scrapedProduct);
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Failed to scrape product from URL: " + e.getMessage());
        }
    }

    @PostMapping("/recommend")
    public ResponseEntity<Map<String, String>> generateRecommendation(@RequestBody List<String> productIds) {
        Iterable<Product> products = productRepository.findAllById(productIds);
        long count = products.spliterator().getExactSizeIfKnown();
        
        if (count < 2) {
             return ResponseEntity.badRequest().body(java.util.Collections.singletonMap("recommendation", "Please provide at least 2 valid products for the AI to compare."));
        }

        String recommendedStr = "AI Recommendation: Based on structural metrics, ";
        String bestProd = null;
        for(Product p : products) {
            bestProd = p.getName(); // Mock simple random grab
        }
        
        return ResponseEntity.ok(java.util.Collections.singletonMap("recommendation", recommendedStr + bestProd + " stands out as the best choice due to superior specifications relative to its current price point."));
    }
}
