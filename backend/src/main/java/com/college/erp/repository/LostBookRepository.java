package com.college.erp.repository;

import com.college.erp.model.LostBook;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LostBookRepository extends JpaRepository<LostBook, Long> {
    List<LostBook> findByStatus(LostBook.LostBookStatus status);
}

