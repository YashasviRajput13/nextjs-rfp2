"use client";

import { useState, useRef, DragEvent, useMemo, useEffect } from "react";
import Link from "next/link";
import Toast from "../components/Toast";

interface PDFMetadata {
  pages?: number;
  info?: {
    Title?: string;
    Author?: string;
    Subject?: string;
    Creator?: string;
    Producer?: string;
  };
}

interface UploadResult {
  text: string;
  metadata?: PDFMetadata;
}

interface ToastState {
  message: string;
  type: "success" | "error" | "info";
}

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<UploadResult | null>(null);
  const [error, setError] = useState<string>("");
  const [isDragging, setIsDragging] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [toast, setToast] = useState<ToastState | null>(null);
  const [showWordFrequency, setShowWordFrequency] = useState(false);
  const [fontSize, setFontSize] = useState(14);
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const printRef = useRef<HTMLDivElement>(null);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

  // Close export menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) {
        setShowExportMenu(false);
      }
    };

    if (showExportMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showExportMenu]);

  const validateFile = (file: File): string | null => {
    if (file.type !== "application/pdf") {
      return "Please upload a PDF file";
    }
    if (file.size > MAX_FILE_SIZE) {
      return `File size exceeds ${MAX_FILE_SIZE / 1024 / 1024}MB limit`;
    }
    return null;
  };

  const showToast = (message: string, type: "success" | "error" | "info" = "info") => {
    setToast({ message, type });
  };

  const handleFileSelect = (selectedFile: File) => {
    const validationError = validateFile(selectedFile);
    if (validationError) {
      setError(validationError);
      setFile(null);
      showToast(validationError, "error");
      return;
    }
    setError("");
    setFile(selectedFile);
    setResult(null);
    setSearchQuery("");
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      handleFileSelect(droppedFile);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setResult(null);
    setError("");
    setSearchQuery("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      
      if (!res.ok) {
        setError(data.error || "Failed to upload file");
        showToast(data.error || "Failed to upload file", "error");
        return;
      }

      setResult(data);
      showToast("PDF processed successfully!", "success");
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to upload file";
      setError(errorMessage);
      showToast(errorMessage, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (result?.text) {
      await navigator.clipboard.writeText(result.text);
      showToast("Text copied to clipboard!", "success");
    }
  };

  const handleDownload = (format: "txt" | "json" | "md" | "html" = "txt") => {
    if (!result?.text) return;
    const baseName = file?.name.replace(".pdf", "") || "extracted";

    if (format === "json") {
      const jsonData = {
        text: result.text,
        metadata: result.metadata,
        statistics: getStatistics(result.text),
        wordFrequency: getWordFrequency(result.text),
        extractedAt: new Date().toISOString(),
      };
      const blob = new Blob([JSON.stringify(jsonData, null, 2)], {
        type: "application/json",
      });
      downloadBlob(blob, `${baseName}_data.json`);
      showToast("Data exported as JSON!", "success");
    } else if (format === "md") {
      const markdown = `# ${result.metadata?.info?.Title || "Extracted Text"}\n\n` +
        `**Extracted from:** ${file?.name}\n` +
        `**Extracted at:** ${new Date().toLocaleString()}\n\n` +
        `---\n\n${result.text}`;
      const blob = new Blob([markdown], { type: "text/markdown" });
      downloadBlob(blob, `${baseName}.md`);
      showToast("Exported as Markdown!", "success");
    } else if (format === "html") {
      const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${result.metadata?.info?.Title || "Extracted Text"}</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 800px; margin: 40px auto; padding: 20px; line-height: 1.6; }
    h1 { color: #333; }
    .metadata { background: #f5f5f5; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
    .content { white-space: pre-wrap; }
  </style>
</head>
<body>
  <h1>${result.metadata?.info?.Title || "Extracted Text"}</h1>
  <div class="metadata">
    <p><strong>File:</strong> ${file?.name}</p>
    <p><strong>Extracted:</strong> ${new Date().toLocaleString()}</p>
    ${result.metadata?.pages ? `<p><strong>Pages:</strong> ${result.metadata.pages}</p>` : ""}
  </div>
  <div class="content">${result.text.replace(/\n/g, "<br>")}</div>
</body>
</html>`;
      const blob = new Blob([html], { type: "text/html" });
      downloadBlob(blob, `${baseName}.html`);
      showToast("Exported as HTML!", "success");
    } else {
      const blob = new Blob([result.text], { type: "text/plain" });
      downloadBlob(blob, `${baseName}_text.txt`);
      showToast("Text downloaded!", "success");
    }
  };

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    if (!result?.text) return;
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>${file?.name || "Document"}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; line-height: 1.6; }
          h1 { color: #333; }
          .metadata { background: #f5f5f5; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
          .content { white-space: pre-wrap; }
          @media print { body { padding: 20px; } }
        </style>
      </head>
      <body>
        <h1>${result.metadata?.info?.Title || file?.name || "Extracted Text"}</h1>
        <div class="metadata">
          <p><strong>File:</strong> ${file?.name}</p>
          ${result.metadata?.pages ? `<p><strong>Pages:</strong> ${result.metadata.pages}</p>` : ""}
        </div>
        <div class="content">${result.text}</div>
      </body>
      </html>
    `);
    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  const handleClear = () => {
    setFile(null);
    setResult(null);
    setError("");
    setSearchQuery("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + " " + sizes[i];
  };

  const getStatistics = (text: string) => {
    const words = text.trim().split(/\s+/).filter((w) => w.length > 0);
    const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim().length > 0);
    const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);
    const readingTime = Math.ceil(words.length / 200); // Average reading speed: 200 words/min

    return {
      characters: text.length,
      charactersNoSpaces: text.replace(/\s/g, "").length,
      words: words.length,
      paragraphs: paragraphs.length,
      sentences: sentences.length,
      readingTime,
    };
  };

  const getWordFrequency = (text: string) => {
    const words = text
      .toLowerCase()
      .replace(/[^\w\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 3); // Filter out short words

    const frequency: Record<string, number> = {};
    words.forEach((word) => {
      frequency[word] = (frequency[word] || 0) + 1;
    });

    return Object.entries(frequency)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 50)
      .map(([word, count]) => ({ word, count }));
  };

  const wordFrequency = useMemo(() => {
    if (!result?.text) return [];
    return getWordFrequency(result.text);
  }, [result]);

  const statistics = useMemo(() => {
    if (!result?.text) return null;
    return getStatistics(result.text);
  }, [result]);

  const searchMatches = useMemo(() => {
    if (!result?.text || !searchQuery.trim()) return { count: 0, indices: [] };
    const regex = new RegExp(searchQuery.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
    const matches: number[] = [];
    let match;
    const text = result.text;
    while ((match = regex.exec(text)) !== null) {
      matches.push(match.index);
    }
    return { count: matches.length, indices: matches };
  }, [result?.text, searchQuery]);

  const highlightedText = useMemo(() => {
    if (!result?.text || !searchQuery.trim()) {
      return result?.text || "";
    }

    const regex = new RegExp(`(${searchQuery.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
    return result.text.replace(
      regex,
      '<mark class="bg-yellow-300 dark:bg-yellow-600 dark:text-gray-900">$1</mark>'
    );
  }, [result?.text, searchQuery]);

  const scrollToNextMatch = () => {
    if (!textRef.current || !searchQuery.trim() || searchMatches.count === 0) return;
    const marks = textRef.current.querySelectorAll("mark");
    const nextIndex = currentMatchIndex % marks.length;
    marks.forEach((m) => m.classList.remove("highlighted"));
    if (marks[nextIndex]) {
      marks[nextIndex].classList.add("highlighted");
      marks[nextIndex].scrollIntoView({ behavior: "smooth", block: "center" });
      setCurrentMatchIndex((prev) => (prev + 1) % marks.length);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-12 px-4 transition-colors">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link
              href="/"
              className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
            >
              ← Back to Home
            </Link>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mt-2">
              RFP Document Processor
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Upload your PDF document to extract and analyze text content
            </p>
          </div>
        </div>

        {/* Upload Area */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 mb-6 transition-colors">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-12 text-center transition-all ${
              isDragging
                ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-400"
                : "border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              onChange={(e) => {
                const selectedFile = e.target.files?.[0];
                if (selectedFile) handleFileSelect(selectedFile);
              }}
              className="hidden"
            />

            <div className="space-y-4">
              <svg
                className="mx-auto h-16 w-16 text-gray-400 dark:text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                />
              </svg>
              <div>
                <p className="text-lg font-medium text-gray-700 dark:text-gray-300">
                  {file ? file.name : "Drag and drop your PDF here"}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  or{" "}
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium"
                  >
                    browse files
                  </button>
                </p>
                {file && (
                  <div className="mt-2 flex items-center justify-center gap-4">
                    <p className="text-xs text-gray-400 dark:text-gray-500">
                      Size: {formatFileSize(file.size)}
                    </p>
                    <button
                      onClick={handleClear}
                      className="text-xs text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {error && (
            <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-red-800 dark:text-red-300 text-sm">{error}</p>
            </div>
          )}

          <button
            onClick={handleUpload}
            disabled={!file || loading}
            className={`mt-6 w-full py-3 px-6 rounded-lg font-semibold text-white transition-all ${
              !file || loading
                ? "bg-gray-400 dark:bg-gray-600 cursor-not-allowed"
                : "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl"
            }`}
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <svg
                  className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Processing PDF...
              </span>
            ) : (
              "Extract Text"
            )}
          </button>
        </div>

        {/* Results */}
        {result && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 transition-colors">
            <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Extracted Content
              </h2>
              <div className="flex gap-2 flex-wrap">
                <button
                  onClick={handleCopy}
                  className="px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium transition-colors flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  Copy
                </button>
                <button
                  onClick={handlePrint}
                  className="px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium transition-colors flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                  </svg>
                  Print
                </button>
                <div className="relative" ref={exportMenuRef}>
                  <button
                    onClick={() => setShowExportMenu(!showExportMenu)}
                    className="px-4 py-2 bg-blue-600 dark:bg-blue-700 hover:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
                  >
                    Export
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  {showExportMenu && (
                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-10">
                      <button
                        onClick={() => {
                          handleDownload("txt");
                          setShowExportMenu(false);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-t-lg text-sm text-gray-700 dark:text-gray-300"
                      >
                        Download TXT
                      </button>
                      <button
                        onClick={() => {
                          handleDownload("md");
                          setShowExportMenu(false);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 text-sm text-gray-700 dark:text-gray-300"
                      >
                        Export Markdown
                      </button>
                      <button
                        onClick={() => {
                          handleDownload("html");
                          setShowExportMenu(false);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 text-sm text-gray-700 dark:text-gray-300"
                      >
                        Export HTML
                      </button>
                      <button
                        onClick={() => {
                          handleDownload("json");
                          setShowExportMenu(false);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-b-lg text-sm text-gray-700 dark:text-gray-300"
                      >
                        Export JSON
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Statistics */}
            {statistics && (
              <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                  Text Statistics
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Characters: </span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {statistics.characters.toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Words: </span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {statistics.words.toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Paragraphs: </span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {statistics.paragraphs}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Sentences: </span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {statistics.sentences}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Reading Time: </span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {statistics.readingTime} min
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">No Spaces: </span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {statistics.charactersNoSpaces.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Metadata */}
            {result.metadata && (
              <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Document Information
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  {result.metadata.pages && (
                    <div>
                      <span className="text-gray-600 dark:text-gray-400">Pages: </span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {result.metadata.pages}
                      </span>
                    </div>
                  )}
                  {result.metadata.info?.Title && (
                    <div>
                      <span className="text-gray-600 dark:text-gray-400">Title: </span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {result.metadata.info.Title}
                      </span>
                    </div>
                  )}
                  {result.metadata.info?.Author && (
                    <div>
                      <span className="text-gray-600 dark:text-gray-400">Author: </span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {result.metadata.info.Author}
                      </span>
                    </div>
                  )}
                  {result.metadata.info?.Subject && (
                    <div>
                      <span className="text-gray-600 dark:text-gray-400">Subject: </span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {result.metadata.info.Subject}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Search and Format Controls */}
            {result.text && (
              <div className="mb-4 space-y-3">
                <div className="flex gap-2 items-center flex-wrap">
                  <div className="flex-1 flex gap-2 items-center">
                    <input
                      type="text"
                      placeholder="Search in text..."
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setCurrentMatchIndex(0);
                      }}
                      className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400"
                    />
                    {searchQuery && searchMatches.count > 0 && (
                      <span className="px-3 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg text-sm font-medium">
                        {currentMatchIndex + 1} / {searchMatches.count}
                      </span>
                    )}
                  </div>
                  {searchQuery && searchMatches.count > 0 && (
                    <button
                      onClick={scrollToNextMatch}
                      className="px-4 py-2 bg-blue-600 dark:bg-blue-700 hover:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
                    >
                      Find Next
                    </button>
                  )}
                </div>
                <div className="flex gap-4 items-center flex-wrap">
                  <div className="flex items-center gap-2">
                    <label className="text-sm text-gray-600 dark:text-gray-400">Font Size:</label>
                    <input
                      type="range"
                      min="10"
                      max="20"
                      value={fontSize}
                      onChange={(e) => setFontSize(Number(e.target.value))}
                      className="w-24"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300 w-8">{fontSize}px</span>
                  </div>
                  <button
                    onClick={() => setShowWordFrequency(!showWordFrequency)}
                    className="px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium transition-colors text-sm"
                  >
                    {showWordFrequency ? "Hide" : "Show"} Word Frequency
                  </button>
                </div>
              </div>
            )}

            {/* Word Frequency */}
            {showWordFrequency && wordFrequency.length > 0 && (
              <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                  Top Words (Frequency)
                </h3>
                <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto">
                  {wordFrequency.map(({ word, count }) => (
                    <div
                      key={word}
                      className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded-full text-sm flex items-center gap-2"
                    >
                      <span className="font-medium">{word}</span>
                      <span className="text-xs bg-blue-200 dark:bg-blue-800 px-2 py-0.5 rounded-full">
                        {count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Text Display */}
            <div
              ref={textRef}
              className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6 max-h-96 overflow-y-auto"
              style={{ fontSize: `${fontSize}px` }}
            >
              {searchQuery.trim() ? (
                <div
                  className="whitespace-pre-wrap text-gray-800 dark:text-gray-200 font-mono"
                  dangerouslySetInnerHTML={{ __html: highlightedText }}
                />
              ) : (
                <pre className="whitespace-pre-wrap text-gray-800 dark:text-gray-200 font-mono">
                  {result.text || "No text extracted"}
                </pre>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
