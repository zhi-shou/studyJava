package com.study.application.borrow;

import org.springframework.stereotype.Component;

import com.study.domain.borrow.Borrow;
import com.study.infrastructure.persistence.BorrowDO;
import com.study.infrastructure.persistence.BorrowRecordViewDO;

@Component
public class BorrowAssembler {
    public Borrow toEntity(BorrowCreateDTO dto, Long readerId) {
        Borrow borrow = new Borrow();
        borrow.setBookId(dto.getBookId());
        borrow.setReaderId(readerId);
        borrow.setBorrowDays(dto.getBorrowDays());
        return borrow;
    }

    public Borrow toEntity(BorrowDO borrowDO) {
        Borrow borrow = new Borrow();
        borrow.setId(borrowDO.getId());
        borrow.setBookId(borrowDO.getBookId());
        borrow.setReaderId(borrowDO.getReaderId());
        borrow.setBorrowDays(borrowDO.getBorrowDays());
        borrow.setBorrowDate(borrowDO.getBorrowDate());
        borrow.setReturnDate(borrowDO.getReturnDate());
        return borrow;
    }

    public BorrowDO toDO(Borrow borrow) {
        BorrowDO borrowDO = new BorrowDO();
        borrowDO.setId(borrow.getId());
        borrowDO.setBookId(borrow.getBookId());
        borrowDO.setReaderId(borrow.getReaderId());
        borrowDO.setBorrowDays(borrow.getBorrowDays());
        borrowDO.setBorrowDate(borrow.getBorrowDate());
        borrowDO.setReturnDate(borrow.getReturnDate());
        return borrowDO;
    }

    public BorrowRecordDTO toDTO(BorrowRecordViewDO record) {
        BorrowRecordDTO dto = new BorrowRecordDTO();
        dto.setId(record.getId());
        dto.setBookId(record.getBookId());
        dto.setTitle(record.getTitle());
        dto.setName(record.getName());
        dto.setBorrowDate(record.getBorrowDate());
        dto.setReturnDate(record.getReturnDate());
        dto.setBorrowDays(record.getBorrowDays());
        dto.setHasCover(record.getHasCover());
        return dto;
    }
}
