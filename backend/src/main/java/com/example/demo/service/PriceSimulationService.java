package com.example.demo.service;

import com.example.demo.model.Product;
import com.example.demo.repository.ProductRepository;
import com.example.demo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Random;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.Map;
import java.util.HashMap;

@Service
public class PriceSimulationService {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    private final Random random = new Random();
    private final Pattern pricePattern = Pattern.compile("\\$([0-9,.]+)");

    // Run every 20 seconds
    @Scheduled(fixedRate = 20000)
    public void simulatePriceDrop() {
        List<Product> products = productRepository.findAll();
        if (products.isEmpty()) {
            return;
        }

        // Pick a random product
        Product product = products.get(random.nextInt(products.size()));
        String oldPriceStr = product.getPrice();
        
        if (oldPriceStr == null || !oldPriceStr.contains("$")) {
             return;
        }

        Matcher matcher = pricePattern.matcher(oldPriceStr);
        if (matcher.find()) {
            double currentPrice = Double.parseDouble(matcher.group(1).replace(",", ""));
            
            // Drop price by 1 to 15 percent
            double dropPercentage = 0.01 + (15 - 1) * random.nextDouble() / 100.0;
            double amountDropped = currentPrice * dropPercentage;
            double newPrice = currentPrice - amountDropped;
            
            String newPriceStr = String.format("$%.2f", newPrice);
            
            // Save new price
            product.setPrice(newPriceStr);
            productRepository.save(product);
            
            // Trigger Personal User Alerts
            List<com.example.demo.model.User> users = userRepository.findAll();
            for (com.example.demo.model.User user : users) {
                boolean userUpdated = false;
                for (com.example.demo.model.User.PriceAlert alert : user.getAlerts()) {
                    if (alert.getProductId().equals(product.getId()) && !alert.isTriggered()) {
                        if (newPrice <= alert.getTargetPrice()) {
                            alert.setTriggered(true);
                            userUpdated = true;
                        }
                    }
                }
                if (userUpdated) {
                    userRepository.save(user);
                }
            }

            // Broadcast the alert globally
            Map<String, String> alertMsg = new HashMap<>();
            alertMsg.put("productId", product.getId());
            alertMsg.put("productName", product.getName());
            alertMsg.put("oldPrice", oldPriceStr);
            alertMsg.put("newPrice", newPriceStr);
            alertMsg.put("dropAmount", String.format("$%.2f", amountDropped));
            alertMsg.put("message", "FLASH SALE: " + product.getName() + " just dropped from " + oldPriceStr + " to " + newPriceStr + "!");

            messagingTemplate.convertAndSend("/topic/alerts", alertMsg);
        }
    }
}
