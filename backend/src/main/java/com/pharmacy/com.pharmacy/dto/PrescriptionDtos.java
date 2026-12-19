package com.pharmacy.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public class PrescriptionDtos {
    public record PrescriptionItemRequest(
        @NotNull Long medicineId,
        @NotNull @Min(1) Integer quantity
    ) {}

    public record CreatePrescriptionRequest(
        @NotBlank String patientName,
        @NotBlank String doctorName,
        @NotEmpty List<PrescriptionItemRequest> items
    ) {}
}