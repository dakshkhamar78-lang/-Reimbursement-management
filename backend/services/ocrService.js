import Tesseract from 'tesseract.js';
import fs from 'fs';

class OCRService {
  constructor() {
    this.worker = null;
  }

  // Initialize Tesseract worker
  async initializeWorker() {
    if (!this.worker) {
      this.worker = await Tesseract.createWorker('eng');
    }
    return this.worker;
  }

  // Process receipt image and extract data
  async processReceipt(imagePath) {
    try {
      const worker = await this.initializeWorker();
      
      // Recognize text from image
      const { data: { text, confidence } } = await worker.recognize(imagePath);
      
      // Parse the extracted text
      const parsedData = this.parseReceiptText(text);
      
      // Add raw text and confidence
      parsedData.rawText = text;
      parsedData.confidence = confidence;
      
      console.log('OCR Processing Complete:', {
        merchant: parsedData.merchant,
        date: parsedData.date,
        total: parsedData.total,
        confidence,
      });
      
      return parsedData;
    } catch (error) {
      console.error('OCR processing error:', error.message);
      throw new Error('Failed to process receipt image');
    }
  }

  // Parse receipt text to extract structured data
  parseReceiptText(text) {
    const lines = text.split('\n').filter(line => line.trim().length > 0);
    
    // Extract merchant name (typically first 1-2 lines)
    const merchant = this.extractMerchant(lines);
    
    // Extract date
    const date = this.extractDate(text);
    
    // Extract total amount
    const total = this.extractTotal(text);
    
    // Extract line items (if present)
    const items = this.extractLineItems(lines);
    
    return {
      merchant,
      date,
      total,
      items,
    };
  }

  // Extract merchant name
  extractMerchant(lines) {
    // Usually the first non-empty line
    if (lines.length > 0) {
      return lines[0].trim().substring(0, 50); // Limit length
    }
    return 'Unknown Merchant';
  }

  // Extract date from text
  extractDate(text) {
    // Common date patterns
    const datePatterns = [
      /\d{1,2}\/\d{1,2}\/\d{2,4}/, // MM/DD/YYYY or DD/MM/YYYY
      /\d{4}-\d{2}-\d{2}/, // YYYY-MM-DD
      /\d{2}-\d{2}-\d{4}/, // DD-MM-YYYY
      /(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2},?\s+\d{2,4}/i, // Month DD, YYYY
    ];

    for (const pattern of datePatterns) {
      const match = text.match(pattern);
      if (match) {
        const dateStr = match[0];
        const parsedDate = new Date(dateStr);
        if (!isNaN(parsedDate.getTime())) {
          return parsedDate;
        }
      }
    }

    return new Date(); // Default to current date
  }

  // Extract total amount from text
  extractTotal(text) {
    // Look for currency symbols followed by numbers
    const currencyPatterns = [
      /\$[\d,]+\.?\d*/g, // USD
      /€[\d,]+\.?\d*/g, // EUR
      /£[\d,]+\.?\d*/g, // GBP
      /¥[\d,]+\.?\d*/g, // JPY
      /[\d,]+\.?\d*\s*(USD|EUR|GBP|JPY)/gi, // Currency code after number
    ];

    const amounts = [];

    for (const pattern of currencyPatterns) {
      const matches = text.match(pattern);
      if (matches) {
        matches.forEach(match => {
          // Remove currency symbols and commas
          const amountStr = match.replace(/[$€£¥,\s]/g, '');
          const amount = parseFloat(amountStr);
          if (!isNaN(amount) && amount > 0) {
            amounts.push(amount);
          }
        });
      }
    }

    // Also look for "Total" followed by amount
    const totalPattern = /(?:total|amount|balance)[:\s]*\$?([\d,]+\.?\d*)/gi;
    const totalMatches = text.match(totalPattern);
    if (totalMatches) {
      totalMatches.forEach(match => {
        const amountStr = match.replace(/[^\d.]/g, '');
        const amount = parseFloat(amountStr);
        if (!isNaN(amount) && amount > 0) {
          amounts.push(amount);
        }
      });
    }

    // Return the largest amount (likely the total)
    if (amounts.length > 0) {
      return Math.max(...amounts);
    }

    return 0;
  }

  // Extract line items
  extractLineItems(lines) {
    const items = [];
    const itemPattern = /^(.+?)\s+[\$€£¥]?([\d,]+\.?\d{2})$/;

    for (const line of lines) {
      const match = line.match(itemPattern);
      if (match) {
        items.push({
          description: match[1].trim(),
          amount: parseFloat(match[2].replace(/,/g, '')),
        });
      }
    }

    return items.slice(0, 10); // Limit to 10 items
  }

  // Terminate worker (cleanup)
  async terminate() {
    if (this.worker) {
      await this.worker.terminate();
      this.worker = null;
    }
  }
}

export default new OCRService();
