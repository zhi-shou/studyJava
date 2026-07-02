package com.study;

import org.springframework.stereotype.Service;
import org.springframework.data.redis.core.StringRedisTemplate;
import java.util.Set;
import java.util.List;
import java.util.ArrayList;
import org.springframework.data.redis.core.ZSetOperations;

@Service
public class BookStatesService {

    private static final String BOOK_RANK_KEY = "book:rank:";

    private final StringRedisTemplate redisTemplate;

    public BookStatesService(StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    /**
     * 借书成功后调用：Set 记读者，ZSet 给书热度 +1（member 为 bookId）
     */
    public void recordBorrow(Long bookId, Long readerId, String bookTitle) {
        String readersKey = "book:" + bookId + ":readers";
        redisTemplate.opsForSet().add(readersKey, readerId.toString());
        redisTemplate.opsForZSet().incrementScore(BOOK_RANK_KEY, bookId.toString(), 1.0);
    }

    public Set<String> getReadersByBookId(Long bookId) {
        String readersKey = "book:" + bookId + ":readers";
        Set<String> readers = redisTemplate.opsForSet().members(readersKey);
        if (readers == null || readers.isEmpty()) {
            return Set.of();
        }
        return readers;
    }

    public List<Long> getTopBookIds(int topN) {
        int safeTop = Math.max(1, Math.min(topN, 20));
        Set<ZSetOperations.TypedTuple<String>> tuples =
                redisTemplate.opsForZSet().reverseRangeWithScores(BOOK_RANK_KEY, 0, safeTop - 1);

        List<Long> result = new ArrayList<>();
        if (tuples == null || tuples.isEmpty()) {
            return result;
        }

        for (ZSetOperations.TypedTuple<String> tuple : tuples) {
            String bookIdStr = tuple.getValue();
            if (bookIdStr != null) {
                try {
                    result.add(Long.parseLong(bookIdStr));
                } catch (NumberFormatException ignored) {
                    // skip legacy title-based members
                }
            }
        }
        return result;
    }

    /** 借阅热度 Top N（按书名，demo 兼容） */
    public List<BookRankItem> getTopNBooks(int topN) {
        Set<ZSetOperations.TypedTuple<String>> tuples =
                redisTemplate.opsForZSet().reverseRangeWithScores(BOOK_RANK_KEY, 0, topN - 1);

        List<BookRankItem> result = new ArrayList<>();
        if (tuples == null || tuples.isEmpty()) {
            return result;
        }

        for (ZSetOperations.TypedTuple<String> tuple : tuples) {
            String title = tuple.getValue();
            Double score = tuple.getScore();

            if (title != null) {
                result.add(new BookRankItem(title, score == null ? 0L : score.longValue()));
            }
        }
        return result;
    }
}
