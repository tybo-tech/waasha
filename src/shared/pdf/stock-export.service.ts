// services/pdf/stock-export.service.ts - Stock Item PDF Export Service

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface StockTransaction {
  id: number;
  transactionType: string;
  quantity: number;
  transactionDate: string;
  status: string;
  requested_by: string;
  location_id: number;
  reason_id: number;
  condition_id?: number;
  supplier_id?: number;
}

export interface StockItem {
  id: number;
  code: string;
  name: string;
  categoryName?: string;
  stockType?: string;
  statusName?: string;
  description?: string;
  size?: string;
  stockInHand: number;
  unit_cost: number;
  minimum_stock_alert?: number;
  reorder_level?: number;
  max_stock_level?: number;
  supplier_id?: number;
  serial_number?: string;
  createdDate?: string;
  lastUpdatedDate?: string;
  lastUpdatedBy?: string;
  transactions?: StockTransaction[];
}

export interface StockExportOptions {
  customTitle?: string;
  paperSize?: 'A4' | 'A3' | 'Letter';
  orientation?: 'portrait' | 'landscape';
}

@Injectable({
  providedIn: 'root'
})
export class StockExportService {
  private readonly PDF_ENDPOINT = 'https://docs.tybo.co.za/pdf.php';

  constructor(private http: HttpClient) {}

  /**
   * Export stock item as PDF
   */
  exportStockItemPdf(
    stockItem: StockItem,
    options: StockExportOptions = {}
  ): Observable<void> {
    console.log(`Exporting PDF for stock item: ${stockItem.code}`);
    const html = this.generateStockItemHtml(stockItem, options);
    return this.generatePdf(html, options).pipe(
      map(blob => this.downloadPdf(blob, this.getFileName(stockItem, options)))
    );
  }

  /**
   * Generate HTML content for stock item PDF
   */
  private generateStockItemHtml(
    stockItem: StockItem,
    options: StockExportOptions
  ): string {
    const title = options.customTitle || `Stock Item: ${stockItem.name}`;
    const reportDate = new Date().toLocaleDateString();
    const reportTime = new Date().toLocaleTimeString();

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>${title}</title>
        <style>
          ${this.getStockExportStyles()}
        </style>
      </head>
      <body>
        <div class="container">
          ${this.generateHeader(stockItem, reportDate, reportTime)}
          ${this.generateBasicInfoSection(stockItem)}
          ${this.generateStockInfoSection(stockItem)}
          ${this.generateAdditionalDetailsSection(stockItem)}
          ${this.generateTransactionsSection(stockItem)}
          ${this.generateFooter(reportDate, reportTime)}
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generate PDF header
   */
  private generateHeader(
    stockItem: StockItem,
    reportDate: string,
    reportTime: string
  ): string {
    const totalValue = (stockItem.stockInHand * stockItem.unit_cost).toFixed(2);

    return `
      <table class="header-table">
        <tr>
          <td class="header-left">
            <h1 class="report-title">${this.escapeHtml(stockItem.name)}</h1>
            <p class="report-subtitle">Stock Item Details Report</p>
            <p class="item-code">SKU Code: <strong>${this.escapeHtml(stockItem.code)}</strong></p>
          </td>
          <td class="header-right">
            <table class="header-info">
              <tr>
                <td class="info-label">Generated:</td>
                <td class="info-value">${reportDate} ${reportTime}</td>
              </tr>
              <tr>
                <td class="info-label">Current Stock:</td>
                <td class="info-value-highlight">${stockItem.stockInHand} units</td>
              </tr>
              <tr>
                <td class="info-label">Total Value:</td>
                <td class="info-value-highlight">R${totalValue}</td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    `;
  }

  /**
   * Generate basic information section
   */
  private generateBasicInfoSection(stockItem: StockItem): string {
    return `
      <table class="section-table">
        <tr class="section-header">
          <td colspan="2">Basic Information</td>
        </tr>
        <tr class="row-even">
          <td class="label">Item Name</td>
          <td>${this.escapeHtml(stockItem.name || 'N/A')}</td>
        </tr>
        <tr class="row-odd">
          <td class="label">SKU Code</td>
          <td>${this.escapeHtml(stockItem.code || 'N/A')}</td>
        </tr>
        <tr class="row-even">
          <td class="label">Category</td>
          <td>${this.escapeHtml(stockItem.categoryName || 'N/A')}</td>
        </tr>
        <tr class="row-odd">
          <td class="label">Stock Type</td>
          <td>${this.escapeHtml(stockItem.stockType || 'N/A')}</td>
        </tr>
        <tr class="row-even">
          <td class="label">Status</td>
          <td>
            <span class="status-badge status-${this.getStatusClass(stockItem.statusName)}">
              ${this.escapeHtml(stockItem.statusName || 'Unknown')}
            </span>
          </td>
        </tr>
        <tr class="row-odd">
          <td class="label">Size</td>
          <td>${this.escapeHtml(stockItem.size || 'N/A')}</td>
        </tr>
        <tr class="row-even">
          <td class="label">Description</td>
          <td>${this.escapeHtml(stockItem.description || 'N/A')}</td>
        </tr>
      </table>
    `;
  }

  /**
   * Generate stock information section
   */
  private generateStockInfoSection(stockItem: StockItem): string {
    const totalValue = (stockItem.stockInHand * stockItem.unit_cost).toFixed(2);
    const isLowStock = stockItem.stockInHand <= (stockItem.minimum_stock_alert || 0);

    return `
      <table class="section-table">
        <tr class="section-header">
          <td colspan="2">Stock Information</td>
        </tr>
        <tr class="row-even">
          <td class="label">Current Stock in Hand</td>
          <td class="value-numeric ${isLowStock ? 'low-stock' : 'good-stock'}">
            ${stockItem.stockInHand} units
          </td>
        </tr>
        <tr class="row-odd">
          <td class="label">Unit Cost</td>
          <td class="value-numeric">R${stockItem.unit_cost.toFixed(2)}</td>
        </tr>
        <tr class="row-even">
          <td class="label">Total Value</td>
          <td class="value-numeric value-highlight">R${totalValue}</td>
        </tr>
        <tr class="row-odd">
          <td class="label">Minimum Alert Level</td>
          <td class="value-numeric">${stockItem.minimum_stock_alert || 'Not set'}</td>
        </tr>
        <tr class="row-even">
          <td class="label">Reorder Level</td>
          <td class="value-numeric">${stockItem.reorder_level || 'Not set'}</td>
        </tr>
        <tr class="row-odd">
          <td class="label">Maximum Stock Level</td>
          <td class="value-numeric">${stockItem.max_stock_level || 'Not set'}</td>
        </tr>
      </table>
    `;
  }

  /**
   * Generate additional details section
   */
  private generateAdditionalDetailsSection(stockItem: StockItem): string {
    return `
      <table class="section-table">
        <tr class="section-header">
          <td colspan="2">Additional Details</td>
        </tr>
        <tr class="row-even">
          <td class="label">Supplier ID</td>
          <td>${stockItem.supplier_id || 'Not assigned'}</td>
        </tr>
        <tr class="row-odd">
          <td class="label">Serial Number</td>
          <td>${stockItem.serial_number || 'Not assigned'}</td>
        </tr>
        <tr class="row-even">
          <td class="label">Created Date</td>
          <td>${this.formatDate(stockItem.createdDate)}</td>
        </tr>
        <tr class="row-odd">
          <td class="label">Last Updated</td>
          <td>${this.formatDate(stockItem.lastUpdatedDate)}</td>
        </tr>
        <tr class="row-even">
          <td class="label">Last Updated By</td>
          <td>${this.escapeHtml(stockItem.lastUpdatedBy || 'N/A')}</td>
        </tr>
      </table>
    `;
  }

  /**
   * Generate transactions section
   */
  private generateTransactionsSection(stockItem: StockItem): string {
    const transactions = stockItem.transactions || [];

    if (transactions.length === 0) {
      return `
        <table class="section-table">
          <tr class="section-header">
            <td colspan="7">Transaction History</td>
          </tr>
          <tr>
            <td class="no-data" colspan="7">No transactions recorded yet</td>
          </tr>
        </table>
      `;
    }

    const transactionRows = transactions.map((tx, index) => `
      <tr class="${index % 2 === 0 ? 'row-even' : 'row-odd'}">
        <td>${this.formatDate(tx.transactionDate)}</td>
        <td>
          <span class="transaction-badge transaction-${tx.transactionType.toLowerCase()}">
            ${this.escapeHtml(tx.transactionType)}
          </span>
        </td>
        <td class="value-numeric">${this.getQuantityDisplay(tx.transactionType, tx.quantity)}</td>
        <td>
          <span class="status-badge status-${tx.status.toLowerCase()}">
            ${this.escapeHtml(tx.status)}
          </span>
        </td>
        <td>${this.escapeHtml(tx.requested_by || 'N/A')}</td>
        <td>${tx.location_id || 'N/A'}</td>
        <td>${tx.supplier_id || 'N/A'}</td>
      </tr>
    `).join('');

    return `
      <table class="transactions-table">
        <tr class="section-header">
          <td colspan="7">Transaction History (${transactions.length} transactions)</td>
        </tr>
        <thead>
          <tr>
            <th>Date</th>
            <th>Type</th>
            <th>Quantity</th>
            <th>Status</th>
            <th>Requested By</th>
            <th>Location</th>
            <th>Supplier</th>
          </tr>
        </thead>
        <tbody>
          ${transactionRows}
        </tbody>
      </table>
    `;
  }

  /**
   * Generate footer
   */
  private generateFooter(reportDate: string, reportTime: string): string {
    return `
      <table class="footer-table">
        <tr>
          <td class="footer-content">
            <p class="footer-text">Generated on ${reportDate} at ${reportTime} | Stock Management System</p>
            <p class="footer-note">This report contains current stock information and transaction history.</p>
          </td>
        </tr>
      </table>
    `;
  }

  /**
   * Get status CSS class
   */
  private getStatusClass(statusName: string | null | undefined): string {
    if (!statusName) return 'unknown';
    const status = statusName.toLowerCase();
    if (status.includes('active') || status.includes('available')) return 'active';
    if (status.includes('inactive') || status.includes('discontinued')) return 'inactive';
    return 'other';
  }

  /**
   * Format date
   */
  private formatDate(dateString: string | null | undefined): string {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-ZA', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  }

  /**
   * Get quantity display with sign
   */
  private getQuantityDisplay(transactionType: string, quantity: number): string {
    const sign = transactionType?.toLowerCase() === 'restock' ? '+' : '-';
    return `${sign}${quantity || 0}`;
  }

  /**
   * Escape HTML special characters
   */
  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * CSS styles for stock item PDF
   */
  private getStockExportStyles(): string {
    return `
      body {
        font-family: Arial, sans-serif;
        font-size: 10px;
        margin: 0;
        padding: 20px;
        color: #1f2937;
        line-height: 1.5;
      }

      .container {
        max-width: 100%;
      }

      table {
        width: 100%;
        border-collapse: collapse;
        margin-bottom: 20px;
      }

      /* Header Section */
      .header-table {
        margin-bottom: 25px;
        border-bottom: 3px solid #0f766e;
        padding-bottom: 15px;
      }

      .header-table td {
        padding: 10px;
        vertical-align: top;
      }

      .header-left {
        width: 50%;
      }

      .header-right {
        width: 50%;
        text-align: right;
      }

      .report-title {
        font-size: 20px;
        font-weight: bold;
        color: #0f766e;
        margin: 0 0 5px 0;
      }

      .report-subtitle {
        font-size: 12px;
        color: #666;
        margin: 0 0 8px 0;
      }

      .item-code {
        font-size: 9px;
        color: #555;
        margin: 0;
      }

      .header-info {
        font-size: 9px;
        text-align: right;
      }

      .header-info tr {
        margin-bottom: 5px;
      }

      .info-label {
        font-weight: normal;
        padding-right: 10px;
        color: #666;
        text-align: right;
      }

      .info-value {
        font-weight: normal;
        text-align: right;
      }

      .info-value-highlight {
        font-weight: bold;
        color: #0f766e;
        text-align: right;
      }

      /* Section Table Styles */
      .section-table {
        border: 1px solid #d1d5db;
        margin-bottom: 20px;
      }

      .section-header {
        background-color: #0f766e;
        color: white;
        font-weight: bold;
      }

      .section-header td {
        padding: 10px;
        font-size: 11px;
      }

      .section-table td {
        padding: 8px 10px;
        border: 1px solid #e5e7eb;
        font-size: 9px;
      }

      .section-table .label {
        background-color: #f3f4f6;
        font-weight: bold;
        width: 30%;
        color: #374151;
      }

      .section-table .row-even {
        background-color: #ffffff;
      }

      .section-table .row-odd {
        background-color: #f9fafb;
      }

      .value-numeric {
        text-align: right;
        font-family: 'Courier New', monospace;
      }

      .value-highlight {
        color: #0f766e;
        font-weight: bold;
      }

      .low-stock {
        color: #dc2626;
        font-weight: bold;
      }

      .good-stock {
        color: #059669;
      }

      /* Status Badges */
      .status-badge, .transaction-badge {
        padding: 2px 6px;
        font-size: 8px;
        font-weight: bold;
        border-radius: 3px;
        display: inline-block;
      }

      .status-active {
        background-color: #d1fae5;
        color: #065f46;
      }

      .status-inactive {
        background-color: #fee2e2;
        color: #7f1d1d;
      }

      .status-completed {
        background-color: #d1fae5;
        color: #065f46;
      }

      .status-pending {
        background-color: #fef3c7;
        color: #78350f;
      }

      .transaction-restock {
        background-color: #d1fae5;
        color: #065f46;
      }

      .transaction-usage {
        background-color: #fef08a;
        color: #78350f;
      }

      .transaction-adjustment {
        background-color: #dbeafe;
        color: #0c2d6b;
      }

      .transaction-transfer {
        background-color: #e9d5ff;
        color: #581c87;
      }

      .status-other {
        background-color: #f0f0f0;
        color: #374151;
      }

      /* Transactions Table */
      .transactions-table {
        border: 1px solid #d1d5db;
      }

      .transactions-table th {
        background-color: #0f766e;
        color: white;
        font-weight: bold;
        padding: 8px;
        border: 1px solid #0a5a52;
        text-align: left;
        font-size: 9px;
      }

      .transactions-table td {
        padding: 6px 8px;
        border: 1px solid #e5e7eb;
        font-size: 8px;
      }

      .transactions-table .row-even {
        background-color: #ffffff;
      }

      .transactions-table .row-odd {
        background-color: #f9fafb;
      }

      .no-data {
        text-align: center;
        padding: 15px;
        color: #9ca3af;
        font-style: italic;
      }

      /* Footer */
      .footer-table {
        margin-top: 25px;
        border-top: 2px solid #d1d5db;
      }

      .footer-content {
        padding: 15px 0;
        text-align: center;
      }

      .footer-text {
        font-size: 9px;
        color: #666;
        margin: 0;
      }

      .footer-note {
        font-size: 8px;
        color: #999;
        margin: 5px 0 0 0;
        font-style: italic;
      }
    `;
  }

  /**
   * Get filename for PDF
   */
  private getFileName(stockItem: StockItem, options: StockExportOptions): string {
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const baseName = stockItem.code?.replace(/[^a-zA-Z0-9]/g, '_') || 'Stock_Item';
    return `${baseName}_${timestamp}.pdf`;
  }

  /**
   * Generate PDF from HTML
   */
  private generatePdf(html: string, options: StockExportOptions): Observable<Blob> {
    const payload = {
      html: html,
      paper_size: options.paperSize || 'A4',
      orientation: options.orientation || 'portrait',
      download: true
    };

    console.log('PDF generation payload:', { paperSize: payload.paper_size, orientation: payload.orientation });
    console.log('HTML content length:', html.length);

    return this.http.post(this.PDF_ENDPOINT, payload, {
      responseType: 'blob'
    });
  }

  /**
   * Download PDF blob
   */
  private downloadPdf(blob: Blob, filename: string): void {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }
}
