package com.study;

import org.springframework.stereotype.Service;
import org.springframework.kafka.core.KafkaTemplate;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Instant;
import java.util.UUID;
import com.fasterxml.jackson.core.JsonProcessingException;
import org.apache.kafka.clients.producer.ProducerRecord;
import lombok.extern.slf4j.Slf4j;

// @Service  // 本期暂不启用 Kafka
@Slf4j
public class BorrowKafkaProducer {
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    public BorrowKafkaProducer(KafkaTemplate<String, String> kafkaTemplate, ObjectMapper objectMapper) {
        this.kafkaTemplate = kafkaTemplate;
        this.objectMapper = objectMapper;
    }

    public void sendBorrowedEvent(Long borrowId, Long bookId, Long readerId) {
        sendEvent(LibraryEvent.TYPE_BORROWED, borrowId, bookId, readerId);
    }

    public void sendReturnedEvent(Long borrowId, Long bookId, Long readerId) {
        sendEvent(LibraryEvent.TYPE_RETURNED, borrowId, bookId, readerId);
    }

    private void sendEvent(String eventType, Long borrowId, Long bookId, Long readerId) {
        LibraryEvent event = new LibraryEvent();
        event.setEventType(eventType);
        event.setBorrowId(borrowId);
        event.setBookId(bookId);
        event.setReaderId(readerId);
        event.setOccurredAt(Instant.now().toString());
        event.setMessageId(UUID.randomUUID().toString());

        try {
            String json = objectMapper.writeValueAsString(event);
            String key = String.valueOf(readerId);
            ProducerRecord<String, String> record = new ProducerRecord<>(KafkaTopics.LIBRARY_EVENTS, key, json);
            kafkaTemplate.send(record);
            log.info("发送事件到 Kafka 成功: {}", json);
        } catch (JsonProcessingException e) {
            log.error("发送事件到 Kafka 失败: {}", e.getMessage());
            throw new RuntimeException("发送事件到 Kafka 失败", e);
        } catch (Exception e) {
            log.warn("Kafka 不可用，跳过事件发送: {}", e.getMessage());
        }
    }
}
