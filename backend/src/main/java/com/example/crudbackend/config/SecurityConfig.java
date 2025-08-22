package com.example.crudbackend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.filter.CommonsRequestLoggingFilter;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.http.HttpStatus;
import org.springframework.web.servlet.ModelAndView;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

@Configuration
public class SecurityConfig implements WebMvcConfigurer {

    @Bean
    public CommonsRequestLoggingFilter requestLoggingFilter() {
        CommonsRequestLoggingFilter loggingFilter = new CommonsRequestLoggingFilter();
        loggingFilter.setIncludeClientInfo(true);
        loggingFilter.setIncludeQueryString(true);
        loggingFilter.setIncludePayload(false); // Don't log sensitive payload data
        loggingFilter.setIncludeHeaders(false); // Don't log headers for security
        loggingFilter.setMaxPayloadLength(1000);
        return loggingFilter;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new RateLimitingInterceptor());
        registry.addInterceptor(new InputSanitizationInterceptor());
    }

    // Rate Limiting Interceptor
    public static class RateLimitingInterceptor implements HandlerInterceptor {
        private final ConcurrentHashMap<String, RequestCounter> requestCounts = new ConcurrentHashMap<>();
        private final int MAX_REQUESTS_PER_MINUTE = 100;

        @Override
        public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
            String clientIp = getClientIpAddress(request);
            RequestCounter counter = requestCounts.computeIfAbsent(clientIp, k -> new RequestCounter());
            
            if (counter.isRateLimited()) {
                response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
                response.getWriter().write("{\"error\":\"Rate limit exceeded. Please try again later.\"}");
                response.setContentType("application/json");
                return false;
            }
            
            counter.increment();
            return true;
        }

        private String getClientIpAddress(HttpServletRequest request) {
            String xForwardedFor = request.getHeader("X-Forwarded-For");
            if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
                return xForwardedFor.split(",")[0].trim();
            }
            return request.getRemoteAddr();
        }

        private class RequestCounter {
            private AtomicInteger count = new AtomicInteger(0);
            private LocalDateTime windowStart = LocalDateTime.now();

            public void increment() {
                resetIfNeeded();
                count.incrementAndGet();
            }

            public boolean isRateLimited() {
                resetIfNeeded();
                return count.get() >= MAX_REQUESTS_PER_MINUTE;
            }

            private void resetIfNeeded() {
                LocalDateTime now = LocalDateTime.now();
                if (ChronoUnit.MINUTES.between(windowStart, now) >= 1) {
                    count.set(0);
                    windowStart = now;
                }
            }
        }
    }

    // Input Sanitization Interceptor
    public static class InputSanitizationInterceptor implements HandlerInterceptor {
        
        @Override
        public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
            // Check for common SQL injection patterns in query parameters
            for (String paramName : request.getParameterMap().keySet()) {
                String[] paramValues = request.getParameterValues(paramName);
                for (String paramValue : paramValues) {
                    if (containsSqlInjectionPattern(paramValue)) {
                        response.setStatus(HttpStatus.BAD_REQUEST.value());
                        response.getWriter().write("{\"error\":\"Invalid input detected\"}");
                        response.setContentType("application/json");
                        return false;
                    }
                }
            }
            return true;
        }

        private boolean containsSqlInjectionPattern(String input) {
            if (input == null) return false;
            
            String lowerInput = input.toLowerCase();
            String[] sqlPatterns = {
                "'", "--", "/*", "*/", "xp_", "sp_", "union", "select", "insert", 
                "delete", "update", "drop", "create", "alter", "exec", "execute",
                "script", "<script", "javascript:", "vbscript:", "onload", "onerror"
            };
            
            for (String pattern : sqlPatterns) {
                if (lowerInput.contains(pattern)) {
                    return true;
                }
            }
            return false;
        }
    }
}