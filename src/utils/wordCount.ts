import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorkerUrl from 'pdfjs-dist/build/pdf.worker.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorkerUrl;

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;

  // Remove leading hash symbols from each line
  const cleaned = trimmed.replace(/^#+\s*/gm, '');

  // Match word tokens: letters/digits with internal hyphens/apostrophes
  const words = cleaned.match(/[\p{L}\d]+(?:[-'][\p{L}\d]+)*/gu);

  if (!words) return 0;

  // Keep only tokens that are a, I, or have at least 2 characters
  const validWords = words.filter(w => w.length >= 2 || w === 'a' || w === 'I');

  return validWords.length;
}

/**
 * Clean typical OCR noise from raw Tesseract output.
 * - Removes brackets, parentheses, etc.
 * - Deletes tokens that contain characters other than letters, digits, hyphens, apostrophes.
 * - Removes isolated single characters.
 * - Normalises whitespace.
 */
export function cleanOCRText(raw: string): string {
  return raw
    .replace(/[\[\](){}<>]/g, ' ')
    // Remove any character that isn't a letter, digit, space, hyphen, or apostrophe
    .replace(/[^\p{L}\d\s'-]/gu, ' ')
    // Drop isolated single letters (but keep 'a' and 'I' handled later in countWords)
    .replace(/\b\w{1}\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function extractTextFromFile(
  file: File
): Promise<{ text: string; isScanned: boolean }> {
  const ext = file.name.split('.').pop()?.toLowerCase();

  // Plain text
  if (ext === 'txt') {
    return { text: await file.text(), isScanned: false };
  }

  // Word documents
  if (ext === 'docx') {
    const mammoth = await import('mammoth');
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return { text: result.value, isScanned: false };
  }

  // PDF (digital or scanned)
  if (ext === 'pdf') {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';

    // 1. Try to extract digital text
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const strings = content.items.map((item: any) => item.str);
      fullText += strings.join(' ') + '\n';
    }

    const trimmed = fullText.trim();
    if (trimmed) {
      return { text: trimmed, isScanned: false };
    }

    // 2. No digital text → OCR, then clean the result automatically
    try {
      const ocrText = await performPDFOCR(pdf);
      return { text: cleanOCRText(ocrText), isScanned: true };   // <- cleaning applied
    } catch (ocrErr) {
      console.error('OCR failed for PDF:', ocrErr);
      return { text: '', isScanned: true };
    }
  }

  // Image files – OCR + automatic cleaning
  if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'tiff', 'tif'].includes(ext || '')) {
    try {
      const ocrText = await performImageOCR(file);
      return { text: cleanOCRText(ocrText), isScanned: false };  // <- cleaning applied
    } catch (ocrErr) {
      console.error('OCR failed for image:', ocrErr);
      return { text: '', isScanned: false };
    }
  }

  // Unsupported format
  return { text: '', isScanned: false };
}

async function performPDFOCR(pdf: pdfjsLib.PDFDocumentProxy): Promise<string> {
  const { createWorker } = await import('tesseract.js');
  const worker = await createWorker('eng+fra');

  let fullText = '';

  try {
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 2 });

      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext('2d')!;

      await page.render({ canvasContext: ctx, viewport }).promise;

      const imageDataUrl = canvas.toDataURL('image/png');
      const { data: { text } } = await worker.recognize(imageDataUrl);
      fullText += text + '\n';
    }
  } finally {
    await worker.terminate();
  }

  return fullText.trim();
}

async function performImageOCR(file: File): Promise<string> {
  const { createWorker } = await import('tesseract.js');
  const worker = await createWorker('eng+fra');

  try {
    const imageUrl = URL.createObjectURL(file);
    const { data: { text } } = await worker.recognize(imageUrl);
    URL.revokeObjectURL(imageUrl);
    return text;
  } finally {
    await worker.terminate();
  }
}