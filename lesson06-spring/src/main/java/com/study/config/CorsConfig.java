package com.study.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.cors.CorsConfiguration;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

@Configuration
public class CorsConfig {
    @Bean
    public CorsConfigurationSource corsConfigurationSource(
            @Value("${app.cors.allowed-origins:http://localhost:5173}") String allowedOrigins) {
        CorsConfiguration config = new CorsConfiguration();

        Set<String> origins = new LinkedHashSet<>();
        Arrays.stream(allowedOrigins.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .forEach(origin -> origins.addAll(expandHttpPortVariants(origin)));
        config.setAllowedOrigins(new ArrayList<>(origins));

        //允许的请求方法
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));

        //允许所有请求头含Authorization
        config.setAllowedHeaders(List.of("*"));

        //允许带cookie / 凭证(与JWT Header 不冲突)
        config.setAllowCredentials(true);

        //预检请求缓存1小时，减少OPTIONS次数
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    /** 80 端口在浏览器 Origin 里常被省略，同时放行带/不带 :80 的写法 */
    private static List<String> expandHttpPortVariants(String origin) {
        List<String> variants = new ArrayList<>();
        variants.add(origin);
        if (origin.matches("https?://[^:/]+")) {
            variants.add(origin + ":80");
        } else if (origin.endsWith(":80")) {
            variants.add(origin.substring(0, origin.length() - 3));
        }
        return variants;
    }
}
