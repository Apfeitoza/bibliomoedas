import { useEffect, useId, useRef, useState } from 'react';
import type React from 'react';
import { Check, ChevronDown } from 'lucide-react';

// Representa cada item disponível para escolha no componente Select.
export interface SelectOption {
  value: string;
  label: string;
}

// Propriedades do Select customizado acessível (WCAG 2.1 AA / eMAG).
export interface SelectProps {
  label: string;
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  id?: string;
  disabled?: boolean;
}

/**
 * Dropdown customizado acessível que abre alinhado exatamente abaixo do campo,
 * permitindo quebra de linha natural em telas mobile (360px+) e navegação por teclado.
 */
export function Select({
  label,
  options,
  value,
  onChange,
  id,
  disabled = false,
}: SelectProps) {
  const generatedId = useId();
  const buttonId = id ?? generatedId;
  const labelId = `${buttonId}-label`;
  const valueId = `${buttonId}-value`;
  const listboxId = `${buttonId}-listbox`;

  // Controla abertura da lista e o índice destacado durante navegação por setas do teclado.
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLLIElement | null>>([]);

  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const selectedOption = options[selectedIndex] ?? options[0];

  // Fecha o menu ao clicar ou tocar fora do componente.
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handlePointerOutside(event: MouseEvent | TouchEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handlePointerOutside);
    document.addEventListener('touchstart', handlePointerOutside);

    return () => {
      document.removeEventListener('mousedown', handlePointerOutside);
      document.removeEventListener('touchstart', handlePointerOutside);
    };
  }, [isOpen]);

  // Garante que a opção destacada via teclado permaneça visível dentro da lista com rolagem.
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    optionRefs.current[highlightedIndex]?.scrollIntoView({
      block: 'nearest',
    });
  }, [isOpen, highlightedIndex]);

  function openDropdown(initialIndex: number) {
    if (disabled || options.length === 0) {
      return;
    }
    setHighlightedIndex(initialIndex);
    setIsOpen(true);
  }

  function selectOptionAtIndex(index: number) {
    const targetOption = options[index];
    if (!targetOption) {
      return;
    }
    onChange(targetOption.value);
    setIsOpen(false);
    buttonRef.current?.focus();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (disabled) {
      return;
    }

    if (!isOpen) {
      if (
        event.key === 'Enter' ||
        event.key === ' ' ||
        event.key === 'ArrowDown' ||
        event.key === 'ArrowUp'
      ) {
        event.preventDefault();
        openDropdown(selectedIndex);
      }
      return;
    }

    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        setIsOpen(false);
        buttonRef.current?.focus();
        break;
      case 'ArrowDown':
        event.preventDefault();
        setHighlightedIndex((previous) =>
          previous < options.length - 1 ? previous + 1 : 0,
        );
        break;
      case 'ArrowUp':
        event.preventDefault();
        setHighlightedIndex((previous) =>
          previous > 0 ? previous - 1 : options.length - 1,
        );
        break;
      case 'Home':
        event.preventDefault();
        setHighlightedIndex(0);
        break;
      case 'End':
        event.preventDefault();
        setHighlightedIndex(options.length - 1);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        selectOptionAtIndex(highlightedIndex);
        break;
      case 'Tab':
        setIsOpen(false);
        break;
      default:
        break;
    }
  }

  return (
    <div ref={containerRef} className="flex flex-col gap-1.5 w-full">
      <label
        id={labelId}
        htmlFor={buttonId}
        className="text-sm font-semibold text-slate-900"
      >
        {label}
      </label>

      <div className="relative w-full">
        <button
          ref={buttonRef}
          id={buttonId}
          type="button"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-labelledby={`${labelId} ${valueId}`}
          aria-controls={isOpen ? listboxId : undefined}
          aria-activedescendant={
            isOpen ? `${listboxId}-opt-${highlightedIndex}` : undefined
          }
          onClick={() => {
            if (isOpen) {
              setIsOpen(false);
            } else {
              openDropdown(selectedIndex);
            }
          }}
          onKeyDown={handleKeyDown}
          className={[
            'w-full min-h-[44px] rounded-md border px-3 py-2 text-sm text-slate-900 bg-white flex items-center justify-between gap-2 transition-colors',
            'focus:outline-none focus:ring-2 focus:border-primary focus:ring-primary/30',
            isOpen
              ? 'border-primary ring-2 ring-primary/30'
              : 'border-slate-300 hover:border-accent',
            disabled
              ? 'bg-slate-100 text-slate-500 cursor-not-allowed opacity-75'
              : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          <span
            id={valueId}
            className="whitespace-normal text-left leading-snug break-words"
          >
            {selectedOption ? selectedOption.label : ''}
          </span>
          <ChevronDown
            size={18}
            aria-hidden="true"
            className={`shrink-0 text-slate-600 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {isOpen && (
          <ul
            id={listboxId}
            role="listbox"
            aria-labelledby={labelId}
            className="absolute left-0 right-0 top-full mt-1 z-30 max-h-64 overflow-y-auto rounded-md border border-slate-300 bg-white py-1 shadow-lg"
          >
            {options.map((option, index) => {
              const isSelected = option.value === value;
              const isHighlighted = index === highlightedIndex;

              return (
                <li
                  key={option.value}
                  id={`${listboxId}-opt-${index}`}
                  ref={(element) => {
                    optionRefs.current[index] = element;
                  }}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  onClick={() => selectOptionAtIndex(index)}
                  className={[
                    'min-h-[44px] px-3 py-2.5 text-sm whitespace-normal text-left leading-snug cursor-pointer flex items-center justify-between gap-2 transition-colors',
                    isSelected
                      ? 'bg-primary text-white font-semibold'
                      : isHighlighted
                        ? 'bg-accent-light text-primary-dark font-medium'
                        : 'text-slate-800 hover:bg-accent-light hover:text-primary-dark',
                  ].join(' ')}
                >
                  <span className="break-words">{option.label}</span>
                  {isSelected && (
                    <Check
                      size={16}
                      aria-hidden="true"
                      className="shrink-0"
                    />
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
