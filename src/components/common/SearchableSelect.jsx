import React, { useEffect, useMemo, useRef, useState } from 'react';
import { IoChevronDownOutline, IoCloseCircleOutline } from 'react-icons/io5';

const SearchableSelect = ({
  value = '',
  onChange,
  options = [],
  placeholder = 'Search and select...',
  disabled = false,
  required = false,
  getOptionValue,
  getOptionLabel,
  className = '',
  emptyText = 'No matching records',
  name
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const rootRef = useRef(null);

  const resolveValue = (option) =>
    getOptionValue ? getOptionValue(option) : (typeof option === 'object' ? option.value : option);
  const resolveLabel = (option) =>
    getOptionLabel ? getOptionLabel(option) : (typeof option === 'object' ? (option.label ?? option.name ?? option.value) : option);

  const selected = useMemo(
    () => options.find((option) => String(resolveValue(option)) === String(value)),
    [options, value]
  );

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return options;
    return options.filter((option) => String(resolveLabel(option)).toLowerCase().includes(normalized));
  }, [options, query]);

  useEffect(() => {
    const close = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const choose = (option) => {
    onChange?.({ target: { name, value: resolveValue(option) } });
    setQuery('');
    setOpen(false);
  };

  const clear = (event) => {
    event.stopPropagation();
    onChange?.({ target: { name, value: '' } });
  };

  return (
    <div ref={rootRef} style={{ position: 'relative', width: '100%' }}>
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className={`form-select-custom d-flex align-items-center justify-content-between text-start ${className}`}
        style={{
          width: '100%',
          minHeight: 38,
          backgroundColor: disabled ? '#F1F5F9' : '#FFFFFF',
          color: selected ? '#0F172A' : '#64748B',
          cursor: disabled ? 'not-allowed' : 'pointer'
        }}
      >
        <span className="text-truncate" style={{ paddingRight: 28 }}>
          {selected ? resolveLabel(selected) : placeholder}
        </span>
        {value ? (
          <IoCloseCircleOutline
            size={16}
            style={{ position: 'absolute', right: 32, color: '#94A3B8' }}
            onClick={clear}
            title="Clear selection"
          />
        ) : null}
        <IoChevronDownOutline size={16} style={{ position: 'absolute', right: 12, color: '#64748B' }} />
      </button>

      {open && !disabled && (
        <div
          style={{
            position: 'absolute',
            zIndex: 1060,
            top: 'calc(100% + 6px)',
            left: 0,
            right: 0,
            background: '#FFFFFF',
            border: '1px solid #CBD5E1',
            borderRadius: 10,
            boxShadow: '0 14px 30px rgba(15, 23, 42, 0.16)',
            padding: 8
          }}
        >
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Type to search..."
            className="form-control-custom"
            style={{ marginBottom: 6, height: 36, fontSize: '0.78rem' }}
          />
          <div role="listbox" style={{ maxHeight: 220, overflowY: 'auto' }}>
            {required && value ? null : (
              <button
                type="button"
                onClick={() => choose({ value: '', label: placeholder })}
                style={{
                  width: '100%',
                  border: 0,
                  background: '#FFFFFF',
                  color: '#64748B',
                  textAlign: 'left',
                  borderRadius: 7,
                  padding: '8px 10px',
                  fontSize: '0.78rem'
                }}
              >
                {placeholder}
              </button>
            )}
            {filtered.map((option) => {
              const optionValue = resolveValue(option);
              const active = String(optionValue) === String(value);
              return (
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  key={String(optionValue)}
                  onClick={() => choose(option)}
                  style={{
                    width: '100%',
                    border: 0,
                    background: active ? '#ECFDF5' : '#FFFFFF',
                    color: active ? '#047857' : '#1E293B',
                    textAlign: 'left',
                    borderRadius: 7,
                    padding: '8px 10px',
                    fontSize: '0.78rem',
                    fontWeight: active ? 700 : 500
                  }}
                >
                  {resolveLabel(option)}
                </button>
              );
            })}
            {filtered.length === 0 && (
              <div style={{ padding: '10px', color: '#94A3B8', fontSize: '0.78rem', textAlign: 'center' }}>
                {emptyText}
              </div>
            )}
          </div>
        </div>
      )}
      {required ? <input name={name} value={value} readOnly required hidden /> : null}
    </div>
  );
};

export default SearchableSelect;
