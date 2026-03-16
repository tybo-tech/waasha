# Stock Take Export Service

A dedicated service for generating PDF export forms for stock take operations.

## Purpose

This service creates professionally formatted PDF counting forms that can be printed and used by warehouse staff to manually count stock items. The completed forms can then be brought back for data entry into the system.

## Location

`/src/services/pdf/stocktake/stocktake-export.service.ts`

## Features

- **Professional PDF Forms**: Creates clean, printable forms with proper styling
- **Empty Fields**: Provides blank spaces for manual entry (no dashes or placeholders)
- **Flexible Options**: Configurable instructions, signatures, and paper sizes
- **Smart Filename Generation**: Automatically creates descriptive filenames
- **Category Support**: Works with filtered and unfiltered stock items

## Usage

### Basic Usage

```typescript
import { StockTakeExportService } from '../../../services/pdf/stocktake/stocktake-export.service';

constructor(private stockTakeExportService: StockTakeExportService) {}

exportStockTake() {
  const items = this.getStockItems(); // Your stock items
  const stockTakeName = 'My Stock Take';
  const categoryName = 'Electronics'; // Optional
  
  this.stockTakeExportService.exportStockTakeForm(
    items,
    stockTakeName,
    categoryName
  );
}
```

### Advanced Usage with Options

```typescript
this.stockTakeExportService.exportStockTakeForm(
  items,
  stockTakeName,
  categoryName,
  {
    customTitle: 'Custom Form Title',
    includeInstructions: true,
    includeSignatures: true,
    paperSize: 'A4',
    orientation: 'portrait'
  }
);
```

## Interface Definitions

### StockItemWithQuantity

```typescript
interface StockItemWithQuantity {
  id?: number;
  code?: string;
  name?: string;
  stockInHand?: number;
  countedQuantity?: number | null;
  isModified?: boolean;
}
```

### StockTakeExportOptions

```typescript
interface StockTakeExportOptions {
  customTitle?: string;
  includeInstructions?: boolean;
  includeSignatures?: boolean;
  paperSize?: 'A4' | 'A3' | 'Letter';
  orientation?: 'portrait' | 'landscape';
}
```

## PDF Form Sections

### 1. Header
- Stock take name/title
- Category information
- Generation date and time
- Total item count

### 2. Instructions (Optional)
- Step-by-step counting instructions
- Guidance for filling out the form
- Return instructions

### 3. Items Table
- **Item Code**: Pre-filled from system
- **Item Name**: Pre-filled from system
- **Current Stock**: Pre-filled quantity from system
- **Counted Qty**: Empty field for manual entry
- **Variance**: Empty field for manual calculation
- **Notes**: Empty field for observations

### 4. Signature Section (Optional)
- "Counted by" section with name, signature, and date fields
- "Verified by" section with name, signature, and date fields

### 5. Footer
- System information and generation timestamp

## Styling Features

- **Print-optimized**: Uses appropriate fonts and spacing for physical forms
- **Empty Fields**: No dashes or placeholders - completely blank for easy writing
- **Visual Hierarchy**: Clear headers and organized sections
- **Color Coding**: Highlighted columns for data entry areas
- **Professional Layout**: Bordered tables with proper spacing

## File Organization

```
/src/services/pdf/stocktake/
├── stocktake-export.service.ts    # Main export service
└── README.md                      # This documentation
```

## Dependencies

- `PdfService`: Base PDF generation service
- Angular's `@Injectable` decorator for dependency injection

## Error Handling

The service includes built-in validation:
- Checks for empty item arrays
- Validates required parameters
- Provides console warnings for invalid operations

## Example Output Filename

`Stock_Take_01-15-2025_1430_Electronics_2025-01-15.pdf`

Format: `{StockTakeName}_{CategoryName}_{Date}.pdf`

## Integration Notes

This service is designed to work seamlessly with:
- Stock take execution components
- Category filtering systems
- Stock item services
- PDF generation infrastructure

## Best Practices

1. **Always validate data** before calling the export function
2. **Use descriptive stock take names** for better file organization
3. **Include category information** when available for better context
4. **Test with different item counts** to ensure proper formatting
5. **Consider paper size** based on the number of items being exported
