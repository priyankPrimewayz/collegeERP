package com.college.erp.repository;

import com.college.erp.model.Book;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BookRepository extends JpaRepository<Book, Long> {
    Optional<Book> findByIsbn(String isbn);
    
    @Query("SELECT b FROM Book b WHERE b.title LIKE %:keyword% OR b.author LIKE %:keyword% OR b.isbn LIKE %:keyword%")
    List<Book> searchBooks(@Param("keyword") String keyword);
    
    @Query("SELECT b FROM Book b WHERE b.isbn LIKE %:isbn%")
    List<Book> findByIsbnContaining(@Param("isbn") String isbn);
    
    List<Book> findByCategory(String category);
    List<Book> findByStatus(Book.BookStatus status);
}

