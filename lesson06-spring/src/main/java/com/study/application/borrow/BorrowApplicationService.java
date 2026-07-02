package com.study.application.borrow;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.study.infrastructure.persistence.BorrowMapper;
import com.study.application.book.BookService;
import com.study.BorrowRecentService;
import com.study.BookStatesService;
import com.study.BorrowMqProducer;
import com.study.BorrowKafkaProducer;
import com.study.infrastructure.persistence.BorrowDO;
import com.study.infrastructure.persistence.BorrowRecordViewDO;
import com.study.BorrowRequest;
import com.study.infrastructure.persistence.Book;
import com.study.NotificationService;
import com.study.domain.borrow.Borrow;
import com.study.common.web.ApiResponse;
import com.study.common.web.PageResult;
import com.study.security.LoginUser;
import com.study.common.exception.BusinessException;
import com.study.application.audit.AuditLogService;
import com.study.infrastructure.persistence.CategoryBorrowStatDO;
import com.study.presentation.auth.ReaderBorrowStatsVO;
import org.springframework.http.HttpStatus;

@Service
@Transactional
public class BorrowApplicationService {
    private final BorrowMapper borrowMapper;
    private final BookService bookService;
    private final BorrowRecentService borrowRecentService;
    private final BookStatesService bookStatesService;
    private final BorrowMqProducer borrowMqProducer;
    private final BorrowKafkaProducer borrowKafkaProducer;
    private final NotificationService notificationService;
    private final BorrowAssembler borrowAssembler;
    private final AuditLogService auditLogService;

    public BorrowApplicationService(BorrowMapper borrowMapper, BookService bookService, BorrowRecentService borrowRecentService, BookStatesService bookStatesService, BorrowMqProducer borrowMqProducer, BorrowKafkaProducer borrowKafkaProducer, NotificationService notificationService, BorrowAssembler borrowAssembler, AuditLogService auditLogService) {
        this.borrowMapper = borrowMapper;
        this.bookService = bookService;
        this.borrowRecentService = borrowRecentService;
        this.bookStatesService = bookStatesService;
        this.borrowMqProducer = borrowMqProducer;
        this.borrowKafkaProducer = borrowKafkaProducer;
        this.notificationService = notificationService;
        this.borrowAssembler = borrowAssembler;
        this.auditLogService = auditLogService;
    }

    public ApiResponse<String> borrowBook(BorrowCreateDTO dto, Long readerId) {
        Book book = bookService.getBookById(dto.getBookId());

        int activeCount = borrowMapper.countActiveBorrow(readerId, dto.getBookId());
        if (activeCount > 0) {
            throw new BusinessException(400, HttpStatus.BAD_REQUEST,
                    "您已借阅该书，请先归还后再借");
        }

        int decreased = bookService.decreaseStock(dto.getBookId());
        if (decreased == 0) {
            throw new BusinessException(400, HttpStatus.BAD_REQUEST, "库存不足，无法借阅");
        }

        Borrow borrow = borrowAssembler.toEntity(dto, readerId);
        BorrowDO borrowDO = borrowAssembler.toDO(borrow);
        borrowMapper.insert(borrowDO);
        borrow = borrowAssembler.toEntity(borrowDO);

        BorrowRequest recentRequest = new BorrowRequest();
        recentRequest.setId(borrow.getId());
        recentRequest.setBookId(borrow.getBookId());
        recentRequest.setReaderId(borrow.getReaderId());
        borrowRecentService.pushRecent(recentRequest);

        String bookTitle = book.getTitle();
        bookStatesService.recordBorrow(borrow.getBookId(), borrow.getReaderId(), bookTitle);
        borrowMqProducer.sendBorrowNotity(borrow.getBookId(), borrow.getReaderId());
        notificationService.notifyBorrow(borrow.getBookId(), borrow.getReaderId());
        borrowKafkaProducer.sendBorrowedEvent(borrow.getId(), borrow.getBookId(), borrow.getReaderId());

        return ApiResponse.success("借书成功：《" + bookTitle + "》，借阅 " + dto.getBorrowDays() + " 天");
    }

    public ApiResponse<String> returnBook(BorrowReturnDTO dto, LoginUser loginUser) {
        if (!"ADMIN".equals(loginUser.getRole())) {
            throw new BusinessException(403, HttpStatus.FORBIDDEN, "还书操作仅限管理员");
        }

        BorrowDO metaDO = borrowMapper.findById(dto.getBorrowId());
        if (metaDO == null) {
            throw new BusinessException(404, HttpStatus.NOT_FOUND, "借阅记录不存在");
        }

        Borrow meta = borrowAssembler.toEntity(metaDO);
        int rows = borrowMapper.returnBookById(dto.getBorrowId());
        if (rows == 0) {
            throw new BusinessException(400, HttpStatus.BAD_REQUEST, "归还失败：已经归还过了");
        }

        bookService.increaseStock(meta.getBookId());
        borrowKafkaProducer.sendReturnedEvent(dto.getBorrowId(), meta.getBookId(), meta.getReaderId());
        auditLogService.log(loginUser, "RETURN_BOOK", "BORROW", dto.getBorrowId(),
                "还书 bookId=" + meta.getBookId());
        return ApiResponse.success("还书成功，借阅记录 id=" + dto.getBorrowId());
    }

    public List<BorrowRecordDTO> listAllBorrows() {
        return borrowMapper.findAllWithDetails().stream()
                .map(borrowAssembler::toDTO)
                .collect(Collectors.toList());
    }

    public PageResult<BorrowRecordDTO> pageAllBorrows(int page, int size, String status, String keyword, String sort) {
        int safePage = Math.max(page, 1);
        int safeSize = size > 0 ? Math.min(size, 100) : 10;
        String normalizedStatus = normalizeBorrowStatus(status);
        String normalizedSort = normalizeBorrowSort(sort);
        String kw = keyword != null && !keyword.isBlank() ? keyword.trim() : null;

        long total = borrowMapper.countAllWithDetails(normalizedStatus, kw);
        int totalPages = total == 0 ? 0 : (int) Math.ceil((double) total / safeSize);
        if (totalPages > 0 && safePage > totalPages) {
            safePage = totalPages;
        }

        int offset = (safePage - 1) * safeSize;
        List<BorrowRecordViewDO> rows = total == 0
                ? List.of()
                : borrowMapper.pageAllWithDetails(normalizedStatus, kw, normalizedSort, offset, safeSize);
        List<BorrowRecordDTO> list = rows.stream()
                .map(borrowAssembler::toDTO)
                .collect(Collectors.toList());
        return new PageResult<>(list, total, safePage, safeSize, totalPages);
    }

    public String returnBooksBatch(List<Long> borrowIds, LoginUser loginUser) {
        if (!"ADMIN".equals(loginUser.getRole())) {
            throw new BusinessException(403, HttpStatus.FORBIDDEN, "还书操作仅限管理员");
        }
        if (borrowIds == null || borrowIds.isEmpty()) {
            throw new BusinessException(400, HttpStatus.BAD_REQUEST, "请选择要归还的借阅记录");
        }

        int success = 0;
        for (Long borrowId : borrowIds) {
            if (borrowId == null) {
                continue;
            }
            BorrowReturnDTO dto = new BorrowReturnDTO();
            dto.setBorrowId(borrowId);
            try {
                returnBook(dto, loginUser);
                success++;
            } catch (BusinessException ex) {
                if (ex.getCode() == 404 || ex.getCode() == 400) {
                    continue;
                }
                throw ex;
            }
        }
        if (success == 0) {
            throw new BusinessException(400, HttpStatus.BAD_REQUEST, "没有成功归还的记录");
        }
        return "批量还书成功，共归还 " + success + " 笔";
    }

    public long countActiveBorrows() {
        return borrowMapper.countActiveBorrows();
    }

    private String normalizeBorrowStatus(String status) {
        if (status == null || status.isBlank() || "all".equalsIgnoreCase(status)) {
            return null;
        }
        if ("active".equalsIgnoreCase(status)) {
            return "active";
        }
        if ("returned".equalsIgnoreCase(status)) {
            return "returned";
        }
        if ("due_soon".equalsIgnoreCase(status)) {
            return "due_soon";
        }
        if ("overdue".equalsIgnoreCase(status)) {
            return "overdue";
        }
        throw new BusinessException(400, HttpStatus.BAD_REQUEST,
                "status 仅支持 all、active、returned、due_soon、overdue");
    }

    private String normalizeBorrowSort(String sort) {
        if ("dueAsc".equalsIgnoreCase(sort)) {
            return "dueAsc";
        }
        return "latest";
    }

    public List<BorrowRecordDTO> listMyBorrows(Long readerId) {
        return borrowMapper.findByReaderIdWithDetails(readerId).stream()
                .map(borrowAssembler::toDTO)
                .collect(Collectors.toList());
    }

    public PageResult<BorrowRecordDTO> pageMyBorrows(
            Long readerId, int page, int size, String status, String keyword) {
        int safePage = Math.max(page, 1);
        int safeSize = size > 0 ? Math.min(size, 100) : 10;
        String normalizedStatus = normalizeMyBorrowStatus(status);
        String kw = keyword != null && !keyword.isBlank() ? keyword.trim() : null;

        long total = borrowMapper.countByReaderId(readerId, normalizedStatus, kw);
        int totalPages = total == 0 ? 0 : (int) Math.ceil((double) total / safeSize);
        if (totalPages > 0 && safePage > totalPages) {
            safePage = totalPages;
        }

        int offset = (safePage - 1) * safeSize;
        List<BorrowRecordViewDO> rows = total == 0
                ? List.of()
                : borrowMapper.pageByReaderIdWithDetails(readerId, normalizedStatus, kw, offset, safeSize);
        List<BorrowRecordDTO> list = rows.stream()
                .map(borrowAssembler::toDTO)
                .collect(Collectors.toList());
        return new PageResult<>(list, total, safePage, safeSize, totalPages);
    }

    public ReaderBorrowStatsVO getReaderStats(Long readerId) {
        ReaderBorrowStatsVO stats = new ReaderBorrowStatsVO();
        stats.setTotalBorrows(borrowMapper.countAllByReaderId(readerId));
        stats.setActiveBorrows(borrowMapper.countActiveByReaderId(readerId));
        CategoryBorrowStatDO top = borrowMapper.findTopCategoryByReaderId(readerId);
        if (top != null && top.getCategoryName() != null) {
            stats.setFavoriteCategoryName(top.getCategoryName());
            stats.setFavoriteCategoryBorrowCount(top.getBorrowCount() != null ? top.getBorrowCount() : 0);
        }
        return stats;
    }

    private String normalizeMyBorrowStatus(String status) {
        if (status == null || status.isBlank() || "all".equalsIgnoreCase(status)) {
            return null;
        }
        if ("active".equalsIgnoreCase(status)) {
            return "active";
        }
        if ("returned".equalsIgnoreCase(status)) {
            return "returned";
        }
        throw new BusinessException(400, HttpStatus.BAD_REQUEST,
                "status 仅支持 all、active、returned");
    }
}
