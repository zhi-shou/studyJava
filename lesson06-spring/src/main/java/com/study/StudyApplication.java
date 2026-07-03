package com.study;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.mybatis.spring.annotation.MapperScan;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.cache.annotation.EnableCaching;
// import org.springframework.kafka.annotation.EnableKafkaRetryTopic;

@EnableAsync
@EnableCaching
// @EnableKafkaRetryTopic  // 本期暂不启用 Kafka
@SpringBootApplication
@MapperScan("com.study")
public class StudyApplication {
    public static void main(String[] args) {
        SpringApplication.run(StudyApplication.class, args);
    }
}
