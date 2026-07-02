package com.study.application.book;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.study.application.admin.AdminNotificationService;
import com.study.application.audit.AuditLogService;
import com.study.application.book.dto.CreateBookReviewRequest;
import com.study.common.exception.BusinessException;
import com.study.common.web.PageResult;
import com.study.infrastructure.persistence.Book;
import com.study.infrastructure.persistence.BookMapper;
import com.study.infrastructure.persistence.BookReviewDO;
import com.study.infrastructure.persistence.BookReviewMapper;
import com.study.presentation.book.AdminBookReviewVO;
import com.study.presentation.book.BookReviewPageVO;
import com.study.presentation.book.BookReviewVO;
import com.study.security.LoginUser;

@Service
public class BookReviewService {

    private static final int MAX_REVIEWS = 50;

    private final BookReviewMapper bookReviewMapper;
    private final BookMapper bookMapper;
    private final AuditLogService auditLogService;
    private final AdminNotificationService adminNotificationService;

    public BookReviewService(
            BookReviewMapper bookReviewMapper,
            BookMapper bookMapper,
            AuditLogService auditLogService,
            AdminNotificationService adminNotificationService) {
        this.bookReviewMapper = bookReviewMapper;
        this.bookMapper = bookMapper;
        this.auditLogService = auditLogService;
        this.adminNotificationService = adminNotificationService;
    }

    public BookReviewPageVO listReviews(Long bookId, Long viewerReaderId) {
        ensureBookExists(bookId);
        List<BookReviewVO> publicList = bookReviewMapper.findPublicByBookId(bookId, MAX_REVIEWS).stream()
                .map(this::toPublicVO)
                .collect(Collectors.toList());

        BookReviewDO own = viewerReaderId != null
                ? bookReviewMapper.findByBookIdAndReaderId(bookId, viewerReaderId)
                : null;

        List<BookReviewVO> list = mergeOwnReview(publicList, own);
        long publicCount = bookReviewMapper.countPublicByBookId(bookId);
        Double publicAvg = bookReviewMapper.averagePublicRatingByBookId(bookId);
        double avg = publicAvg != null ? publicAvg : 0.0;
        long total = publicCount;

        if (own != null && !isPubliclyVisible(own)) {
            total = publicCount + 1;
            avg = publicCount == 0
                    ? own.getRating()
                    : ((avg * publicCount) + own.getRating()) / total;
        }

        return new BookReviewPageVO(list, avg, total);
    }

    public PageResult<AdminBookReviewVO> pageReviewsForAdmin(int page, int size, String keyword, String visibility) {
        int safePage = Math.max(page, 1);
        int safeSize = size > 0 ? Math.min(size, 100) : 10;
        String kw = keyword != null && !keyword.isBlank() ? keyword.trim() : null;
        String vis = normalizeVisibility(visibility);

        long total = bookReviewMapper.countForAdmin(kw, vis);
        int totalPages = total == 0 ? 0 : (int) Math.ceil((double) total / safeSize);
        if (totalPages > 0 && safePage > totalPages) {
            safePage = totalPages;
        }

        int offset = (safePage - 1) * safeSize;
        List<AdminBookReviewVO> list = total == 0
                ? List.of()
                : bookReviewMapper.pageForAdmin(kw, vis, offset, safeSize).stream()
                        .map(this::toAdminVO)
                        .collect(Collectors.toList());
        return new PageResult<>(list, total, safePage, safeSize, totalPages);
    }

    public AdminBookReviewVO getReviewForAdmin(Long id) {
        return toAdminVO(requireReview(id));
    }

    @Transactional
    public BookReviewVO upsertReview(Long bookId, Long readerId, CreateBookReviewRequest request) {
        ensureBookExists(bookId);
        BookReviewDO existing = bookReviewMapper.findByBookIdAndReaderId(bookId, readerId);
        BookReviewDO row = new BookReviewDO();
        row.setBookId(bookId);
        row.setReaderId(readerId);
        row.setRating(request.getRating());
        row.setContent(request.getContent() != null ? request.getContent().trim() : null);

        if (existing == null) {
            bookReviewMapper.insert(row);
        } else {
            bookReviewMapper.updateByBookIdAndReaderId(row);
        }

        BookReviewDO saved = bookReviewMapper.findByBookIdAndReaderId(bookId, readerId);
        adminNotificationService.notifyReviewPending(saved);
        return toPublicVO(saved);
    }

    public BookReviewVO findMyReview(Long bookId, Long readerId) {
        BookReviewDO row = bookReviewMapper.findByBookIdAndReaderId(bookId, readerId);
        return row == null ? null : toPublicVO(row);
    }

    @Transactional
    public void approveReview(Long id, LoginUser operator) {
        BookReviewDO row = requireReview(id);
        if (Boolean.TRUE.equals(row.getPublicVisible())) {
            adminNotificationService.markReadByReviewId(id);
            return;
        }
        bookReviewMapper.approveById(id);
        adminNotificationService.markReadByReviewId(id);
        String bookTitle = row.getBookTitle() != null ? row.getBookTitle() : "图书#" + row.getBookId();
        auditLogService.log(
                operator,
                "APPROVE_REVIEW",
                "REVIEW",
                id,
                "展示评论给读者：" + bookTitle + " / " + row.getReaderName());
    }

    @Transactional
    public void setReviewHidden(Long id, boolean hidden, LoginUser operator) {
        BookReviewDO row = requireReview(id);
        if (Boolean.TRUE.equals(row.getHidden()) == hidden) {
            return;
        }
        bookReviewMapper.updateHidden(id, hidden);
        adminNotificationService.markReadByReviewId(id);
        String bookTitle = row.getBookTitle() != null ? row.getBookTitle() : "图书#" + row.getBookId();
        auditLogService.log(
                operator,
                hidden ? "HIDE_REVIEW" : "UNHIDE_REVIEW",
                "REVIEW",
                id,
                (hidden ? "隐藏" : "恢复显示") + "评论：" + bookTitle + " / " + row.getReaderName());
    }

    @Transactional
    public void deleteReview(Long id, LoginUser operator) {
        BookReviewDO row = requireReview(id);
        bookReviewMapper.deleteById(id);
        adminNotificationService.deleteByReviewId(id);
        String bookTitle = row.getBookTitle() != null ? row.getBookTitle() : "图书#" + row.getBookId();
        auditLogService.log(
                operator,
                "DELETE_REVIEW",
                "REVIEW",
                id,
                "删除评论：" + bookTitle + " / " + row.getReaderName());
    }

    private List<BookReviewVO> mergeOwnReview(List<BookReviewVO> publicList, BookReviewDO own) {
        if (own == null) {
            return publicList;
        }
        Map<Long, BookReviewVO> merged = new LinkedHashMap<>();
        for (BookReviewVO item : publicList) {
            merged.put(item.getId(), item);
        }
        if (!merged.containsKey(own.getId())) {
            List<BookReviewVO> result = new ArrayList<>();
            result.add(toPublicVO(own));
            result.addAll(publicList);
            return result;
        }
        return publicList;
    }

    private boolean isPubliclyVisible(BookReviewDO row) {
        return Boolean.TRUE.equals(row.getPublicVisible()) && !Boolean.TRUE.equals(row.getHidden());
    }

    private BookReviewDO requireReview(Long id) {
        BookReviewDO row = bookReviewMapper.findById(id);
        if (row == null) {
            throw new BusinessException(404, HttpStatus.NOT_FOUND, "评论不存在");
        }
        return row;
    }

    private String normalizeVisibility(String visibility) {
        if (visibility == null || visibility.isBlank()) {
            return null;
        }
        return switch (visibility.trim().toLowerCase()) {
            case "pending", "visible", "hidden" -> visibility.trim().toLowerCase();
            default -> null;
        };
    }

    private void ensureBookExists(Long bookId) {
        Book book = bookMapper.getBookById(bookId);
        if (book == null) {
            throw new BusinessException(404, HttpStatus.NOT_FOUND, "图书不存在");
        }
    }

    private BookReviewVO toPublicVO(BookReviewDO row) {
        BookReviewVO vo = new BookReviewVO();
        vo.setId(row.getId());
        vo.setBookId(row.getBookId());
        vo.setReaderId(row.getReaderId());
        vo.setReaderName(row.getReaderName());
        vo.setRating(row.getRating());
        vo.setContent(row.getContent());
        vo.setCreatedAt(row.getCreatedAt());
        return vo;
    }

    private AdminBookReviewVO toAdminVO(BookReviewDO row) {
        AdminBookReviewVO vo = new AdminBookReviewVO();
        vo.setId(row.getId());
        vo.setBookId(row.getBookId());
        vo.setBookTitle(row.getBookTitle());
        vo.setReaderId(row.getReaderId());
        vo.setReaderName(row.getReaderName());
        vo.setRating(row.getRating());
        vo.setContent(row.getContent());
        vo.setCreatedAt(row.getCreatedAt());
        vo.setHidden(Boolean.TRUE.equals(row.getHidden()));
        vo.setPublicVisible(Boolean.TRUE.equals(row.getPublicVisible()));
        vo.setStatus(resolveStatus(row));
        return vo;
    }

    private String resolveStatus(BookReviewDO row) {
        if (Boolean.TRUE.equals(row.getHidden())) {
            return "hidden";
        }
        if (Boolean.TRUE.equals(row.getPublicVisible())) {
            return "visible";
        }
        return "pending";
    }
}
