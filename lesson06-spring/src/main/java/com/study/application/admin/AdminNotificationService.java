package com.study.application.admin;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.study.common.web.PageResult;
import com.study.infrastructure.persistence.AdminNotificationDO;
import com.study.infrastructure.persistence.AdminNotificationMapper;
import com.study.infrastructure.persistence.BookReviewDO;
import com.study.presentation.admin.AdminNotificationVO;

@Service
public class AdminNotificationService {

    public static final String TYPE_REVIEW_PENDING = "REVIEW_PENDING";

    private final AdminNotificationMapper adminNotificationMapper;

    public AdminNotificationService(AdminNotificationMapper adminNotificationMapper) {
        this.adminNotificationMapper = adminNotificationMapper;
    }

    public long countUnread() {
        return adminNotificationMapper.countUnread();
    }

    public PageResult<AdminNotificationVO> pageNotifications(int page, int size) {
        int safePage = Math.max(page, 1);
        int safeSize = size > 0 ? Math.min(size, 50) : 10;
        long total = adminNotificationMapper.countAll();
        int totalPages = total == 0 ? 0 : (int) Math.ceil((double) total / safeSize);
        if (totalPages > 0 && safePage > totalPages) {
            safePage = totalPages;
        }
        int offset = (safePage - 1) * safeSize;
        List<AdminNotificationVO> list = total == 0
                ? List.of()
                : adminNotificationMapper.pageAll(offset, safeSize).stream()
                        .map(this::toVO)
                        .collect(Collectors.toList());
        return new PageResult<>(list, total, safePage, safeSize, totalPages);
    }

    @Transactional
    public void notifyReviewPending(BookReviewDO review) {
        if (review == null || review.getId() == null) {
            return;
        }
        AdminNotificationDO row = new AdminNotificationDO();
        row.setType(TYPE_REVIEW_PENDING);
        row.setReviewId(review.getId());
        row.setTitle("新评论待审核");
        String bookTitle = review.getBookTitle() != null ? review.getBookTitle() : "图书#" + review.getBookId();
        String readerName = review.getReaderName() != null ? review.getReaderName() : "读者";
        String snippet = review.getContent() != null && !review.getContent().isBlank()
                ? review.getContent().trim()
                : review.getRating() + " 星评分";
        if (snippet.length() > 80) {
            snippet = snippet.substring(0, 80) + "…";
        }
        row.setSummary(readerName + " ·《" + bookTitle + "》： " + snippet);
        adminNotificationMapper.insert(row);
    }

    @Transactional
    public void markRead(Long id) {
        adminNotificationMapper.markRead(id);
    }

    @Transactional
    public void markReadByReviewId(Long reviewId) {
        adminNotificationMapper.markReadByReviewId(reviewId);
    }

    @Transactional
    public void deleteByReviewId(Long reviewId) {
        adminNotificationMapper.deleteByReviewId(reviewId);
    }

    private AdminNotificationVO toVO(AdminNotificationDO row) {
        AdminNotificationVO vo = new AdminNotificationVO();
        vo.setId(row.getId());
        vo.setType(row.getType());
        vo.setReviewId(row.getReviewId());
        vo.setTitle(row.getTitle());
        vo.setSummary(row.getSummary());
        vo.setRead(row.getReadAt() != null);
        vo.setCreatedAt(row.getCreatedAt());
        return vo;
    }
}
