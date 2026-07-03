package com.study.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Bean;

import org.springframework.amqp.core.Queue;

// @Configuration  // 本期暂不启用 RabbitMQ
public class RabbitMqConfig {
    public static final String BORROW_NOTIFY_QUEUE = "borrow.notify";

    @Bean
    public Queue borrowNotifyQueue() {
        return new Queue(BORROW_NOTIFY_QUEUE, true);
    }
}
