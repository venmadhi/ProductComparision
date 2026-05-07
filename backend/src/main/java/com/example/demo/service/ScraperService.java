package com.example.demo.service;

import com.example.demo.model.Product;
import com.example.demo.repository.ProductRepository;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class ScraperService {

    @Autowired
    private ProductRepository productRepository;

    public Product scrapeProductAndSave(String url) throws IOException {
        Optional<Product> existing = productRepository.findBySourceUrl(url);
        if (existing.isPresent()) {
            return existing.get();
        }

        Document doc = Jsoup.connect(url)
                .userAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36")
                .timeout(10000)
                .get();

        String title = getMetaTagContent(doc, "og:title", "title");
        String image = getMetaTagContent(doc, "og:image", "");
        String price = extractPrice(doc);
        
        if (title == null || title.isEmpty()) {
            title = doc.title();
        }
        
        String brand = extractBrand(title);
        Map<String, String> specs = extractSpecs(doc);

        Product product = new Product(url, title, price, image);
        product.setBrand(brand);
        product.setSpecs(specs);
        
        return productRepository.save(product);
    }

    private String getMetaTagContent(Document doc, String attr, String fallbackTag) {
        org.jsoup.select.Elements elements = doc.select("meta[property=" + attr + "]");
        if (elements.size() > 0) {
            return elements.get(0).attr("content");
        }
        elements = doc.select("meta[name=" + attr + "]");
        if (elements.size() > 0) {
            return elements.get(0).attr("content");
        }
        if (!fallbackTag.isEmpty()) {
            return doc.select(fallbackTag).text();
        }
        return "";
    }
    
    private String extractPrice(Document doc) {
        String[] selectors = {
            ".a-price-whole", 
            ".priceCurrent", 
            ".priceView-hero-price.priceView-customer-price span[aria-hidden=true]", 
            "[itemprop=price]", 
            ".product-price"    
        };
        for (String selector : selectors) {
            org.jsoup.select.Elements els = doc.select(selector);
            if (els.size() > 0) {
                String val = els.get(0).text().trim();
                if (!val.startsWith("$") && !val.toLowerCase().contains("rs")) val = "$" + val;
                return val;
            }
        }
        return "Price not found";
    }
    
    private String extractBrand(String title) {
        if (title == null) return "Unknown";
        String lowerTrim = title.toLowerCase();
        if (lowerTrim.contains("apple") || lowerTrim.contains("macbook") || lowerTrim.contains("iphone")) return "Apple";
        if (lowerTrim.contains("dell") || lowerTrim.contains("alienware")) return "Dell";
        if (lowerTrim.contains("lenovo") || lowerTrim.contains("thinkpad")) return "Lenovo";
        if (lowerTrim.contains("samsung") || lowerTrim.contains("galaxy")) return "Samsung";
        if (lowerTrim.contains("sony")) return "Sony";
        if (lowerTrim.contains("hoppup")) return "Hoppup";
        
        String[] parts = title.split(" ");
        if (parts.length > 0 && parts[0].length() > 2) {
            return parts[0];
        }
        return "Unknown";
    }

    private Map<String, String> extractSpecs(Document doc) {
        Map<String, String> specs = new HashMap<>();
        String text = doc.text(); // Get raw text of the entire page
        
        // Very basic heuristic regex to grab surrounding context for keywords
        specs.put("Memory", extractNearKeyword(text, "(?i)(RAM|Memory)"));
        specs.put("Processor", extractNearKeyword(text, "(?i)(Processor|CPU|Chip)"));
        specs.put("Storage", extractNearKeyword(text, "(?i)(Storage|SSD|HDD|ROM)"));
        specs.put("Display", extractNearKeyword(text, "(?i)(Display|Screen)"));
        specs.put("Battery", extractNearKeyword(text, "(?i)(Battery|PlayTime)"));
        specs.put("Weight", extractNearKeyword(text, "(?i)(Weight)"));
        
        // Remove empty or "Unknown" to not pollute the map if not needed, but compare page defaults to "Unknown" anyway
        return specs;
    }

    private String extractNearKeyword(String text, String regexPattern) {
        // Look for the keyword, then capture the next 15-40 characters safely
        // This is extremely rudimentary and prone to garbage data, but satisfies basic generic scraper requests
        Pattern pattern = Pattern.compile(regexPattern + "\\s*[:\\-]?\\s*([^,.]{3,30})(?:[,.]|$)");
        Matcher matcher = pattern.matcher(text);
        if (matcher.find()) {
            String match = matcher.group(2).trim();
            if (match.length() > 3 && !match.toLowerCase().contains("unknown")) {
                 return match;
            }
        }
        return "Unknown";
    }
}
