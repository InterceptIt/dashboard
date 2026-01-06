'use client';

import React, { useState, useCallback, useRef } from 'react';
import { Upload, FileSpreadsheet, X, AlertCircle } from 'lucide-react';
import { Button } from '@/components/core';
import styles from './BatchUploader.module.css';

interface ParsedCSV {
  headers: string[];
  rows: Record<string, string>[];
}

interface BatchUploaderProps {
  onUpload: (data: ParsedCSV) => void;
  onClear: () => void;
}

export function BatchUploader({ onUpload, onClear }: BatchUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<ParsedCSV | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const parseCSV = useCallback((text: string): ParsedCSV => {
    const lines = text.trim().split('\n');
    if (lines.length < 2) {
      throw new Error('CSV must have at least a header row and one data row');
    }

    const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
    const rows = lines.slice(1).map(line => {
      const values = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''));
      const row: Record<string, string> = {};
      headers.forEach((header, i) => {
        row[header] = values[i] || '';
      });
      return row;
    });

    return { headers, rows };
  }, []);

  const handleFile = useCallback(async (file: File) => {
    setError(null);
    
    if (!file.name.endsWith('.csv')) {
      setError('Please upload a CSV file');
      return;
    }

    try {
      const text = await file.text();
      const data = parseCSV(text);
      setFile(file);
      setParsedData(data);
      onUpload(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse CSV');
    }
  }, [parseCSV, onUpload]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      handleFile(droppedFile);
    }
  }, [handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      handleFile(selectedFile);
    }
  }, [handleFile]);

  const handleClear = useCallback(() => {
    setFile(null);
    setParsedData(null);
    setError(null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
    onClear();
  }, [onClear]);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.title}>Upload CSV</h3>
        {file && (
          <Button variant="ghost" size="sm" onClick={handleClear}>
            <X size={14} />
            Clear
          </Button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        onChange={handleInputChange}
        style={{ display: 'none' }}
      />

      {!file ? (
        <div
          className={`${styles.dropzone} ${isDragging ? styles.dropzoneActive : ''}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => inputRef.current?.click()}
        >
          <Upload size={32} className={styles.dropzoneIcon} />
          <p className={styles.dropzoneText}>
            Drag and drop a CSV file, or click to browse
          </p>
          <p className={styles.dropzoneHint}>
            CSV should have headers matching your prompt variables
          </p>
        </div>
      ) : (
        <>
          <div className={styles.fileInfo}>
            <div className={styles.fileDetails}>
              <FileSpreadsheet size={24} className={styles.fileIcon} />
              <div>
                <div className={styles.fileName}>{file.name}</div>
                <div className={styles.fileSize}>{formatFileSize(file.size)}</div>
              </div>
            </div>
            <span className={styles.rowCount}>
              {parsedData?.rows.length} rows
            </span>
          </div>

          {parsedData && parsedData.rows.length > 0 && (
            <div className={styles.preview}>
              <div className={styles.previewTitle}>Preview (first 3 rows)</div>
              <table className={styles.previewTable}>
                <thead>
                  <tr>
                    {parsedData.headers.map(header => (
                      <th key={header}>{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {parsedData.rows.slice(0, 3).map((row, i) => (
                    <tr key={i}>
                      {parsedData.headers.map(header => (
                        <td key={header}>{row[header]}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {error && (
        <div className={styles.error}>
          <AlertCircle size={16} />
          {error}
        </div>
      )}
    </div>
  );
}
