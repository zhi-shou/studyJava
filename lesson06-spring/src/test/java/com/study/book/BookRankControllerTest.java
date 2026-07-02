package com.study.book;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import com.study.BookStatesService;
import com.study.application.book.BookService;
import com.study.infrastructure.persistence.Book;
import com.study.presentation.book.BookRankController;

@ExtendWith(MockitoExtension.class)
class BookRankControllerTest {

    private MockMvc mockMvc;

    @Mock
    private BookStatesService bookStatesService;

    @Mock
    private BookService bookService;

    @InjectMocks
    private BookRankController bookRankController;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(bookRankController).build();
    }

    @Test
    void rank_returnsTopBooks() throws Exception {
        when(bookStatesService.getTopBookIds(5)).thenReturn(List.of(1L));
        Book book = new Book();
        book.setId(1L);
        book.setTitle("三国演义");
        book.setAuthor("罗贯中");
        book.setCategoryId(1L);
        book.setStock(3);
        when(bookService.getBookById(1L)).thenReturn(book);

        mockMvc.perform(get("/books/rank").param("top", "5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(0))
                .andExpect(jsonPath("$.data[0].title").value("三国演义"));
    }
}
