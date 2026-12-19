package com.pharmacy.service;

import com.pharmacy.dto.InvoiceDtos.CreateInvoiceRequest;
import com.pharmacy.entity.*;
import com.pharmacy.exception.InsufficientStockException;
import com.pharmacy.exception.ResourceNotFoundException;
import com.pharmacy.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class InvoiceService {

    private static final BigDecimal TAX_RATE = new BigDecimal("0.05"); // 5% GST

    private final InvoiceRepository invoiceRepository;
    private final MedicineRepository medicineRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final UserRepository userRepository;

    @Transactional
    public Invoice createInvoice(CreateInvoiceRequest req, String cashierUsername) {
        User cashier = userRepository.findByUsername(cashierUsername)
            .orElseThrow(() -> new ResourceNotFoundException("Cashier not found: " + cashierUsername));

        Prescription prescription = null;
        if (req.prescriptionId() != null) {
            prescription = prescriptionRepository.findById(req.prescriptionId())
                .orElseThrow(() -> new ResourceNotFoundException("Prescription not found: " + req.prescriptionId()));
        }

        Invoice invoice = Invoice.builder()
            .invoiceNumber("INV-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
            .prescription(prescription)
            .cashier(cashier)
            .paymentMethod(req.paymentMethod())
            .createdAt(LocalDateTime.now())
            .items(new ArrayList<>())
            .build();

        BigDecimal subtotal = BigDecimal.ZERO;

        for (var itemReq : req.items()) {
            Medicine medicine = medicineRepository.findById(itemReq.medicineId())
                .orElseThrow(() -> new ResourceNotFoundException("Medicine not found: " + itemReq.medicineId()));

            // Deduct stock only for walk-in sales (prescriptions already deduct on dispense)
            if (prescription == null) {
                if (medicine.getStockQuantity() < itemReq.quantity()) {
                    throw new InsufficientStockException("Insufficient stock for " + medicine.getName());
                }
                medicine.setStockQuantity(medicine.getStockQuantity() - itemReq.quantity());
                medicineRepository.save(medicine);
            }

            BigDecimal lineTotal = medicine.getUnitPrice().multiply(BigDecimal.valueOf(itemReq.quantity()));
            subtotal = subtotal.add(lineTotal);

            invoice.getItems().add(InvoiceItem.builder()
                .invoice(invoice)
                .medicine(medicine)
                .quantity(itemReq.quantity())
                .unitPrice(medicine.getUnitPrice())
                .subtotal(lineTotal)
                .build());
        }

        BigDecimal taxAmount = subtotal.multiply(TAX_RATE).setScale(2, RoundingMode.HALF_UP);
        invoice.setSubtotal(subtotal);
        invoice.setTaxAmount(taxAmount);
        invoice.setTotalAmount(subtotal.add(taxAmount));

        return invoiceRepository.save(invoice);
    }

    public List<Invoice> getAll() {
        return invoiceRepository.findAll();
    }

    public Invoice getById(Long id) {
        return invoiceRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Invoice not found: " + id));
    }
}