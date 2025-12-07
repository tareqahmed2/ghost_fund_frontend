'use client';

import React, { useState, FormEvent, ChangeEvent } from 'react';
import { uploadExcel } from './lib/api';

type UploadResult = {
  inserted: number;
  skipped?: number;
  message?: string;
};

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<UploadResult | null>(null);
  const [error, setError] = useState<string>('');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setResult(null);

    if (!file) {
      setError('Please select an Excel file first.');
      return;
    }

    setLoading(true);
    try {
      const res = (await uploadExcel(file)) as UploadResult;
      setResult(res);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    setFile(selectedFile);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200">
      <div className="w-full max-w-xl px-4">
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <h1 className="card-title text-2xl mb-2">Excel Upload (Savings)</h1>

            <p className="text-sm text-base-content/70 mb-2">
              Excel sheet must contain the following columns:{' '}
              <span className="font-semibold">
                Date, Time, Name, Phone, Amount, HowSaved
              </span>
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Excel File (.xlsx / .xls)</span>
                </label>
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleFileChange}
                  className="file-input file-input-bordered w-full"
                />
              </div>

              {/* Error alert */}
              {error && (
                <div className="alert alert-error text-sm">
                  <span>{error}</span>
                </div>
              )}

              {/* Success state when there are inserted rows */}
              {result && result.inserted > 0 && (
                <div className="alert alert-success text-sm flex flex-col items-start gap-1">
                  <span>✅ Upload successful. Inserted rows: {result.inserted}</span>
                  {typeof result.skipped === 'number' && (
                    <span className="text-xs opacity-80">
                      Skipped duplicates: {result.skipped}
                    </span>
                  )}
                  {result.message && (
                    <span className="text-xs opacity-80">{result.message}</span>
                  )}
                </div>
              )}

              {/* Warning state when no new rows were inserted */}
              {result && result.inserted === 0 && (
                <div className="alert alert-warning text-sm flex flex-col items-start gap-1">
                  <span>⚠️ No new records were inserted.</span>
                  {typeof result.skipped === 'number' && (
                    <span className="text-xs opacity-80">
                      Skipped duplicates: {result.skipped}
                    </span>
                  )}
                  {result.message && (
                    <span className="text-xs opacity-80">{result.message}</span>
                  )}
                </div>
              )}

              <div className="form-control mt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-primary w-full"
                >
                  {loading ? (
                    <>
                      <span className="loading loading-spinner loading-sm mr-2" />
                      Uploading...
                    </>
                  ) : (
                    'Upload'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
