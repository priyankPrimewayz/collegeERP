package com.college.erp.repository;

import com.college.erp.model.Newspaper;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface NewspaperRepository extends JpaRepository<Newspaper, Long> {
    List<Newspaper> findByName(String name);
    List<Newspaper> findByDate(LocalDate date);
    List<Newspaper> findByDateBetween(LocalDate startDate, LocalDate endDate);
}

