package com.study;

import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.data.redis.core.StringRedisTemplate;
import com.fasterxml.jackson.databind.JsonNode;
import java.time.Duration;
import org.springframework.kafka.annotation.RetryableTopic;
import org.springframework.retry.annotation.Backoff;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.DltHandler;

// @Component  // 本期暂不启用 Kafka
@Slf4j
public class LibraryEventConsumer {
    private final ObjectMapper objectMapper;
    private final StringRedisTemplate redisTemplate;
    public LibraryEventConsumer(ObjectMapper objectMapper, StringRedisTemplate redisTemplate) {
        this.objectMapper = objectMapper;
        this.redisTemplate = redisTemplate;
    }

    @RetryableTopic(attempts = "4", backoff = @Backoff(delay = 1000), dltTopicSuffix = ".DLT")
    @KafkaListener(topics = KafkaTopics.LIBRARY_EVENTS, groupId = "library-event-group")
    public void onMessage(String message) {
        try {
            JsonNode node = objectMapper.readTree(message);
            String messageId = node.get("messageId").asText();
            String eventType = node.get("eventType").asText();

            String redisKey = "kafka:consumed:" + messageId;
            if (Boolean.TRUE.equals(redisTemplate.hasKey(redisKey))) {
                log.warn("重复事件: {}", messageId);
                return;
            }

            if (LibraryEvent.TYPE_TEST_FAIL.equals(eventType)) {
                log.error("故意失败：毒消息测试");
                throw new RuntimeException("故意失败：毒消息测试");
            }
            log.info("kafka 收到事件: {}", messageId);
            redisTemplate.opsForValue().set(redisKey, "1", Duration.ofDays(1));
        } catch (Exception e) {
            log.error("解析事件失败: {}", e.getMessage());
            throw new RuntimeException("解析事件失败: " + e.getMessage());
        }
    }

    @DltHandler
    public void handleDlt(String message) {
        log.info("进入死信: {}", message);
    }
}
