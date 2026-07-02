package com.study;

import org.springframework.stereotype.Service;
import org.springframework.scheduling.annotation.Async;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class NotificationService {
    @Async
    public void notifyBorrow(Long bookId, Long readerId) {
        try {
            Thread.sleep(500);
            log.info("通知读者 {} 借书 {}", readerId, bookId);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.warn("通知读者 {} 借书 {} 失败: {}", readerId, bookId, e.getMessage());
        }
    }
    
}
