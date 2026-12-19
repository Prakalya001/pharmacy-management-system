package com.pharmacy.controller;

import com.pharmacy.entity.Medicine;
import com.pharmacy.exception.ResourceNotFoundException;
import com.pharmacy.repository.MedicineRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/medicines")
@RequiredArgsConstructor
public class MedicineController {

    private final MedicineRepository medicineRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'PHARMACIST', 'CASHIER')")
    public List<Medicine> getAll(@RequestParam(required = false) String search) {
        if (search != null && !search.isBlank()) {
            return medicineRepository.findByNameContainingIgnoreCase(search);
        }
        return medicineRepository.findAll();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'PHARMACIST', 'CASHIER')")
    public Medicine getById(@PathVariable Long id) {
        return medicineRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Medicine not found with id: " + id));
    }

    @GetMapping("/expiring-soon")
    @PreAuthorize("hasAnyRole('ADMIN', 'PHARMACIST')")
    public List<Medicine> getExpiringSoon(@RequestParam(defaultValue = "30") int days) {
        return medicineRepository.findByExpiryDateBefore(LocalDate.now().plusDays(days));
    }

    @GetMapping("/low-stock")
    @PreAuthorize("hasAnyRole('ADMIN', 'PHARMACIST')")
    public List<Medicine> getLowStock(@RequestParam(defaultValue = "10") int threshold) {
        return medicineRepository.findByStockQuantityLessThanEqual(threshold);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'PHARMACIST')")
    public ResponseEntity<Medicine> create(@Valid @RequestBody Medicine medicine) {
        return ResponseEntity.ok(medicineRepository.save(medicine));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'PHARMACIST')")
    public Medicine update(@PathVariable Long id, @Valid @RequestBody Medicine updated) {
        Medicine existing = medicineRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Medicine not found with id: " + id));
        existing.setName(updated.getName());
        existing.setManufacturer(updated.getManufacturer());
        existing.setBatchNumber(updated.getBatchNumber());
        existing.setExpiryDate(updated.getExpiryDate());
        existing.setStockQuantity(updated.getStockQuantity());
        existing.setUnitPrice(updated.getUnitPrice());
        existing.setReorderLevel(updated.getReorderLevel());
        return medicineRepository.save(existing);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!medicineRepository.existsById(id)) {
            throw new ResourceNotFoundException("Medicine not found with id: " + id);
        }
        medicineRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}