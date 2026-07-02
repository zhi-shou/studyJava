package com.study.presentation.borrow;

import java.util.List;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.http.HttpStatus;
import java.util.stream.Collectors;
import com.study.common.exception.BusinessException;
import com.study.application.borrow.BorrowApplicationService;
import com.study.common.web.PageResult;
import com.study.presentation.borrow.BorrowPageVO;
import com.study.application.borrow.BorrowRecordDTO;
import com.study.common.web.ApiResponse;
import com.study.security.LoginUser;
import com.study.security.SecurityUtils;

import jakarta.validation.Valid;
import com.study.application.borrow.BorrowCreateDTO;
import com.study.application.borrow.BorrowReturnDTO;
import com.study.application.borrow.BorrowReturnBatchDTO;

@RestController
public class BorrowController {
    private final BorrowApplicationService borrowApplicationService;

    public BorrowController(BorrowApplicationService borrowApplicationService) {
        this.borrowApplicationService = borrowApplicationService;
    }

    @PostMapping("/borrow")
    public ApiResponse<String> borrowBook(@Valid @RequestBody BorrowCreateDTO dto) {
        LoginUser loginUser = SecurityUtils.currentUser();
        Long readerId = loginUser.getReaderId();
        if (readerId == null) {
            throw new BusinessException(403, HttpStatus.FORBIDDEN, "当前账号无法借书（需要读者身份）");
        }
        return borrowApplicationService.borrowBook(dto, readerId);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/return")
    public ApiResponse<String> returnBook(@Valid @RequestBody BorrowReturnDTO dto) {
        return borrowApplicationService.returnBook(dto, SecurityUtils.currentUser());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/return/batch")
    public ApiResponse<String> returnBooksBatch(@Valid @RequestBody BorrowReturnBatchDTO dto) {
        return ApiResponse.success(
                borrowApplicationService.returnBooksBatch(dto.getBorrowIds(), SecurityUtils.currentUser()));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/borrows/page")
    public ApiResponse<BorrowPageVO> pageBorrows(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "all") String status,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "latest") String sort) {
        PageResult<BorrowRecordDTO> result = borrowApplicationService.pageAllBorrows(
                page, size, status, keyword, sort);
        List<BorrowVO> list = result.getList().stream()
                .map(BorrowVO::from)
                .collect(Collectors.toList());
        long activeTotal = borrowApplicationService.countActiveBorrows();
        return ApiResponse.success(new BorrowPageVO(
                list,
                result.getTotal(),
                result.getPage(),
                result.getSize(),
                result.getTotalPages(),
                activeTotal));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/borrows")
    public ApiResponse<List<BorrowVO>> getBorrowedBooks() {
        List<BorrowVO> list = borrowApplicationService.listAllBorrows().stream()
            .map(BorrowVO::from)
            .collect(Collectors.toList());
        return ApiResponse.success(list);
    }

    @PreAuthorize("isAuthenticated()")
    @GetMapping("/borrows/mine/page")
    public ApiResponse<PageResult<BorrowVO>> pageMyBorrows(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "all") String status,
            @RequestParam(required = false) String keyword) {
        LoginUser loginUser = SecurityUtils.currentUser();
        Long readerId = loginUser.getReaderId();
        if (readerId == null) {
            throw new BusinessException(403, HttpStatus.FORBIDDEN, "当前账号无读者身份");
        }
        PageResult<BorrowRecordDTO> result = borrowApplicationService.pageMyBorrows(
                readerId, page, size, status, keyword);
        List<BorrowVO> list = result.getList().stream()
                .map(BorrowVO::from)
                .collect(Collectors.toList());
        return ApiResponse.success(new PageResult<>(
                list,
                result.getTotal(),
                result.getPage(),
                result.getSize(),
                result.getTotalPages()));
    }

    @PreAuthorize("isAuthenticated()")
    @GetMapping("/borrows/mine")
    public ApiResponse<List<BorrowVO>> getMyBorrows() {
        LoginUser loginUser = SecurityUtils.currentUser();
        Long readerId = loginUser.getReaderId();
        if (readerId == null) {
            throw new BusinessException(403, HttpStatus.FORBIDDEN, "当前账号无读者身份，请使用全部借阅接口");
        }
        List<BorrowVO> list = borrowApplicationService.listMyBorrows(readerId).stream()
            .map(BorrowVO::from)
            .collect(Collectors.toList());
        return ApiResponse.success(list);
    }
}
