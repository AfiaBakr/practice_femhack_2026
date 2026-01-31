'use strict';

/**
 * Smart CV Builder - PDF Exporter Module
 * PDF generation and download functionality
 */

import { CONFIG } from '../config.js';

/**
 * Export CV to PDF
 * @param {HTMLElement} element - Element to export
 * @param {Object} options - Export options
 * @returns {Promise<void>}
 */
export async function exportToPDF(element, options = {}) {
    const {
        filename = 'cv.pdf',
        pageSize = 'a4',
        margin = 10,
        quality = 2
    } = options;

    // Get page size configuration
    const pageSizeConfig = CONFIG.PAGE_SIZES.find(p => p.id === pageSize) || CONFIG.PAGE_SIZES[0];

    const pdfOptions = {
        margin: margin,
        filename: filename,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: {
            scale: quality,
            useCORS: true,
            logging: false,
            letterRendering: true
        },
        jsPDF: {
            unit: pageSizeConfig.unit === 'in' ? 'in' : 'mm',
            format: pageSize,
            orientation: 'portrait'
        }
    };

    try {
        // Use html2pdf library
        await html2pdf().set(pdfOptions).from(element).save();
        return { success: true };
    } catch (error) {
        console.error('PDF export failed:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Generate PDF blob without downloading
 * @param {HTMLElement} element - Element to export
 * @param {Object} options - Export options
 * @returns {Promise<Blob>}
 */
export async function generatePDFBlob(element, options = {}) {
    const {
        pageSize = 'a4',
        margin = 10,
        quality = 2
    } = options;

    const pageSizeConfig = CONFIG.PAGE_SIZES.find(p => p.id === pageSize) || CONFIG.PAGE_SIZES[0];

    const pdfOptions = {
        margin: margin,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: {
            scale: quality,
            useCORS: true,
            logging: false
        },
        jsPDF: {
            unit: pageSizeConfig.unit === 'in' ? 'in' : 'mm',
            format: pageSize,
            orientation: 'portrait'
        }
    };

    try {
        const blob = await html2pdf().set(pdfOptions).from(element).outputPdf('blob');
        return blob;
    } catch (error) {
        console.error('PDF generation failed:', error);
        throw error;
    }
}

/**
 * Print CV directly
 * @param {HTMLElement} element - Element to print
 */
export function printCV(element) {
    const printWindow = window.open('', '_blank');

    // Copy styles
    const styles = Array.from(document.styleSheets)
        .map(sheet => {
            try {
                return Array.from(sheet.cssRules)
                    .map(rule => rule.cssText)
                    .join('\n');
            } catch {
                return '';
            }
        })
        .join('\n');

    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Print CV</title>
            <style>
                ${styles}
                @media print {
                    body { margin: 0; padding: 0; }
                    .no-print { display: none !important; }
                }
            </style>
        </head>
        <body>
            ${element.outerHTML}
        </body>
        </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();

    printWindow.onload = () => {
        printWindow.print();
        printWindow.close();
    };
}

/**
 * Export CV data as JSON
 * @param {Object} cvData - CV data object
 * @param {string} filename - Output filename
 */
export function exportAsJSON(cvData, filename = 'cv-data.json') {
    const json = JSON.stringify(cvData, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    downloadBlob(blob, filename);
}

/**
 * Download blob as file
 * @param {Blob} blob - Blob to download
 * @param {string} filename - Output filename
 */
function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}
