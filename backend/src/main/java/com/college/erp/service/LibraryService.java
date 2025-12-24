package com.college.erp.service;

import com.college.erp.model.*;
import com.college.erp.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class LibraryService {

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private BookIssueRepository bookIssueRepository;

    @Autowired
    private NewspaperRepository newspaperRepository;

    @Autowired
    private LostBookRepository lostBookRepository;

    @Autowired
    private FineRepository fineRepository;

    @Autowired
    private StudentRepository studentRepository;

    // Book Management
    public List<Book> getAllBooks() {
        return bookRepository.findAll();
    }

    public java.util.Optional<Book> getBookById(Long id) {
        return bookRepository.findById(id);
    }

    public Book createBook(Book book) {
        return bookRepository.save(book);
    }

    @Transactional
    public java.util.Optional<Book> updateBook(Long id, Book bookDetails) {
        return bookRepository.findById(id)
                .map(book -> {
                    book.setIsbn(bookDetails.getIsbn());
                    book.setTitle(bookDetails.getTitle());
                    book.setAuthor(bookDetails.getAuthor());
                    book.setCategory(bookDetails.getCategory());
                    book.setRackLocation(bookDetails.getRackLocation());
                    book.setStatus(bookDetails.getStatus());
                    book.setTotalCopies(bookDetails.getTotalCopies());
                    book.setAvailableCopies(bookDetails.getAvailableCopies());
                    return bookRepository.save(book);
                });
    }

    @Transactional
    public void deleteBook(Long id) {
        bookRepository.deleteById(id);
    }

    public List<Book> searchBooks(String keyword) {
        return bookRepository.searchBooks(keyword);
    }

    public List<Book> searchBooksByIsbn(String isbn) {
        return bookRepository.findByIsbnContaining(isbn);
    }

    public List<Student> searchStudentsByEnrollmentNo(String enrollmentNo) {
        return studentRepository.findByEnrollmentNoContaining(enrollmentNo);
    }

    public List<BookIssue> getAllBookIssues() {
        return bookIssueRepository.findAll();
    }

    @Transactional
    public BookIssue issueBook(Long bookId, Long studentId, LocalDate dueDate) {
        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new RuntimeException("Book not found"));
        
        if (book.getAvailableCopies() <= 0) {
            throw new RuntimeException("Book not available");
        }

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        BookIssue issue = new BookIssue();
        issue.setBook(book);
        issue.setStudent(student);
        issue.setIssueDate(LocalDate.now());
        issue.setDueDate(dueDate);
        issue.setStatus(BookIssue.IssueStatus.ISSUED);

        book.setAvailableCopies(book.getAvailableCopies() - 1);
        if (book.getAvailableCopies() == 0) {
            book.setStatus(Book.BookStatus.ISSUED);
        }
        bookRepository.save(book);

        return bookIssueRepository.save(issue);
    }

    @Transactional
    public BookIssue issueBookByIsbnAndEnrollment(String isbn, String enrollmentNo, LocalDate dueDate) {
        Book book = bookRepository.findByIsbn(isbn)
                .orElseThrow(() -> new RuntimeException("Book not found with ISBN: " + isbn));
        
        if (book.getAvailableCopies() <= 0) {
            throw new RuntimeException("Book not available");
        }

        Student student = studentRepository.findByEnrollmentNo(enrollmentNo)
                .orElseThrow(() -> new RuntimeException("Student not found with enrollment number: " + enrollmentNo));

        BookIssue issue = new BookIssue();
        issue.setBook(book);
        issue.setStudent(student);
        issue.setIssueDate(LocalDate.now());
        issue.setDueDate(dueDate);
        issue.setStatus(BookIssue.IssueStatus.ISSUED);

        book.setAvailableCopies(book.getAvailableCopies() - 1);
        if (book.getAvailableCopies() == 0) {
            book.setStatus(Book.BookStatus.ISSUED);
        }
        bookRepository.save(book);

        return bookIssueRepository.save(issue);
    }

    @Transactional
    public BookIssue returnBook(Long issueId) {
        BookIssue issue = bookIssueRepository.findById(issueId)
                .orElseThrow(() -> new RuntimeException("Issue not found"));

        issue.setReturnDate(LocalDate.now());
        issue.setStatus(BookIssue.IssueStatus.RETURNED);

        Book book = issue.getBook();
        book.setAvailableCopies(book.getAvailableCopies() + 1);
        if (book.getAvailableCopies() > 0) {
            book.setStatus(Book.BookStatus.AVAILABLE);
        }
        bookRepository.save(book);

        return bookIssueRepository.save(issue);
    }

    @Transactional
    public BookIssue renewBook(Long issueId, LocalDate newDueDate) {
        BookIssue issue = bookIssueRepository.findById(issueId)
                .orElseThrow(() -> new RuntimeException("Issue not found"));

        issue.setDueDate(newDueDate);
        return bookIssueRepository.save(issue);
    }

    // Newspaper Management
    public List<Newspaper> getAllNewspapers() {
        return newspaperRepository.findAll();
    }

    public Newspaper createNewspaperEntry(Newspaper newspaper) {
        return newspaperRepository.save(newspaper);
    }

    public Newspaper createBackDateNewspaperEntry(Newspaper newspaper) {
        return newspaperRepository.save(newspaper);
    }

    // Lost Book Management
    public List<LostBook> getAllLostBooks() {
        return lostBookRepository.findAll();
    }

    @Transactional
    public LostBook reportLostBook(Long issueId, BigDecimal fineAmount, String remarks) {
        BookIssue issue = bookIssueRepository.findById(issueId)
                .orElseThrow(() -> new RuntimeException("Issue not found"));

        LostBook lostBook = new LostBook();
        lostBook.setBookIssue(issue);
        lostBook.setLostDate(LocalDate.now());
        lostBook.setFineAmount(fineAmount);
        lostBook.setRemarks(remarks);
        lostBook.setStatus(LostBook.LostBookStatus.PENDING);

        issue.setStatus(BookIssue.IssueStatus.LOST);
        bookIssueRepository.save(issue);

        return lostBookRepository.save(lostBook);
    }

    @Transactional
    public LostBook resolveLostBook(Long lostBookId) {
        LostBook lostBook = lostBookRepository.findById(lostBookId)
                .orElseThrow(() -> new RuntimeException("Lost book not found"));
        lostBook.setStatus(LostBook.LostBookStatus.RESOLVED);
        return lostBookRepository.save(lostBook);
    }

    // Fine Management
    public List<Fine> getAllFines() {
        return fineRepository.findAll();
    }

    @Transactional
    public Fine createFine(Long issueId, BigDecimal amount, String reason) {
        BookIssue issue = bookIssueRepository.findById(issueId)
                .orElseThrow(() -> new RuntimeException("Issue not found"));

        Fine fine = new Fine();
        fine.setBookIssue(issue);
        fine.setAmount(amount);
        fine.setReason(reason);
        fine.setStatus(Fine.FineStatus.PENDING);

        return fineRepository.save(fine);
    }

    @Transactional
    public Fine updateFineStatus(Long fineId, Fine.FineStatus status) {
        Fine fine = fineRepository.findById(fineId)
                .orElseThrow(() -> new RuntimeException("Fine not found"));
        fine.setStatus(status);
        return fineRepository.save(fine);
    }

    public List<Fine> getFinesByStudent(Long studentId) {
        List<BookIssue> issues = bookIssueRepository.findByStudentId(studentId);
        return issues.stream()
                .flatMap(issue -> fineRepository.findByBookIssueId(issue.getId()).stream())
                .toList();
    }
}

