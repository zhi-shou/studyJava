package com.study;

import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

import lombok.extern.slf4j.Slf4j;
import com.study.config.RabbitMqConfig;

// @Component  // 本期暂不启用 RabbitMQ
@Slf4j
public class BorrowMqConsumer {
    @RabbitListener(queues = RabbitMqConfig.BORROW_NOTIFY_QUEUE)
    public void onBorrowNotify(String json) {
        log.info("[MQ 消费者] 收到借阅通知: {}", json);
    }
}
