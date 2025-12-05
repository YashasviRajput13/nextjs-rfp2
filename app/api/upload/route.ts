import { NextResponse } from "next/server";
import pdf from "pdf-extraction";

// Ensure this handler runs in the Node.js runtime so pdf-extraction works.
export const runtime = "nodejs";


const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export async function POST(req: Request) {
  try {
    const data = await req.formData();
    const file = data.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "No file uploaded" },
        { status: 400 }
      );
    }

    // Validate file type
    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "Invalid file type. Please upload a PDF file." },
        { status: 400 }
      );
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          error: `File size exceeds ${MAX_FILE_SIZE / 1024 / 1024}MB limit`,
        },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const buffer = Buffer.from(await file.arrayBuffer());

    // Basic PDF validation - check if it starts with PDF header
    const pdfHeader = buffer.slice(0, 4).toString();
    if (pdfHeader !== "%PDF") {
      return NextResponse.json(
        { error: "Invalid PDF file format. The file does not appear to be a valid PDF." },
        { status: 400 }
      );
    }

    // Extract text using pdf-extraction
    let parsed;
    try {
      parsed = await pdf(buffer);
    } catch (parseError: any) {
      // Handle specific PDF parsing errors
      const errorMessage = parseError?.message || String(parseError);
      
      if (errorMessage.includes("XRef") || errorMessage.includes("xref")) {
        return NextResponse.json(
          { 
            error: "PDF parsing error: The PDF file appears to be corrupted or has an invalid structure. Please try a different PDF file or recreate the PDF." 
          },
          { status: 400 }
        );
      }
      
      if (errorMessage.includes("Invalid PDF") || errorMessage.includes("bad")) {
        return NextResponse.json(
          { 
            error: "Invalid PDF file: The file structure is corrupted or invalid. Please ensure the PDF is not password-protected and try again." 
          },
          { status: 400 }
        );
      }
      
      // Re-throw to be caught by outer catch
      throw parseError;
    }

    // Validate that we got some result
    if (!parsed) {
      return NextResponse.json(
        { error: "Failed to extract content from PDF. The file may be empty or corrupted." },
        { status: 400 }
      );
    }

    // Return text and metadata (pdf-extraction may have different structure)
    return NextResponse.json({
      text: parsed.text || "No readable text found.",
      metadata: {
        pages: parsed.pages || parsed.numpages || undefined,
        info: parsed.info || parsed.metadata || {},
      },
    });
  } catch (error: any) {
    console.error("PDF Parse Error:", error);
    
    // Provide more specific error messages
    if (error instanceof Error) {
      console.error("Error details:", error.message, error.stack);
      
      const errorMessage = error.message.toLowerCase();
      
      // Handle XRef errors
      if (errorMessage.includes("xref") || errorMessage.includes("bad xref")) {
        return NextResponse.json(
          { 
            error: "PDF parsing error: The PDF file has a corrupted cross-reference table. This usually means the PDF is damaged. Please try a different PDF file." 
          },
          { status: 400 }
        );
      }
      
      // Handle other PDF-related errors
      if (errorMessage.includes("invalid pdf") || errorMessage.includes("corrupted")) {
        return NextResponse.json(
          { error: "Invalid or corrupted PDF file. Please ensure the file is not password-protected and is a valid PDF document." },
          { status: 400 }
        );
      }
      
      // Handle password-protected PDFs
      if (errorMessage.includes("password") || errorMessage.includes("encrypted")) {
        return NextResponse.json(
          { error: "This PDF file is password-protected. Please remove the password and try again." },
          { status: 400 }
        );
      }
      
      // Generic error with message
      return NextResponse.json(
        { error: `Failed to process PDF: ${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: "Failed to process PDF. Please ensure the file is a valid, non-password-protected PDF and try again." },
      { status: 500 }
    );
  }
}

