import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./SearchableSelect.css";

/**
 * Searchable dropdown select that emits `{ target: { name, value } }` on change
 * so it drops cleanly into existing form state handlers.
 */
export default function SearchableSelect({
  id,
  name,
  ariaLabel,
  value,
  onChange,
  options = [],
  placeholder = "Select an option",
  searchPlaceholder = "Type to search…",
  disabled = false,
  hasError = false,
  allowClear = false,
  variant = "apply",
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlightIndex, setHighlightIndex] = useState(0);
  const [menuStyle, setMenuStyle] = useState(null);
  const wrapRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const searchRef = useRef(null);
  const listRef = useRef(null);

  const isSearchable = options.length >= 5;

  const selectedOption = useMemo(
    () => options.find((opt) => String(opt.value) === String(value)),
    [options, value],
  );

  const filteredOptions = useMemo(() => {
    if (!isSearchable) return options;
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.label.toLowerCase().includes(q));
  }, [options, query, isSearchable]);

  useEffect(() => {
    if (disabled && open) {
      setOpen(false);
    }
  }, [disabled, open]);

  const updateMenuPosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const openUp = spaceBelow < 260 && spaceAbove > spaceBelow;
    setMenuStyle({
      position: "fixed",
      left: `${rect.left}px`,
      width: `${rect.width}px`,
      zIndex: 9999,
      ...(openUp
        ? { bottom: `${window.innerHeight - rect.top + 4}px`, top: "auto" }
        : { top: `${rect.bottom + 4}px`, bottom: "auto" }),
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    updateMenuPosition();
    window.addEventListener("scroll", updateMenuPosition, true);
    window.addEventListener("resize", updateMenuPosition);
    return () => {
      window.removeEventListener("scroll", updateMenuPosition, true);
      window.removeEventListener("resize", updateMenuPosition);
    };
  }, [open, updateMenuPosition]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event) => {
      if (
        !wrapRef.current?.contains(event.target) &&
        !menuRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setMenuStyle(null);
      return;
    }
    const idx = filteredOptions.findIndex(
      (opt) => !opt.disabled && String(opt.value) === String(value),
    );
    const firstEnabled = filteredOptions.findIndex((opt) => !opt.disabled);
    setHighlightIndex(idx >= 0 ? idx : firstEnabled);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (open && menuStyle && isSearchable) {
      requestAnimationFrame(() => searchRef.current?.focus());
    }
  }, [open, Boolean(menuStyle), isSearchable]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    const firstEnabled = filteredOptions.findIndex((opt) => !opt.disabled);
    setHighlightIndex(firstEnabled);
  }, [query, open, filteredOptions]);

  useEffect(() => {
    if (!open || highlightIndex < 0) return;
    const item = listRef.current?.children?.[highlightIndex];
    item?.scrollIntoView({ block: "nearest" });
  }, [highlightIndex, open]);

  const emitChange = (nextValue) => {
    onChange?.({ target: { name, value: nextValue } });
  };

  const selectOption = (option) => {
    if (!option || option.disabled) return;
    emitChange(String(option.value));
    setOpen(false);
    triggerRef.current?.focus();
  };

  const moveHighlight = (delta) => {
    if (filteredOptions.length === 0) return;
    let next = highlightIndex;
    for (let step = 0; step < filteredOptions.length; step++) {
      next = (next + delta + filteredOptions.length) % filteredOptions.length;
      if (!filteredOptions[next]?.disabled) {
        setHighlightIndex(next);
        return;
      }
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!open) {
        setOpen(true);
      } else {
        moveHighlight(1);
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        setOpen(true);
      } else {
        moveHighlight(-1);
      }
    } else if (event.key === "Enter" && open) {
      event.preventDefault();
      if (highlightIndex >= 0 && filteredOptions[highlightIndex]) {
        selectOption(filteredOptions[highlightIndex]);
      }
    }
  };

  return (
    <div
      ref={wrapRef}
      className={`ss-wrap ${variant === "feedback" ? "ss-wrap--feedback" : ""} ${open ? "is-open" : ""}`}
      onKeyDown={handleKeyDown}
    >
      <button
        ref={triggerRef}
        type="button"
        id={id}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className={`ss-trigger ${hasError ? "input-error" : ""}`}
      >
        <span className={`ss-value ${selectedOption ? "" : "is-placeholder"}`}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <span className="ss-actions">
          {allowClear && selectedOption && !disabled && (
            <span
              role="button"
              tabIndex={-1}
              aria-label={`Clear ${name || "selection"}`}
              className="ss-clear"
              onClick={(e) => {
                e.stopPropagation();
                emitChange("");
              }}
            >
              ×
            </span>
          )}
          <span className="ss-caret" aria-hidden="true" />
        </span>
      </button>

      {open &&
        menuStyle &&
        createPortal(
          <div
            ref={menuRef}
            style={menuStyle}
            className={`ss-menu ${variant === "feedback" ? "ss-menu--feedback" : ""}`}
            role="dialog"
            aria-label={ariaLabel || placeholder}
            onKeyDown={handleKeyDown}
          >
            {isSearchable && (
              <div className="ss-search-box">
                <svg
                  className="ss-search-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
                </svg>
                <input
                  ref={searchRef}
                  type="text"
                  className="ss-search-input"
                  placeholder={searchPlaceholder}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label={`Search ${ariaLabel || name || "options"}`}
                />
              </div>
            )}

            <ul ref={listRef} className="ss-list" role="listbox">
              {filteredOptions.length === 0 ? (
                <li className="ss-empty">No matching options</li>
              ) : (
                filteredOptions.map((opt, idx) => {
                  const isSelected = String(opt.value) === String(value);
                  const isHighlighted = idx === highlightIndex;
                  return (
                    <li
                      key={opt.value}
                      role="option"
                      aria-selected={isSelected}
                      aria-disabled={Boolean(opt.disabled)}
                      className={`ss-option ${isSelected ? "is-selected" : ""} ${
                        isHighlighted ? "is-highlighted" : ""
                      } ${opt.disabled ? "is-disabled" : ""}`}
                      onMouseEnter={() => !opt.disabled && setHighlightIndex(idx)}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        selectOption(opt);
                      }}
                    >
                      <span>{opt.label}</span>
                      {isSelected && (
                        <span className="ss-check" aria-hidden="true">
                          ✓
                        </span>
                      )}
                    </li>
                  );
                })
              )}
            </ul>
          </div>,
          document.body,
        )}
    </div>
  );
}
