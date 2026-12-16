import { Check, ChevronDown, Eye, EyeOff, Search } from 'lucide-react';
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { createPortal } from 'react-dom';

export type InputSize = 'sm' | 'md' | 'lg';

interface FieldWrapperProps {
  label?: string;
  required?: boolean;
  error?: string;
  success?: string;
  hint?: string;
  htmlFor?: string;
  className?: string;
  children: ReactNode;
}

function FieldWrapper({
  label,
  required,
  error,
  success,
  hint,
  htmlFor,
  className = '',
  children,
}: FieldWrapperProps) {
  const msg = error || success || hint;
  const msgType = error ? 'error' : success ? 'success' : 'hint';

  return (
    <div className={`om-field ${className}`.trim()}>
      {label && (
        <label className="om-field-label" htmlFor={htmlFor}>
          {label} {required && <span className="om-field-req">*</span>}
        </label>
      )}
      {children}
      {(msg || error !== undefined) && (
        <span className={`om-field-message ${msg ? msgType : ''}`}>
          {msg || ''}
        </span>
      )}
    </div>
  );
}

export interface GlobalInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  size?: InputSize;
  error?: string;
  success?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  containerClassName?: string;
}

export function GlobalInput({
  label,
  size = 'md',
  error,
  success,
  hint,
  leftIcon,
  rightIcon,
  required,
  disabled,
  id,
  type = 'text',
  className = '',
  containerClassName = '',
  ...rest
}: GlobalInputProps) {
  const autoId = useId();
  const inputId = id || autoId;
  const isPassword = type === 'password';
  const [showPassword, setShowPassword] = useState(false);
  const resolvedType = isPassword && showPassword ? 'text' : type;
  const wrapClasses = [
    'om-input-wrap',
    `om-input-${size}`,
    error ? 'om-input-error' : '',
    success && !error ? 'om-input-success' : '',
    disabled ? 'om-input-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <FieldWrapper
      label={label}
      required={required}
      error={error}
      success={success}
      hint={hint}
      htmlFor={inputId}
      className={containerClassName}
    >
      <div className={wrapClasses}>
        {leftIcon && <span className="om-input-icon-left">{leftIcon}</span>}
        <input
          id={inputId}
          type={resolvedType}
          className={`om-input-control ${className}`.trim()}
          required={required}
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          {...rest}
        />
        {isPassword && !rightIcon ? (
          <button
            type="button"
            className="om-input-eye-btn"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            title={showPassword ? 'Hide password' : 'Show password'}
            disabled={disabled}
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        ) : (
          rightIcon && <span className="om-input-icon-right">{rightIcon}</span>
        )}
      </div>
    </FieldWrapper>
  );
}

export interface GlobalTextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  success?: string;
  hint?: string;
  containerClassName?: string;
}

export function GlobalTextarea({
  label,
  error,
  success,
  hint,
  required,
  disabled,
  id,
  className = '',
  containerClassName = '',
  ...rest
}: GlobalTextareaProps) {
  const autoId = useId();
  const areaId = id || autoId;
  const wrapClasses = [
    'om-input-wrap',
    error ? 'om-input-error' : '',
    success && !error ? 'om-input-success' : '',
    disabled ? 'om-input-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <FieldWrapper
      label={label}
      required={required}
      error={error}
      success={success}
      hint={hint}
      htmlFor={areaId}
      className={containerClassName}
    >
      <div className={wrapClasses}>
        <textarea
          id={areaId}
          className={`om-textarea-control ${className}`.trim()}
          required={required}
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          {...rest}
        />
      </div>
    </FieldWrapper>
  );
}

export interface SelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

export interface GlobalSelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  label?: string;
  size?: InputSize;
  options: SelectOption[];
  searchable?: boolean;
  error?: string;
  success?: string;
  hint?: string;
  containerClassName?: string;
}

export function GlobalSelect({
  label,
  size = 'md',
  options,
  searchable,
  error,
  success,
  hint,
  required,
  disabled,
  id,
  value,
  defaultValue,
  onChange,
  name,
  className = '',
  containerClassName = '',
}: GlobalSelectProps) {
  const autoId = useId();
  const selectId = id || autoId;
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [menuPos, setMenuPos] = useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);
  const [internalValue, setInternalValue] = useState<string>(
    String(value ?? defaultValue ?? options[0]?.value ?? ''),
  );
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);

  const currentValue = value !== undefined ? String(value) : internalValue;
  const selectedOption =
    options.find((opt) => opt.value === currentValue) || options[0];

  const showSearch = searchable ?? options.length > 7;
  const filteredOptions =
    showSearch && searchTerm.trim()
      ? options.filter((o) =>
          o.label.toLowerCase().includes(searchTerm.trim().toLowerCase()),
        )
      : options;

  const updateMenuPosition = () => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const spaceBelow = window.innerHeight - rect.bottom;
    const estimatedHeight = Math.min(260, options.length * 38 + (showSearch ? 46 : 16));
    const openUp = spaceBelow < estimatedHeight && rect.top > spaceBelow;
    setMenuPos({
      top: openUp ? Math.max(8, rect.top - estimatedHeight - 6) : rect.bottom + 6,
      left: Math.max(8, Math.min(rect.left, window.innerWidth - rect.width - 8)),
      width: rect.width,
    });
  };

  useLayoutEffect(() => {
    if (!open) return;
    updateMenuPosition();
  }, [open, options.length]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        !containerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };
    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    const handleReposition = () => updateMenuPosition();

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [open]);

  const selectOption = (opt: SelectOption) => {
    if (opt.disabled || disabled) return;
    if (value === undefined) {
      setInternalValue(opt.value);
    }
    if (onChange) {
      const syntheticEvent = {
        target: { value: opt.value, id: selectId, name: name || '' },
        currentTarget: { value: opt.value, id: selectId, name: name || '' },
      } as ChangeEvent<HTMLSelectElement>;
      onChange(syntheticEvent);
    }
    setSearchTerm('');
    setOpen(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        const idx = filteredOptions.findIndex((o) => o.value === currentValue);
        setHighlightedIndex(idx >= 0 ? idx : 0);
        setOpen(true);
        return;
      }
      if (filteredOptions.length === 0) return;
      const delta = e.key === 'ArrowDown' ? 1 : -1;
      setHighlightedIndex(
        (prev) => (prev + delta + filteredOptions.length) % filteredOptions.length,
      );
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (
        open &&
        highlightedIndex >= 0 &&
        filteredOptions[highlightedIndex]
      ) {
        e.preventDefault();
        selectOption(filteredOptions[highlightedIndex]);
      }
    }
  };

  const wrapClasses = [
    'om-input-wrap',
    'om-select-trigger-wrap',
    `om-input-${size}`,
    open ? 'om-select-open' : '',
    error ? 'om-input-error' : '',
    success && !error ? 'om-input-success' : '',
    disabled ? 'om-input-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <FieldWrapper
      label={label}
      required={required}
      error={error}
      success={success}
      hint={hint}
      htmlFor={selectId}
      className={containerClassName}
    >
      <div className="om-select-root" ref={containerRef}>
        <button
          ref={triggerRef}
          id={selectId}
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-haspopup="listbox"
          disabled={disabled}
          className={`${wrapClasses} om-select-trigger ${className}`.trim()}
          onClick={() => {
            if (disabled) return;
            setSearchTerm('');
            const idx = options.findIndex((o) => o.value === currentValue);
            setHighlightedIndex(idx >= 0 ? idx : 0);
            setOpen((prev) => !prev);
          }}
          onKeyDown={handleKeyDown}
        >
          <span className="om-select-value">
            {selectedOption ? selectedOption.label : 'Select option'}
          </span>
          <ChevronDown
            size={16}
            className={`om-select-chevron${open ? ' open' : ''}`}
          />
        </button>

        {open &&
          menuPos &&
          createPortal(
            <div
              ref={menuRef}
              className="om-select-menu om-select-menu-portal"
              role="listbox"
              aria-labelledby={selectId}
              style={{
                position: 'fixed',
                top: menuPos.top,
                left: menuPos.left,
                width: menuPos.width,
                zIndex: 100000,
              }}
            >
              {showSearch && (
                <div className="om-select-search-wrap">
                  <Search size={13} className="om-select-search-icon" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setHighlightedIndex(0);
                    }}
                    placeholder="Filter options..."
                    className="om-select-search-input"
                  />
                </div>
              )}
              {filteredOptions.length === 0 ? (
                <div className="om-select-empty">No options found</div>
              ) : (
                filteredOptions.map((opt, idx) => {
                  const isSelected = opt.value === currentValue;
                  const isHighlighted = idx === highlightedIndex;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      disabled={opt.disabled}
                      className={[
                        'om-select-option',
                        isSelected ? 'selected' : '',
                        isHighlighted ? 'highlighted' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      onMouseEnter={() => setHighlightedIndex(idx)}
                      onClick={() => selectOption(opt)}
                    >
                      <span>{opt.label}</span>
                      {isSelected && (
                        <Check size={15} className="om-select-check" />
                      )}
                    </button>
                  );
                })
              )}
            </div>,
            document.body,
          )}
      </div>
    </FieldWrapper>
  );
}

export interface GlobalCheckboxProps
  extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export function GlobalCheckbox({
  label,
  id,
  ...rest
}: GlobalCheckboxProps) {
  const autoId = useId();
  const checkId = id || autoId;
  return (
    <label className="om-check-row" htmlFor={checkId}>
      <input
        id={checkId}
        type="checkbox"
        style={{ accentColor: 'var(--accent)', width: 16, height: 16 }}
        {...rest}
      />
      <span>{label}</span>
    </label>
  );
}

export interface GlobalRadioProps
  extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export function GlobalRadio({ label, id, ...rest }: GlobalRadioProps) {
  const autoId = useId();
  const radioId = id || autoId;
  return (
    <label className="om-check-row" htmlFor={radioId}>
      <input
        id={radioId}
        type="radio"
        style={{ accentColor: 'var(--accent)', width: 16, height: 16 }}
        {...rest}
      />
      <span>{label}</span>
    </label>
  );
}

export interface GlobalSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
}

export function GlobalSwitch({
  checked,
  onChange,
  label,
  disabled = false,
}: GlobalSwitchProps) {
  return (
    <label className="om-check-row">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        data-checked={String(checked)}
        className="om-switch"
        onClick={() => onChange(!checked)}
      >
        <span className="om-switch-thumb" />
      </button>
      {label && <span>{label}</span>}
    </label>
  );
}
