import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  FileUp,
  FilePlus2,
  UploadCloud,
  X,
  FileText,
  ArrowLeft,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useToast } from '../store/ToastContext';

export const UploadFirPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileSelected = (file: File | undefined) => {
    if (!file) return;
    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (!allowed.includes(file.type) && !/\.(pdf|jpe?g|png)$/i.test(file.name)) {
      showToast('Please select a PDF, JPG, or PNG file.', 'error');
      return;
    }

    setSelectedFile(file);
    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
  };

  const clearSelection = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
  };

  const handleAnalyze = () => {
    if (!selectedFile) return;
    navigate('/analyzing', { state: { file: selectedFile } });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="rounded-xl p-2 text-slate-500 hover:bg-slate-200/70 transition-colors cursor-pointer"
          aria-label="Back to dashboard"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Upload Your FIR</h1>
          <p className="text-sm text-slate-500">Choose how you want to submit your FIR for analysis.</p>
        </div>
      </div>

      {/* 3 Input Option Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="hover:border-[#3F51B5]/50 transition-all cursor-pointer">
          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            className="w-full text-left cursor-pointer"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-[#3F51B5]">
              <Camera className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-semibold text-slate-900">Take Photo</h3>
            <p className="mt-1 text-xs text-slate-500">Capture an FIR page using your device camera.</p>
          </button>
        </Card>

        <Card className="hover:border-[#3F51B5]/50 transition-all cursor-pointer">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full text-left cursor-pointer"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <FileUp className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-semibold text-slate-900">Upload File</h3>
            <p className="mt-1 text-xs text-slate-500">Select a PDF, JPG, or PNG file from your computer.</p>
          </button>
        </Card>

        <Card className="hover:border-[#3F51B5]/50 transition-all cursor-pointer">
          <button
            type="button"
            onClick={() => navigate('/manual-fir')}
            className="w-full text-left cursor-pointer"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <FilePlus2 className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-semibold text-slate-900">Manual Entry</h3>
            <p className="mt-1 text-xs text-slate-500">Type FIR number, IPC sections, and case details.</p>
          </button>
        </Card>
      </div>

      {/* Drag & Drop Zone */}
      <Card>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFileSelected(e.dataTransfer.files?.[0]);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`rounded-2xl border-2 border-dashed p-10 text-center transition-colors cursor-pointer ${
            isDragging
              ? 'border-[#3F51B5] bg-indigo-50/70'
              : 'border-slate-300 bg-slate-50/60 hover:border-[#3F51B5]/60 hover:bg-indigo-50/30'
          }`}
        >
          <UploadCloud className="mx-auto h-12 w-12 text-[#3F51B5]" />
          <h3 className="mt-4 text-base font-semibold text-slate-900">
            Click to select or drag &amp; drop FIR document
          </h3>
          <p className="mt-1 text-xs text-slate-500">PDF, JPG, PNG supported</p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,image/jpeg,image/png,image/jpg"
          className="hidden"
          onChange={(e) => {
            handleFileSelected(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            handleFileSelected(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </Card>

      {/* File Preview Modal */}
      {selectedFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">File Preview</h3>
                <p className="text-xs text-slate-500">
                  {selectedFile.name} &bull; {formatFileSize(selectedFile.size)}
                </p>
              </div>
              <button
                type="button"
                onClick={clearSelection}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                aria-label="Close preview"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="my-5 flex items-center justify-center rounded-xl bg-slate-100 p-4 max-h-80 overflow-hidden">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Selected FIR preview"
                  className="max-h-72 rounded-lg object-contain"
                />
              ) : (
                <div className="py-10 text-center">
                  <FileText className="mx-auto h-12 w-12 text-[#3F51B5]" />
                  <p className="mt-2 text-sm font-medium text-slate-700">{selectedFile.name}</p>
                  <p className="text-xs text-slate-500">PDF document ready for analysis</p>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={clearSelection}>
                Cancel
              </Button>
              <Button onClick={handleAnalyze}>Upload &amp; Analyze</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
