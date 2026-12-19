package com.pharmacy.service;

import com.pharmacy.dto.PrescriptionDtos.CreatePrescriptionRequest;
import com.pharmacy.entity.*;
import com.pharmacy.exception.InsufficientStockException;
import com.pharmacy.exception.ResourceNotFoundException;
import com.pharmacy.repository.MedicineRepository;
import com.pharmacy.repository.PrescriptionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PrescriptionService {

    private final PrescriptionRepository prescriptionRepository;
    private final MedicineRepository medicineRepository;

    @Transactional
    public Prescription create(CreatePrescriptionRequest req) {
        Prescription prescription = Prescription.builder()
            .patientName(req.patientName())
            .doctorName(req.doctorName())
            .issueDate(LocalDate.now())
            .status(PrescriptionStatus.PENDING)
            .items(new ArrayList<>())
            .build();

        req.items().forEach(itemReq -> {
            Medicine medicine = medicineRepository.findById(itemReq.medicineId())
                .orElseThrow(() -> new ResourceNotFoundException("Medicine not found: " + itemReq.medicineId()));

            PrescriptionItem item = PrescriptionItem.builder()
                .prescription(prescription)
                .medicine(medicine)
                .quantity(itemReq.quantity())
                .build();
            prescription.getItems().add(item);
        });

        return prescriptionRepository.save(prescription);
    }

    @Transactional
    public Prescription dispense(Long id) {
        Prescription prescription = prescriptionRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Prescription not found: " + id));

        if (prescription.getStatus() != PrescriptionStatus.PENDING) {
            throw new IllegalStateException("Prescription is already " + prescription.getStatus());
        }

        for (PrescriptionItem item : prescription.getItems()) {
            Medicine medicine = item.getMedicine();
            if (medicine.getStockQuantity() < item.getQuantity()) {
                throw new InsufficientStockException(
                    "Insufficient stock for " + medicine.getName() +
                    " (available: " + medicine.getStockQuantity() +
                    ", required: " + item.getQuantity() + ")"
                );
            }
            medicine.setStockQuantity(medicine.getStockQuantity() - item.getQuantity());
            medicineRepository.save(medicine);
        }

        prescription.setStatus(PrescriptionStatus.DISPENSED);
        return prescriptionRepository.save(prescription);
    }

    public List<Prescription> getAll(PrescriptionStatus status) {
        if (status != null) {
            return prescriptionRepository.findByStatus(status);
        }
        return prescriptionRepository.findAll();
    }
}