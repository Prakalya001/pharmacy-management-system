package com.pharmacy.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public class InvoiceDtos {
    public record InvoiceItemRequest(
        @NotNull Long medicineId,
        @NotNull @Min(1) Integer quantity
    ) {}

    public record CreateInvoiceRequest(
        Long prescriptionId, // optional (null for walk-in OTC sales)
        @NotBlank String paymentMethod, // CASH, CARD, UPI
        @NotEmpty List<InvoiceItemRequest> items
    ) {}
}