import { useRef, useState } from 'react';
import { apiAssetUrl, listingApi, type ListingImage } from '../api/client';

const ACCEPT = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;
const MAX_IMAGES = 10;

export type PendingServiceImage = { key: string; file: File; preview: string };

type Props = {
  listingId?: number;
  saved: ListingImage[];
  pending: PendingServiceImage[];
  onSavedChange: (images: ListingImage[]) => void;
  onPendingChange: (pending: PendingServiceImage[]) => void;
  disabled?: boolean;
};

export default function ServiceImageUpload({
  listingId,
  saved,
  pending,
  onSavedChange,
  onPendingChange,
  disabled,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [localError, setLocalError] = useState('');

  const total = saved.length + pending.length;

  const addFiles = async (files: FileList | null) => {
    if (!files?.length || disabled) return;
    setLocalError('');
    const queue = Array.from(files);
    let nextSaved = [...saved];
    let nextPending = [...pending];

    for (const file of queue) {
      if (nextSaved.length + nextPending.length >= MAX_IMAGES) {
        setLocalError(`You can add up to ${MAX_IMAGES} images per service.`);
        break;
      }
      if (!ACCEPT.includes(file.type)) {
        setLocalError('Only JPG, PNG, or WebP images are allowed.');
        continue;
      }
      if (file.size > MAX_BYTES) {
        setLocalError('Each image must be 5 MB or smaller.');
        continue;
      }

      if (listingId) {
        setUploading(true);
        try {
          const added = await listingApi.addImage(listingId, file);
          nextSaved = [...nextSaved, added];
          onSavedChange(nextSaved);
        } catch (err) {
          setLocalError(err instanceof Error ? err.message : 'Image upload failed.');
        } finally {
          setUploading(false);
        }
      } else {
        const key = crypto.randomUUID();
        nextPending = [...nextPending, { key, file, preview: URL.createObjectURL(file) }];
        onPendingChange(nextPending);
      }
    }
  };

  const removeSaved = async (imageId: number) => {
    if (!listingId || disabled) return;
    setLocalError('');
    setUploading(true);
    try {
      await listingApi.removeImage(listingId, imageId);
      onSavedChange(saved.filter((img) => img.id !== imageId));
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Could not remove image.');
    } finally {
      setUploading(false);
    }
  };

  const removePending = (key: string) => {
    const item = pending.find((p) => p.key === key);
    if (item) URL.revokeObjectURL(item.preview);
    onPendingChange(pending.filter((p) => p.key !== key));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-bold text-slate-500">
          Service images ({total}/{MAX_IMAGES})
        </p>
        {uploading && <span className="text-xs text-slate-400">Uploading…</span>}
      </div>

      {total > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {saved.map((img) => (
            <div key={`saved-${img.id}`} className="relative group rounded-xl overflow-hidden border border-slate-100 aspect-[4/3] bg-slate-50">
              <img src={apiAssetUrl(img.url)} alt={img.altText || 'Service'} className="w-full h-full object-cover" />
              {listingId && (
                <button
                  type="button"
                  disabled={disabled || uploading}
                  onClick={() => void removeSaved(img.id)}
                  className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-black/55 text-white text-sm font-bold opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity disabled:opacity-40"
                  aria-label="Remove image"
                >
                  ×
                </button>
              )}
            </div>
          ))}
          {pending.map((img) => (
            <div key={img.key} className="relative group rounded-xl overflow-hidden border border-dashed border-[#c89445]/40 aspect-[4/3] bg-slate-50">
              <img src={img.preview} alt="Pending upload" className="w-full h-full object-cover" />
              <span className="absolute bottom-2 left-2 text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/90 text-[#a56f27]">
                New
              </span>
              <button
                type="button"
                disabled={disabled || uploading}
                onClick={() => removePending(img.key)}
                className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-black/55 text-white text-sm font-bold opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                aria-label="Remove image"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {total < MAX_IMAGES && (
        <label
          className={`block border-2 border-dashed rounded-2xl p-8 text-center text-sm cursor-pointer transition-colors ${
            disabled || uploading
              ? 'border-slate-100 text-slate-300 cursor-not-allowed'
              : 'border-slate-200 text-slate-500 hover:border-[#c89445]/45 hover:bg-[#f7f5f0]/80'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT.join(',')}
            multiple
            className="hidden"
            disabled={disabled || uploading}
            onChange={(e) => {
              void addFiles(e.target.files);
              e.target.value = '';
            }}
          />
          <span className="font-semibold text-[#0f1f3d] block mb-1">Upload service images</span>
          <span className="text-xs">JPG, PNG or WebP · up to 5 MB each · {MAX_IMAGES - total} remaining</span>
          {!listingId && total === 0 && (
            <span className="text-xs text-slate-400 block mt-2">Images upload when you save the service.</span>
          )}
        </label>
      )}

      {localError && (
        <p role="alert" className="text-sm text-red-600">
          {localError}
        </p>
      )}
    </div>
  );
}

export async function uploadPendingListingImages(listingId: number, pending: PendingServiceImage[]) {
  const uploaded: ListingImage[] = [];
  for (const item of pending) {
    const added = await listingApi.addImage(listingId, item.file);
    uploaded.push(added);
    URL.revokeObjectURL(item.preview);
  }
  return uploaded;
}