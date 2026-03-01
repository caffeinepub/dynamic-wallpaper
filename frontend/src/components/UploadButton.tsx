import { useRef, useState } from 'react';
import { Upload, X, CheckCircle, AlertCircle } from 'lucide-react';
import { ExternalBlob } from '../backend';
import { useAddWallpaper } from '../hooks/useQueries';

export function UploadButton() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const { mutateAsync: addWallpaper } = useAddWallpaper();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setStatus('error');
      setErrorMsg('Only JPG, PNG, WebP files are supported.');
      return;
    }

    setStatus('uploading');
    setUploadProgress(0);
    setErrorMsg('');

    try {
      const arrayBuffer = await file.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);
      const id = `wallpaper-${Date.now()}-${Math.random().toString(36).slice(2)}`;

      const blob = ExternalBlob.fromBytes(bytes).withUploadProgress((pct) => {
        setUploadProgress(pct);
      });

      await addWallpaper({ id, blob });
      setStatus('success');
      setUploadProgress(null);

      // Reset after 3 seconds
      setTimeout(() => {
        setStatus('idle');
        if (fileInputRef.current) fileInputRef.current.value = '';
      }, 3000);
    } catch {
      setStatus('error');
      setErrorMsg('Upload failed. Please try again.');
      setUploadProgress(null);
    }
  };

  const handleClick = () => {
    if (status === 'uploading') return;
    setStatus('idle');
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFileChange}
      />

      <button
        onClick={handleClick}
        disabled={status === 'uploading'}
        className={`
          glass-panel rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex items-center gap-2 text-xs sm:text-sm font-medium transition-all duration-200 min-h-[44px] min-w-[44px]
          ${status === 'uploading'
            ? 'text-white/50 cursor-not-allowed'
            : status === 'success'
            ? 'text-green-300 hover:bg-white/10'
            : status === 'error'
            ? 'text-red-300 hover:bg-white/10'
            : 'text-white/80 hover:text-white hover:bg-white/10 cursor-pointer'
          }
        `}
        aria-label="Upload wallpaper"
      >
        {status === 'uploading' ? (
          <>
            <div className="w-4 h-4 border-2 border-white/30 border-t-white/80 rounded-full animate-spin" />
            <span>{uploadProgress !== null ? `${uploadProgress}%` : 'Uploading…'}</span>
          </>
        ) : status === 'success' ? (
          <>
            <CheckCircle className="w-4 h-4" />
            <span>Uploaded!</span>
          </>
        ) : status === 'error' ? (
          <>
            <AlertCircle className="w-4 h-4" />
            <span>Failed</span>
          </>
        ) : (
          <>
            <Upload className="w-4 h-4" />
            <span>Upload</span>
          </>
        )}
      </button>

      {/* Progress bar */}
      {status === 'uploading' && uploadProgress !== null && (
        <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-400 rounded-full transition-all duration-300"
            style={{ width: `${uploadProgress}%` }}
          />
        </div>
      )}

      {/* Error message */}
      {status === 'error' && errorMsg && (
        <div className="flex items-center gap-1 text-red-300 text-xs max-w-[140px] text-center">
          <X className="w-3 h-3 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}
