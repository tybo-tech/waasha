// services/pdf/stocktake/stocktake-export.service.ts - Stock Take PDF Export Service

import { Injectable } from '@angular/core';
import { PdfService } from '../pdf.service';

export interface StockItemWithQuantity {
  id?: number;
  code?: string;
  name?: string;
  stockInHand?: number;
  countedQuantity?: number | null;
  isModified?: boolean;
}

export interface StockTakeExportOptions {
  customTitle?: string;
  includeInstructions?: boolean;
  includeSignatures?: boolean;
  paperSize?: 'A4' | 'A3' | 'Letter';
  orientation?: 'portrait' | 'landscape';
}

@Injectable({
  providedIn: 'root'
})
export class StockTakeExportService {

  constructor(private pdfService: PdfService) {}

  /**
   * Export stock take counting form as PDF
   */
  exportStockTakeForm(
    items: StockItemWithQuantity[],
    stockTakeName: string,
    categoryName?: string,
    options: StockTakeExportOptions = {}
  ): void {
    if (items.length === 0) {
      console.warn('No items to export');
      return;
    }

    const html = this.generateStockTakeFormHtml(items, stockTakeName, categoryName, options);
    const filename = this.getExportFilename(stockTakeName, categoryName);

    this.pdfService.downloadPdf(
      html,
      filename,
      options.paperSize || 'A4',
      options.orientation || 'portrait'
    );
  }

  /**
   * Generate HTML content for stock take counting form
   */
  private generateStockTakeFormHtml(
    items: StockItemWithQuantity[],
    stockTakeName: string,
    categoryName?: string,
    options: StockTakeExportOptions = {}
  ): string {
    const title = options.customTitle || stockTakeName || 'Stock Take Form';
    const category = categoryName || 'All Items';
    const currentDate = new Date().toLocaleDateString();
    const currentTime = new Date().toLocaleTimeString();

    const tableRows = items.map((item, index) => `
      <tr class="${index % 2 === 0 ? 'row-even' : 'row-odd'}">
        <td class="item-code">${this.escapeHtml(item.code || 'N/A')}</td>
        <td class="item-name">${this.escapeHtml(item.name || 'N/A')}</td>
        <td class="current-stock">${item.stockInHand || 0}</td>
        <td class="counted-qty"></td>
        <td class="variance"></td>
        <td class="notes"></td>
      </tr>
    `).join('');

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>${title}</title>
        <style>
          ${this.getStockTakeFormStyles()}
        </style>
      </head>
      <body>
        <div class="container">
          ${this.generateHeader(title, category, currentDate, currentTime, items.length)}
          ${options.includeInstructions !== false ? this.generateInstructions() : ''}
          ${this.generateItemsTable(tableRows)}
          ${options.includeSignatures !== false ? this.generateSignatures() : ''}
          ${this.generateFooter(currentDate, currentTime)}
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generate PDF header section
   */
  private generateHeader(
    title: string,
    category: string,
    currentDate: string,
    currentTime: string,
    itemCount: number
  ): string {
    return `
      <table class="header-table">
        <tr>
          <td class="header-left">
            <h1 class="title">${title}</h1>
            <p class="subtitle">Category: ${category}</p>
          </td>
          <td class="header-right">
            <table class="header-info">
              <tr>
                <td class="info-label">Date:</td>
                <td class="info-value">${currentDate}</td>
              </tr>
              <tr>
                <td class="info-label">Time:</td>
                <td class="info-value">${currentTime}</td>
              </tr>
              <tr>
                <td class="info-label">Total Items:</td>
                <td class="info-value">${itemCount}</td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    `;
  }

  /**
   * Generate instructions section
   */
  private generateInstructions(): string {
    return `
      <div class="instructions">
        <h3>Instructions:</h3>
        <ol>
          <li>Count the physical quantity for each item in the storeroom</li>
          <li>Enter the counted quantity in the "Counted Qty" column</li>
          <li>Calculate variance (Counted - Current Stock) if needed</li>
          <li>Add any notes about damaged, missing, or additional items found</li>
          <li>Return this form to be entered into the system</li>
        </ol>
      </div>
    `;
  }

  /**
   * Generate items table
   */
  private generateItemsTable(tableRows: string): string {
    return `
      <table class="items-table">
        <thead>
          <tr>
            <th>Item Code</th>
            <th>Item Name</th>
            <th>Current Stock</th>
            <th>Counted Qty</th>
            <th>Variance</th>
            <th>Notes</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows}
        </tbody>
      </table>
    `;
  }

  /**
   * Generate signature section
   */
  private generateSignatures(): string {
    return `
      <div class="signatures">
        <div class="signature-block">
          <p><strong>Counted by:</strong></p>
          <div class="signature-line">
            <span>Name: </span>
            <span>Signature: </span>
            <span>Date: </span>
          </div>
        </div>
        <div class="signature-block">
          <p><strong>Verified by:</strong></p>
          <div class="signature-line">
            <span>Name: </span>
            <span>Signature: </span>
            <span>Date: </span>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Generate footer section
   */
  private generateFooter(currentDate: string, currentTime: string): string {
    return `
      <div class="footer">
        <p>Generated by Lodgistics Asset Management System on ${currentDate} at ${currentTime}</p>
      </div>
    `;
  }

  /**
   * CSS styles for stock take form PDF
   */
  private getStockTakeFormStyles(): string {
    return `
      body {
        font-family: 'Arial', sans-serif;
        font-size: 11px;
        margin: 0;
        padding: 20px;
        color: #000;
        line-height: 1.4;
      }

      .container {
        max-width: 100%;
      }

      /* Header */
      .header-table {
        width: 100%;
        margin-bottom: 20px;
        border-collapse: collapse;
      }

      .header-left {
        width: 60%;
        vertical-align: top;
      }

      .header-right {
        width: 40%;
        vertical-align: top;
        text-align: right;
      }

      .title {
        font-size: 20px;
        font-weight: bold;
        margin: 0 0 5px 0;
        color: #2c3e50;
      }

      .subtitle {
        font-size: 14px;
        color: #7f8c8d;
        margin: 0;
      }

      .header-info {
        font-size: 11px;
        border-collapse: collapse;
      }

      .header-info td {
        padding: 2px 5px;
        text-align: left;
      }

      .info-label {
        font-weight: bold;
        width: 80px;
      }

      /* Instructions */
      .instructions {
        background-color: #f8f9fa;
        border: 1px solid #dee2e6;
        border-radius: 4px;
        padding: 15px;
        margin-bottom: 20px;
      }

      .instructions h3 {
        margin: 0 0 10px 0;
        color: #495057;
        font-size: 14px;
      }

      .instructions ol {
        margin: 0;
        padding-left: 20px;
      }

      .instructions li {
        margin-bottom: 5px;
        color: #6c757d;
      }

      /* Items Table */
      .items-table {
        width: 100%;
        border-collapse: collapse;
        margin-bottom: 30px;
        border: 2px solid #000;
      }

      .items-table th {
        background-color: #34495e;
        color: white;
        font-weight: bold;
        padding: 10px 6px;
        text-align: center;
        border: 1px solid #000;
        font-size: 10px;
      }

      .items-table td {
        padding: 12px 6px;
        border: 1px solid #666;
        font-size: 9px;
        vertical-align: middle;
        min-height: 25px;
      }

      .row-even {
        background-color: #ffffff;
      }

      .row-odd {
        background-color: #f8f9fa;
      }

      .item-code {
        font-weight: bold;
        width: 12%;
      }

      .item-name {
        width: 30%;
      }

      .current-stock {
        text-align: center;
        width: 12%;
        font-weight: bold;
      }

      .counted-qty {
        text-align: center;
        width: 12%;
        font-weight: bold;
        background-color: #fff3cd !important;
      }

      .variance {
        text-align: center;
        width: 12%;
        background-color: #d4edda !important;
      }

      .notes {
        width: 22%;
      }

      /* Signatures */
      .signatures {
        margin: 30px 0;
        display: flex;
        justify-content: space-between;
      }

      .signature-block {
        width: 45%;
        border: 1px solid #666;
        padding: 15px;
        background-color: #f8f9fa;
      }

      .signature-block p {
        margin: 0 0 10px 0;
        font-weight: bold;
        color: #2c3e50;
      }

      .signature-line {
        display: flex;
        flex-direction: column;
        gap: 20px;
      }

      .signature-line span {
        border-bottom: 1px solid #666;
        padding-bottom: 8px;
        padding-top: 5px;
        font-size: 10px;
        min-height: 20px;
      }

      /* Footer */
      .footer {
        margin-top: 30px;
        padding-top: 15px;
        border-top: 1px solid #dee2e6;
        text-align: center;
        font-size: 9px;
        color: #6c757d;
      }

      /* Print optimizations */
      @media print {
        body { margin: 0; }
        .container { max-width: none; }
      }
    `;
  }

  /**
   * Generate filename for PDF export
   */
  private getExportFilename(stockTakeName: string, categoryName?: string): string {
    const cleanStockTakeName = stockTakeName.replace(/[^a-zA-Z0-9\s-]/g, '').replace(/\s+/g, '_');
    const cleanCategoryName = categoryName?.replace(/[^a-zA-Z0-9\s-]/g, '').replace(/\s+/g, '_') || 'All_Items';
    const dateStr = new Date().toISOString().slice(0, 10);

    return `${cleanStockTakeName || 'Stock_Take'}_${cleanCategoryName}_${dateStr}.pdf`;
  }

  /**
   * Escape HTML special characters
   */
  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}
