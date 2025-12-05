declare module "pdf-extraction" {
  interface PDFResult {
    text: string;
    pages?: number;
    numpages?: number;
    info?: Record<string, any>;
    metadata?: Record<string, any>;
  }

  function pdf(buffer: Buffer): Promise<PDFResult>;
  export default pdf;
}

