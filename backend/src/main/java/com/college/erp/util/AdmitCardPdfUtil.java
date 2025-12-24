package com.college.erp.util;

import com.college.erp.model.AdmitCard;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.springframework.stereotype.Component;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.format.DateTimeFormatter;

@Component
public class AdmitCardPdfUtil {

    public byte[] generateAdmitCardPdf(AdmitCard admitCard) throws IOException {
        PDDocument document = new PDDocument();
        PDPage page = new PDPage(PDRectangle.A4);
        document.addPage(page);

        PDPageContentStream contentStream = new PDPageContentStream(document, page);

        // Set up fonts
        PDType1Font titleFont = PDType1Font.HELVETICA_BOLD;
        PDType1Font headerFont = PDType1Font.HELVETICA_BOLD;
        PDType1Font normalFont = PDType1Font.HELVETICA;

        float pageWidth = page.getMediaBox().getWidth();
        float pageHeight = page.getMediaBox().getHeight();
        float margin = 50;
        float yPosition = pageHeight - margin;

        // Title
        String title = "ADMIT CARD";
        float titleFontSize = 16;
        float titleWidth = titleFont.getStringWidth(title) / 1000 * titleFontSize;
        contentStream.beginText();
        contentStream.setFont(titleFont, titleFontSize);
        contentStream.newLineAtOffset((pageWidth - titleWidth) / 2, yPosition);
        contentStream.showText(title);
        contentStream.endText();
        yPosition -= 40;

        // College Name (optional - can be configured)
        String collegeName = "College ERP System";
        float collegeFontSize = 12;
        float collegeWidth = headerFont.getStringWidth(collegeName) / 1000 * collegeFontSize;
        contentStream.beginText();
        contentStream.setFont(headerFont, collegeFontSize);
        contentStream.newLineAtOffset((pageWidth - collegeWidth) / 2, yPosition);
        contentStream.showText(collegeName);
        contentStream.endText();
        yPosition -= 60;

        // Draw border
        contentStream.setLineWidth(2);
        contentStream.addRect(margin, margin, pageWidth - 2 * margin, yPosition - margin + 40);
        contentStream.stroke();
        yPosition -= 20;

        // Student Information
        float leftMargin = margin + 20;
        float rightMargin = pageWidth / 2 + 20;
        float lineHeight = 25;
        float currentY = yPosition;

        // Left side - Student details
        contentStream.beginText();
        contentStream.setFont(headerFont, 10);
        contentStream.newLineAtOffset(leftMargin, currentY);
        contentStream.showText("Student Name:");
        contentStream.endText();
        contentStream.beginText();
        contentStream.setFont(normalFont, 10);
        contentStream.newLineAtOffset(leftMargin + 120, currentY);
        String studentName = admitCard.getStudent().getFirstName() + " " + admitCard.getStudent().getLastName();
        contentStream.showText(studentName);
        contentStream.endText();
        currentY -= lineHeight;

        contentStream.beginText();
        contentStream.setFont(headerFont, 10);
        contentStream.newLineAtOffset(leftMargin, currentY);
        contentStream.showText("Enrollment No:");
        contentStream.endText();
        contentStream.beginText();
        contentStream.setFont(normalFont, 10);
        contentStream.newLineAtOffset(leftMargin + 120, currentY);
        contentStream.showText(admitCard.getStudent().getEnrollmentNo());
        contentStream.endText();
        currentY -= lineHeight;

        // Exam Information
        currentY -= 20;
        contentStream.beginText();
        contentStream.setFont(headerFont, 12);
        contentStream.newLineAtOffset(leftMargin, currentY);
        contentStream.showText("Exam Details");
        contentStream.endText();
        currentY -= lineHeight;

        contentStream.beginText();
        contentStream.setFont(headerFont, 10);
        contentStream.newLineAtOffset(leftMargin, currentY);
        contentStream.showText("Exam Name:");
        contentStream.endText();
        contentStream.beginText();
        contentStream.setFont(normalFont, 10);
        contentStream.newLineAtOffset(leftMargin + 120, currentY);
        contentStream.showText(admitCard.getExam().getName());
        contentStream.endText();
        currentY -= lineHeight;

        contentStream.beginText();
        contentStream.setFont(headerFont, 10);
        contentStream.newLineAtOffset(leftMargin, currentY);
        contentStream.showText("Exam Type:");
        contentStream.endText();
        contentStream.beginText();
        contentStream.setFont(normalFont, 10);
        contentStream.newLineAtOffset(leftMargin + 120, currentY);
        contentStream.showText(admitCard.getExam().getType());
        contentStream.endText();
        currentY -= lineHeight;

        if (admitCard.getExam().getExamDate() != null) {
            contentStream.beginText();
            contentStream.setFont(headerFont, 10);
            contentStream.newLineAtOffset(leftMargin, currentY);
            contentStream.showText("Exam Date:");
            contentStream.endText();
            contentStream.beginText();
            contentStream.setFont(normalFont, 10);
            contentStream.newLineAtOffset(leftMargin + 120, currentY);
            contentStream.showText(admitCard.getExam().getExamDate().format(DateTimeFormatter.ofPattern("dd-MM-yyyy")));
            contentStream.endText();
            currentY -= lineHeight;
        }

        // Right side - Roll number and Hall number
        currentY = yPosition;
        contentStream.beginText();
        contentStream.setFont(headerFont, 10);
        contentStream.newLineAtOffset(rightMargin, currentY);
        contentStream.showText("Roll Number:");
        contentStream.endText();
        contentStream.beginText();
        contentStream.setFont(normalFont, 10);
        contentStream.newLineAtOffset(rightMargin + 120, currentY);
        contentStream.showText(admitCard.getRollNumber());
        contentStream.endText();
        currentY -= lineHeight;

        contentStream.beginText();
        contentStream.setFont(headerFont, 10);
        contentStream.newLineAtOffset(rightMargin, currentY);
        contentStream.showText("Hall Number:");
        contentStream.endText();
        contentStream.beginText();
        contentStream.setFont(normalFont, 10);
        contentStream.newLineAtOffset(rightMargin + 120, currentY);
        contentStream.showText(admitCard.getHallNumber());
        contentStream.endText();
        currentY -= lineHeight;

        if (admitCard.getStudent().getSemester() != null) {
            contentStream.beginText();
            contentStream.setFont(headerFont, 10);
            contentStream.newLineAtOffset(rightMargin, currentY);
            contentStream.showText("Semester:");
            contentStream.endText();
            contentStream.beginText();
            contentStream.setFont(normalFont, 10);
            contentStream.newLineAtOffset(rightMargin + 120, currentY);
            contentStream.showText(String.valueOf(admitCard.getStudent().getSemester()));
            contentStream.endText();
            currentY -= lineHeight;
        }

        // Footer
        currentY = margin + 40;
        contentStream.beginText();
        contentStream.setFont(normalFont, 8);
        contentStream.newLineAtOffset(leftMargin, currentY);
        contentStream.showText("Note: Please bring this admit card to the examination hall.");
        contentStream.endText();
        currentY -= 20;
        contentStream.beginText();
        contentStream.setFont(normalFont, 8);
        contentStream.newLineAtOffset(leftMargin, currentY);
        contentStream.showText("Generated on: " + admitCard.getGeneratedAt().format(DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm")));
        contentStream.endText();

        contentStream.close();

        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        document.save(outputStream);
        document.close();

        return outputStream.toByteArray();
    }
}

