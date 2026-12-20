import { useId, useRef, type DragEvent, type HTMLAttributes, type ReactNode } from 'react';

type Props = {
  label?: string;
  hint?: string;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  files: File[];
  onFilesChange: (files: File[]) => void;
  buttonLabel?: string;
};

export default function ImageFilePicker({
  label,
  hint = 'JPG, PNG or WebP up to 5 MB',
  accept = 'image/jpeg,image/png,image/webp',
  multiple = false,
  disabled,
  files,
  onFilesChange,
  buttonLabel = 'Choose files',
}: Props) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = (list: FileList | null) => {
    if (!list?.length) return;
    const next = multiple ? [...files, ...Array.from(list)] : [list[0]];
    onFilesChange(next);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    if (disabled) return;
    addFiles(e.dataTransfer.files);
  };

  return (
    <div className="space-y-2">
      {label && <p className="text-sm font-semibold text-[#0f1f3d]">{label}</p>}
      <motionDrop
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
        className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors ${
          disabled ? 'opacity-60 border-slate-200' : 'border-slate-200 hover:border-[#c89445]/45 cursor-pointer'
        }`}
        onClick={() => !disabled && inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
        }}
      >
        <input
          id={inputId}
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          className="sr-only"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <div className="text-3xl mb-2" aria-hidden>
          📄
        </div>
        <p className="text-slate-600 text-sm font-medium">Drop files here or click to browse</p>
        <p className="text-slate-400 text-xs mt-1">{hint}</p>
        <button
          type="button"
          disabled={disabled}
          onClick={(e) => {
            e.stopPropagation();
            inputRef.current?.click();
          }}
          className="mt-4 text-xs text-[#a56f27] font-semibold border border-[#c89445]/25 px-4 py-1.5 rounded-lg hover:bg-[#f7f5f0] disabled:opacity-50"
        >
          {buttonLabel}
        </button>
      </motionDrop>
      {files.length > 0 && (
        <ul className="text-xs text-slate-600 space-y-1">
          {files.map((f) => (
            <li key={`${f.name}-${f.size}`} className="flex justify-between gap-2 bg-slate-50 rounded-lg px-3 py-2">
              <span className="truncate">{f.name}</span>
              <button
                type="button"
                className="text-red-500 font-semibold shrink-0"
                onClick={() => onFilesChange(files.filter((x) => x !== f))}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function motionDrop({
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) {
  return (
    <div className={className} {...rest}>
      {children}
    </div>
  );
}