package com.study.application.borrow;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.study.infrastructure.persistence.BorrowMapper;
import com.study.infrastructure.persistence.BorrowRecordViewDO;

@Component
public class OverdueScanJob {

    private static final Logger log = LoggerFactory.getLogger(OverdueScanJob.class);

    private final BorrowMapper borrowMapper;

    public OverdueScanJob(BorrowMapper borrowMapper) {
        this.borrowMapper = borrowMapper;
    }

    /** 每天 9:00 扫描即将到期（3 天内）与已逾期的借阅 */
    @Scheduled(cron = "0 0 9 * * ?")
    public void scanDueBorrows() {
        List<BorrowRecordViewDO> records = borrowMapper.findDueOrOverdueWithDetails();
        if (records.isEmpty()) {
            log.info("[OverdueScan] 无即将到期或已逾期借阅");
            return;
        }

        log.info("[OverdueScan] 共 {} 条需关注借阅", records.size());
        for (BorrowRecordViewDO record : records) {
            log.info("[OverdueScan] 读者={} | 书名={} | 借阅ID={} | 借出={} | 借阅天数={}",
                    record.getName(),
                    record.getTitle(),
                    record.getId(),
                    record.getBorrowDate(),
                    record.getBorrowDays());
        }
    }
}
