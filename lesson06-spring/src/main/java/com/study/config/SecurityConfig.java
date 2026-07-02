package com.study.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import com.study.security.JwtAuthenticationFilter;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.study.common.web.ApiResponse;
import org.springframework.web.cors.CorsConfigurationSource;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {
    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            JwtAuthenticationFilter jwtAuthenticationFilter,
            ObjectMapper objectMapper,
            CorsConfigurationSource corsConfigurationSource
        ) throws Exception {
        http
                // REST API 不用 CSRF（浏览器表单才需要）
                .csrf(csrf -> csrf.disable())
                .cors(cors -> cors.configurationSource(corsConfigurationSource))
                // 不要弹出默认登录页
                .formLogin(form -> form.disable())
                .httpBasic(basic -> basic.disable())
                // JWT 无状态，不创建 Session
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint((request, response, authException) -> {
                            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                            response.setContentType("application/json;charset=UTF-8");
                            ApiResponse<Void> body = ApiResponse.error(401, "未登录或 token 已过期");
                            response.getWriter().write(objectMapper.writeValueAsString(body));
                        })
                        .accessDeniedHandler((request, response, accessDeniedException) -> {
                            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                            response.setContentType("application/json;charset=UTF-8");
                            ApiResponse<Void> body = ApiResponse.error(403, "权限不足");
                            response.getWriter().write(objectMapper.writeValueAsString(body));
                        }))
                        .authorizeHttpRequests(auth -> auth
                            // ===== 正式 API 白名单（无需登录）=====
                            .requestMatchers(HttpMethod.POST, "/auth/login").permitAll()
                            .requestMatchers(HttpMethod.POST, "/auth/register").permitAll()
                            .requestMatchers(HttpMethod.POST, "/auth/reset-password").permitAll()
                            .requestMatchers(HttpMethod.POST, "/auth/refresh").permitAll()
                            .requestMatchers(HttpMethod.POST, "/auth/logout").permitAll()
                            .requestMatchers(HttpMethod.GET, "/books").permitAll()
                            .requestMatchers(HttpMethod.GET, "/books/rank").permitAll()
                            .requestMatchers(HttpMethod.GET, "/categories").permitAll()
                            .requestMatchers(HttpMethod.GET, "/book/*/cover").permitAll()
                            .requestMatchers(HttpMethod.GET, "/book/*/reviews").permitAll()
                            .requestMatchers("/swagger-ui.html", "/swagger-ui/**", "/v3/api-docs/**").permitAll()
                            .requestMatchers("/actuator/health", "/actuator/info").permitAll()
                            // 图书写操作（写在 GET /book/* 之前）
                            .requestMatchers(HttpMethod.POST, "/book").hasRole("ADMIN")
                            .requestMatchers(HttpMethod.PUT, "/book/*").hasRole("ADMIN")
                            .requestMatchers(HttpMethod.DELETE, "/book/*").hasRole("ADMIN")
                            .requestMatchers(HttpMethod.POST, "/book/*/cover").hasRole("ADMIN")
                            .requestMatchers(HttpMethod.POST, "/book/*/restore").hasRole("ADMIN")
                            .requestMatchers(HttpMethod.POST, "/return").hasRole("ADMIN")
                            .requestMatchers(HttpMethod.POST, "/return/batch").hasRole("ADMIN")
                            // GET /book/{id} 公开
                            .requestMatchers(HttpMethod.GET, "/book/*").permitAll()
                            // ===== 其余全部要登录 =====
                            .anyRequest().authenticated())
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}
