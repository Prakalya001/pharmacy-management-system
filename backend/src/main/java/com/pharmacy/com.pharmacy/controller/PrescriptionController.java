package com.pharmacy.controller;

import com.pharmacy.dto.PrescriptionDtos.CreatePrescriptionRequest;
import com.pharmacy.entity.Prescription;
import com.pharmacy.entity.PrescriptionStatus;
import com.pharmacy.service.PrescriptionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/prescriptions")
@RequiredArgsConstructor
public class PrescriptionController {

    private final PrescriptionService prescriptionService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'PHARMACIST')")
    public List<Prescription> getAll(@RequestParam(required = false) PrescriptionStatus status) {
        return prescriptionService.getAll(status);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'PHARMACIST')")
    public ResponseEntity<Prescription> create(@Valid @RequestBody CreatePrescriptionRequest request) {
        return ResponseEntity.ok(prescriptionService.create(request));
    }

    @PatchMapping("/{id}/dispense")
    @PreAuthorize("hasAnyRole('ADMIN', 'PHARMACIST')")
    public ResponseEntity<Prescription> dispense(@PathVariable Long id) {
        return ResponseEntity.ok(prescriptionService.dispense(id));
    }
}