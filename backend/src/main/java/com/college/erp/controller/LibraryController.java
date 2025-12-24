package com.college.erp.controller;

import com.college.erp.model.*;
import com.college.erp.service.LibraryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/library")
@CrossOrigin(origins = "*")
public class LibraryController {

    @Autowired
    private LibraryService libraryService;

    @GetMapping("/books")
    public ResponseEntity<List<Book>> getAllBooks() {
        return ResponseEntity.ok(libraryService.getAllBooks());
    }

    @GetMapping("/books/{id}")
    public ResponseEntity<Book> getBookById(@PathVariable Long id) {
        return libraryService.getBookById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/books")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<Book> createBook(@RequestBody Book book) {
        return ResponseEntity.ok(libraryService.createBook(book));
    }

    @PutMapping("/books/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<Book> updateBook(@PathVariable Long id, @RequestBody Book book) {
        return libraryService.updateBook(id, book)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/books/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<Void> deleteBook(@PathVariable Long id) {
        libraryService.deleteBook(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/books/search")
    public ResponseEntity<List<Book>> searchBooks(@RequestParam String keyword) {
        return ResponseEntity.ok(libraryService.searchBooks(keyword));
    }

    @GetMapping("/books/search/isbn")
    public ResponseEntity<List<Book>> searchBooksByIsbn(@RequestParam String isbn) {
        return ResponseEntity.ok(libraryService.searchBooksByIsbn(isbn));
    }

    @GetMapping("/students/search/enrollment")
    public ResponseEntity<List<Student>> searchStudentsByEnrollment(@RequestParam String enrollmentNo) {
        return ResponseEntity.ok(libraryService.searchStudentsByEnrollmentNo(enrollmentNo));
    }

    @GetMapping("/books/issues")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<List<BookIssue>> getAllBookIssues() {
        return ResponseEntity.ok(libraryService.getAllBookIssues());
    }

    @PostMapping("/books/issue")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<BookIssue> issueBook(
            @RequestParam(required = false) Long bookId,
            @RequestParam(required = false) Long studentId,
            @RequestParam(required = false) String isbn,
            @RequestParam(required = false) String enrollmentNo,
            @RequestParam LocalDate dueDate) {
        // Support both old API (by ID) and new API (by ISBN/enrollment)
        if (bookId != null && studentId != null) {
            return ResponseEntity.ok(libraryService.issueBook(bookId, studentId, dueDate));
        } else if (isbn != null && enrollmentNo != null) {
            return ResponseEntity.ok(libraryService.issueBookByIsbnAndEnrollment(isbn, enrollmentNo, dueDate));
        } else {
            return ResponseEntity.badRequest().build();
        }
    }

    @PostMapping("/books/return/{issueId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<BookIssue> returnBook(@PathVariable Long issueId) {
        return ResponseEntity.ok(libraryService.returnBook(issueId));
    }

    @PostMapping("/books/renew/{issueId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN', 'STUDENT')")
    public ResponseEntity<BookIssue> renewBook(
            @PathVariable Long issueId,
            @RequestParam LocalDate newDueDate) {
        return ResponseEntity.ok(libraryService.renewBook(issueId, newDueDate));
    }

    @GetMapping("/newspapers")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<List<Newspaper>> getAllNewspapers() {
        return ResponseEntity.ok(libraryService.getAllNewspapers());
    }

    @PostMapping("/newspapers")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<Newspaper> createNewspaperEntry(@RequestBody Newspaper newspaper) {
        return ResponseEntity.ok(libraryService.createNewspaperEntry(newspaper));
    }

    @PostMapping("/newspapers/backdate")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<Newspaper> createBackDateNewspaperEntry(@RequestBody Newspaper newspaper) {
        return ResponseEntity.ok(libraryService.createBackDateNewspaperEntry(newspaper));
    }

    @GetMapping("/books/lost")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<List<LostBook>> getAllLostBooks() {
        return ResponseEntity.ok(libraryService.getAllLostBooks());
    }

    @PostMapping("/books/lost")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<LostBook> reportLostBook(
            @RequestParam Long issueId,
            @RequestParam BigDecimal fineAmount,
            @RequestParam(required = false) String remarks) {
        return ResponseEntity.ok(libraryService.reportLostBook(issueId, fineAmount, remarks));
    }

    @PutMapping("/books/lost/{lostBookId}/resolve")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<LostBook> resolveLostBook(@PathVariable Long lostBookId) {
        return ResponseEntity.ok(libraryService.resolveLostBook(lostBookId));
    }

    @GetMapping("/fines")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<List<Fine>> getAllFines() {
        return ResponseEntity.ok(libraryService.getAllFines());
    }

    @PostMapping("/fines")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<Fine> createFine(
            @RequestParam Long issueId,
            @RequestParam BigDecimal amount,
            @RequestParam String reason) {
        return ResponseEntity.ok(libraryService.createFine(issueId, amount, reason));
    }

    @PutMapping("/fines/{fineId}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ResponseEntity<Fine> updateFineStatus(
            @PathVariable Long fineId,
            @RequestParam Fine.FineStatus status) {
        return ResponseEntity.ok(libraryService.updateFineStatus(fineId, status));
    }

    @GetMapping("/fines/student/{studentId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN', 'STUDENT')")
    public ResponseEntity<List<Fine>> getFinesByStudent(@PathVariable Long studentId) {
        return ResponseEntity.ok(libraryService.getFinesByStudent(studentId));
    }
}

