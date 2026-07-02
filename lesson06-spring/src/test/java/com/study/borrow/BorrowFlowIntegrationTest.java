package com.study.borrow;

import static org.junit.jupiter.api.Assertions.assertFalse;

import java.util.Set;

import org.junit.jupiter.api.Test;

import com.study.application.borrow.BorrowCreateDTO;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;

class BorrowFlowIntegrationTest {

    private final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

    @Test
    void borrowCreateDto_missingFields_failsValidation() {
        BorrowCreateDTO dto = new BorrowCreateDTO();
        Set<ConstraintViolation<BorrowCreateDTO>> violations = validator.validate(dto);
        assertFalse(violations.isEmpty());
    }

    @Test
    void borrowCreateDto_validPayload_passesValidation() {
        BorrowCreateDTO dto = new BorrowCreateDTO();
        dto.setBookId(1L);
        dto.setBorrowDays(7);
        Set<ConstraintViolation<BorrowCreateDTO>> violations = validator.validate(dto);
        assertFalse(violations.stream().findAny().isPresent());
    }
}
