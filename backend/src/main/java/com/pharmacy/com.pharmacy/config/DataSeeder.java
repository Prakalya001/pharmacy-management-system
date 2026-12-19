package com.pharmacy.config;

import com.pharmacy.entity.*;
import com.pharmacy.repository.MedicineRepository;
import com.pharmacy.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final MedicineRepository medicineRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() == 0) {
            userRepository.save(User.builder()
                .username("admin").email("admin@pharmacare.com")
                .password(passwordEncoder.encode("admin123")).role(Role.ADMIN).build());
            userRepository.save(User.builder()
                .username("pharmacist").email("pharm@pharmacare.com")
                .password(passwordEncoder.encode("pharm123")).role(Role.PHARMACIST).build());
            userRepository.save(User.builder()
                .username("cashier").email("cashier@pharmacare.com")
                .password(passwordEncoder.encode("cashier123")).role(Role.CASHIER).build());
        }

        if (medicineRepository.count() == 0) {
            medicineRepository.save(Medicine.builder()
                .name("Paracetamol 500mg").manufacturer("Cipla").batchNumber("BATCH-101")
                .expiryDate(LocalDate.now().plusMonths(12)).stockQuantity(100)
                .unitPrice(new BigDecimal("25.00")).reorderLevel(10).build());
            medicineRepository.save(Medicine.builder()
                .name("Amoxicillin 250mg").manufacturer("Sun Pharma").batchNumber("BATCH-102")
                .expiryDate(LocalDate.now().plusDays(20)).stockQuantity(5)
                .unitPrice(new BigDecimal("80.00")).reorderLevel(10).build());
        }
    }
}