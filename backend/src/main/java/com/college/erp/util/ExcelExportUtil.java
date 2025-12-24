package com.college.erp.util;

import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Component;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;
import java.util.Map;

@Component
public class ExcelExportUtil {

    public byte[] exportToExcel(List<Map<String, Object>> data, String sheetName) throws IOException {
        Workbook workbook = new XSSFWorkbook();
        Sheet sheet = workbook.createSheet(sheetName);

        if (data.isEmpty()) {
            workbook.close();
            return new byte[0];
        }

        // Create header row
        Row headerRow = sheet.createRow(0);
        Map<String, Object> firstRow = data.get(0);
        int colNum = 0;
        for (String key : firstRow.keySet()) {
            Cell cell = headerRow.createCell(colNum++);
            cell.setCellValue(key);
            cell.setCellStyle(createHeaderStyle(workbook));
        }

        // Create data rows
        int rowNum = 1;
        for (Map<String, Object> rowData : data) {
            Row row = sheet.createRow(rowNum++);
            colNum = 0;
            for (String key : firstRow.keySet()) {
                Cell cell = row.createCell(colNum++);
                Object value = rowData.get(key);
                if (value != null) {
                    cell.setCellValue(value.toString());
                }
            }
        }

        // Auto-size columns
        for (int i = 0; i < firstRow.size(); i++) {
            sheet.autoSizeColumn(i);
        }

        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        workbook.write(outputStream);
        workbook.close();

        return outputStream.toByteArray();
    }

    private CellStyle createHeaderStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        style.setFont(font);
        style.setFillForegroundColor(IndexedColors.GREY_25_PERCENT.getIndex());
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        return style;
    }
}

