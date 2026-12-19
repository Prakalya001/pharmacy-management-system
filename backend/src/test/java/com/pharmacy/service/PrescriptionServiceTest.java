package com.pharmacy.service;

import com.pharmacy.entity.*;
import com.pharmacy.exception.InsufficientStockException;
import com.pharmacy.repository.MedicineRepository;
import com.pharmacy.repository.PrescriptionRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PrescriptionServiceTest {

    @Mock
    private PrescriptionRepository prescriptionRepository;

    @Mock
    private MedicineRepository medicineRepository;

    @InjectMocks
    private PrescriptionService prescriptionService;

    @Test
    void dispense_shouldDeductStockAndMarkDispensed() {
        Medicine med = Medicine.builder()
            .id(1L).name("Paracetamol").stockQuantity(20)
            .unitPrice(new BigDecimal("25.00")).expiryDate(LocalDate.now().plusMonths(6))
            .batchNumber("B1").reorderLevel(5).build();

        PrescriptionItem item = PrescriptionItem.builder().medicine(med).quantity(5).build();
        Prescription rx = Prescription.builder()
            .id(1L).patientName("Test Patient").doctorName("Dr. Rao")
            .status(PrescriptionStatus.PENDING).items(List.of(item)).build();

        when(prescriptionRepository.findById(1L)).thenReturn(Optional.of(rx));
        when(prescriptionRepository.save(rx)).thenReturn(rx);

        Prescription result = prescriptionService.dispense(1L);

        assertEquals(PrescriptionStatus.DISPENSED, result.getStatus());
        assertEquals(15, med.getStockQuantity());
        verify(medicineRepository).save(med);
    }

    @Test
    void dispense_shouldThrowWhenStockIsInsufficient() {
        Medicine med = Medicine.builder()
            .id(1L).name("Paracetamol").stockQuantity(2)
            .unitPrice(new BigDecimal("25.00")).expiryDate(LocalDate.now().plusMonths(6))
            .batchNumber("B1").reorderLevel(5).build();

        PrescriptionItem item = PrescriptionItem.builder().medicine(med).quantity(5).build();
        Prescription rx = Prescription.builder()
            .id(1L).patientName("Test Patient").doctorName("Dr. Rao")
            .status(PrescriptionStatus.PENDING).items(List.of(item)).build();

        when(prescriptionRepository.findById(1L)).thenReturn(Optional.of(rx));

        assertThrows(InsufficientStockException.class, () -> prescriptionService.dispense(1L));
        verify(medicineRepository, never()).save(any());
    }
}