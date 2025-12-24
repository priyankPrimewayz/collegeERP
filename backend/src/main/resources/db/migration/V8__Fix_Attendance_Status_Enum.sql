-- Fix Attendance Status Column Type
-- Change from VARCHAR to ENUM to match Hibernate entity

ALTER TABLE attendance 
MODIFY COLUMN status ENUM('PRESENT', 'ABSENT', 'LATE', 'EXCUSED') NOT NULL;

