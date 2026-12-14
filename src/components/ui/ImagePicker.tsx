import { useId, useRef, useState } from 'react';
import type React from 'react';
import { Camera, ImageOff, Link2, Trash2, Upload } from 'lucide-react';
import { resizeImageFile } from '../../utils/image';
import { Button } from './Button';

// Proporções padronizadas do Design System: '2/3' para capas/livros e '4/3' para brindes.
export type ImageAspectRatio = '2/3' | '4/3';

// Propriedades do seletor acessível de imagem (upload redimensionado ou URL externa).
export interface ImagePickerProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  aspectRatio?: ImageAspectRatio;
  required?: boolean;
  error?: string;
  helperText?: string;
  previewAlt?: string;
}

/**
 * Componente reutilizável acessível (WCAG 2.1 AA / eMAG) para envio de imagem via upload
 * (redimensionado via canvas) ou colagem de URL, com preview proporcional imediato.
 */
export function ImagePicker({
  label,
  value,
  onChange,
  aspectRatio = '2/3',
  required = false,
  error,
  helperText,
  previewAlt = 'Pré-visualização da imagem selecionada',
}: ImagePickerProps) {
  const baseId = useId();
  const fileInputId = `${baseId}-file`;
  const urlInputId = `${baseId}-url`;
  const errorId = `${baseId}-error`;
  const helperId = `${baseId}-helper`;

  // Estados locais para processamento do arquivo, nome exibido, erro de upload e falha de carregamento.
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [localFileError, setLocalFileError] = useState<string>('');
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const isDataUrl = value.startsWith('data:');
  const hasValue = value.trim().length > 0;
  const hasLoadError = hasValue && failedUrl === value;
  const displayedError = localFileError || error;

  const describedBy = [
    helperText ? helperId : '',
    displayedError ? errorId : '',
  ]
    .filter(Boolean)
    .join(' ');

  const previewSizeClasses =
    aspectRatio === '4/3'
      ? 'w-40 sm:w-48 aspect-[4/3]'
      : 'w-24 sm:w-28 aspect-[2/3]';

  async function handleFileSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setIsProcessing(true);
    setLocalFileError('');

    try {
      const resizedDataUrl = await resizeImageFile(file, 600);
      setUploadedFileName(file.name);
      onChange(resizedDataUrl);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Não foi possível processar a imagem selecionada.';
      setLocalFileError(message);
    } finally {
      setIsProcessing(false);
    }
  }

  function handleUrlChange(event: React.ChangeEvent<HTMLInputElement>) {
    setLocalFileError('');
    setUploadedFileName('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onChange(event.target.value);
  }

  function handleClearImage() {
    setLocalFileError('');
    setUploadedFileName('');
    setFailedUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onChange('');
  }

  return (
    <div className="flex flex-col gap-2 w-full">
      {/* Título do grupo com indicação explícita de obrigatoriedade */}
      <div className="text-sm font-semibold text-slate-900 flex items-center flex-wrap gap-1">
        <span>{label}</span>
        {required ? (
          <span className="text-red-700 text-xs font-semibold">
            * (obrigatório)
          </span>
        ) : (
          <span className="text-slate-500 text-xs font-normal">(opcional)</span>
        )}
      </div>

      {/* Entradas acessíveis: Upload de arquivo OU URL externa */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-end bg-neutral p-3 rounded-lg border border-slate-200">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={fileInputId}
            className="text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5"
          >
            <Upload size={14} aria-hidden="true" className="text-primary" />
            <span>Enviar arquivo do dispositivo</span>
          </label>
          <input
            ref={fileInputRef}
            id={fileInputId}
            type="file"
            accept="image/*"
            disabled={isProcessing}
            aria-invalid={Boolean(displayedError)}
            aria-describedby={describedBy || undefined}
            onChange={handleFileSelect}
            className="block w-full min-h-[44px] text-xs text-slate-700 file:mr-3 file:min-h-[36px] file:px-3 file:py-1.5 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-primary file:text-white hover:file:bg-accent file:cursor-pointer border border-slate-300 rounded-md bg-white p-1"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={urlInputId}
            className="text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5"
          >
            <Link2 size={14} aria-hidden="true" className="text-primary" />
            <span>Ou colar URL da imagem</span>
          </label>
          <input
            id={urlInputId}
            type="url"
            value={isDataUrl ? '' : value}
            onChange={handleUrlChange}
            disabled={isProcessing}
            aria-invalid={Boolean(displayedError)}
            aria-describedby={describedBy || undefined}
            placeholder={
              isDataUrl
                ? 'Arquivo local aplicado (cole URL para trocar)'
                : 'https://exemplo.com/imagem.jpg'
            }
            className={[
              'w-full min-h-[44px] rounded-md border px-3 py-2 text-xs sm:text-sm text-slate-900 bg-white placeholder:text-slate-400 transition-colors',
              'focus:outline-none focus:ring-2',
              displayedError
                ? 'border-error focus:border-error focus:ring-error/30'
                : 'border-slate-300 hover:border-accent focus:border-primary focus:ring-primary/30',
            ].join(' ')}
          />
        </div>
      </div>

      {helperText && !displayedError && (
        <p id={helperId} className="text-xs text-slate-600">
          {helperText}
        </p>
      )}

      {isProcessing && (
        <p
          role="status"
          aria-live="polite"
          className="text-xs font-semibold text-primary"
        >
          Otimizando e redimensionando imagem...
        </p>
      )}

      {displayedError && (
        <p
          id={errorId}
          role="alert"
          className="text-xs font-semibold text-red-700"
        >
          {displayedError}
        </p>
      )}

      {/* Área de pré-visualização imediata com proporção fixa e fallback de erro */}
      {hasValue && (
        <div className="mt-1 bg-neutral border border-slate-200 rounded-lg p-3 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`${previewSizeClasses} shrink-0 overflow-hidden rounded-md border border-slate-300 bg-white flex items-center justify-center`}
            >
              {!hasLoadError ? (
                <img
                  src={value}
                  alt={previewAlt}
                  onError={() => setFailedUrl(value)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div
                  role="img"
                  aria-label="Não foi possível carregar a pré-visualização desta imagem"
                  className="flex flex-col items-center justify-center p-2 text-slate-500 text-center"
                >
                  <ImageOff size={20} aria-hidden="true" />
                  <span className="text-[10px] font-medium mt-1 leading-tight">
                    Imagem indisponível
                  </span>
                </div>
              )}
            </div>

            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <Camera
                  size={14}
                  aria-hidden="true"
                  className="text-primary shrink-0"
                />
                <span>
                  {hasLoadError
                    ? 'Não foi possível carregar a URL informada'
                    : 'Pré-visualização pronta'}
                </span>
              </p>
              <p className="text-xs text-slate-600 truncate mt-0.5">
                {isDataUrl
                  ? uploadedFileName || 'Imagem otimizada (máx. 600px)'
                  : value}
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="secondary"
            onClick={handleClearImage}
            className="w-full md:w-auto shrink-0"
          >
            <span className="inline-flex items-center justify-center gap-1.5 text-xs">
              <Trash2 size={15} aria-hidden="true" />
              <span>Remover imagem</span>
            </span>
          </Button>
        </div>
      )}
    </div>
  );
}
