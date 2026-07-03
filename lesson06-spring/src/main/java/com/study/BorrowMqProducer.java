package com.study;

import org.springframework.stereotype.Service;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Map;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.study.config.RabbitMqConfig;
import lombok.extern.slf4j.Slf4j;

// @Service  // 本期暂不启用 RabbitMQ
@Slf4j
public class BorrowMqProducer {
    private final RabbitTemplate rabbitTemplate;
    private final ObjectMapper objectMapper;

    public BorrowMqProducer(RabbitTemplate rabbitTemplate, ObjectMapper objectMapper) {
        this.rabbitTemplate = rabbitTemplate;
        this.objectMapper = objectMapper;
    }

    public void sendBorrowNotity(Long bookId, Long readerId) {
        try {
            Map<String, Long> message = Map.of("bookId", bookId, "readerId", readerId);
            String json = objectMapper.writeValueAsString(message);
            rabbitTemplate.convertAndSend(RabbitMqConfig.BORROW_NOTIFY_QUEUE, json);
            log.info("发送借阅通知成功");
        } catch (JsonProcessingException e) {
            log.error("发送借阅通知失败: {}", e.getMessage());
            throw new RuntimeException("发送借阅通知失败", e);
        } catch (Exception e) {
            log.warn("RabbitMQ 不可用，跳过借阅通知: {}", e.getMessage());
        }
    }
}
