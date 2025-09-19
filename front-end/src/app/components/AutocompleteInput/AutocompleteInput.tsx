"use client";
import "./autocomplete-input.css";
import { useCallback, useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { SearchInput } from "../SearchInput/SearchInput";

export interface SuggestionsItem<T> {
  title: string;
  subtitle?: string;
  value: T;
}

export type OnSelect<T> = (item: T) => void;

interface State<T> {
  value: string;
  limit: number;
  focusedItem?: SuggestionsItem<T>;
  keyBoardFocusPosition: number;
  isVisible?: boolean;
}

interface Props<T> {
  isLoading?: boolean;
  suggestions?: SuggestionsItem<T>[];
  limit?: number;
  placeholder?: string;
  onChange?: (value: string) => void;
  onSelect?: OnSelect<T>;
}

export function AutocompleteInput<T>({
  suggestions,
  isLoading,
  placeholder,
  limit = 10,
  onChange,
  onSelect,
}: Props<T>) {
  const [state, setState] = useState<State<T>>({
    value: "",
    isVisible: false,
    keyBoardFocusPosition: -1,
    limit,
  });
  const ref = useRef<HTMLDivElement>(null);

  const handleSelect = useCallback(
    (item: SuggestionsItem<T>) => {
      console.log("Selected item:", item);
      onSelect?.(item.value);
      setState((prev) => ({
        ...prev,
        value: item.title,
        keyBoardFocusPosition: -1,
        isVisible: false,
      }));
    },
    [onSelect],
  );

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      console.log("Key down event:", event.key);
      if (!suggestions || suggestions.length === 0) return;
      if (event.key === "ArrowDown") {
        event.preventDefault();
        console.log(
          "Current position:",
          state.keyBoardFocusPosition,
          state.limit,
        );
        setState((prev) => ({
          ...prev,
          keyBoardFocusPosition: Math.min(
            prev.keyBoardFocusPosition + 1,
            Math.min(suggestions.length - 1, prev.limit - 1),
          ),
          limit:
            prev.keyBoardFocusPosition === prev.limit - 1
              ? prev.limit + limit
              : prev.limit,
        }));
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setState((prev) => ({
          ...prev,
          keyBoardFocusPosition: Math.max(prev.keyBoardFocusPosition - 1, 0),
        }));
      } else if (event.key === "Enter") {
        event.preventDefault();
        if (
          state.keyBoardFocusPosition >= 0 &&
          state.keyBoardFocusPosition < suggestions.length
        ) {
          const selectedItem = suggestions[state.keyBoardFocusPosition];
          handleSelect(selectedItem);
          setState((prev) => ({ ...prev, keyBoardFocusPosition: -1 }));
        }
      } else if (event.key === "Escape") {
        event.preventDefault();
        setState((prev) => ({
          ...prev,
          keyBoardFocusPosition: -1,
          isVisible: false,
        }));
      }
    },
    [suggestions, limit, state.keyBoardFocusPosition, handleSelect],
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setState((prev) => ({
        ...prev,
        value: e.target.value,
        keyBoardFocusPosition: -1,
      }));
    },
    [],
  );

  const handleMouseOverItem = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      const parent = e.currentTarget.parentElement;
      const index = parent
        ? Array.from(parent.children).indexOf(e.currentTarget)
        : -1;
      setState((prev) => ({ ...prev, keyBoardFocusPosition: index }));
    },
    [],
  );

  const handleClickOutside = useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setState((prev) => ({
          ...prev,
          keyBoardFocusPosition: -1,
          isVisible: false,
        }));
      }
    },
    [],
  );

  const handleMore = useCallback((e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setState((prev) => ({ ...prev, limit: prev.limit + limit }));
  }, []);

  const handleClear = useCallback(() => {
    setState((prev) => ({
      ...prev,
      value: "",
      keyBoardFocusPosition: -1,
      isVisible: false,
    }));
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      console.log("Fetch suggestions for:", state.value);
      onChange?.(state.value);
    }, 300);
    return () => clearTimeout(timeout);
  }, [state.value, onChange]);

  useEffect(() => {
    setState((prev) => ({
      ...prev,
      focusedItem: suggestions?.[state.keyBoardFocusPosition],
    }));
  }, [state.keyBoardFocusPosition, suggestions]);

  useEffect(() => {
    if (!suggestions || suggestions.length === 0) {
      setState((prev) => ({
        ...prev,
        keyBoardFocusPosition: -1,
        isVisible: false,
        limit,
      }));
    } else {
      setState((prev) => ({ ...prev, isVisible: true }));
    }
  }, [suggestions]);

  return (
    <>
      <div className="autocomplete-input" ref={ref} onKeyDown={handleKeyDown}>
        <div className="autocomplete-input_input-wrapper">
          <SearchInput
            name="autocomplete"
            placeholder={placeholder}
            isLoading={isLoading}
            value={state.focusedItem?.title || state.value}
            onChange={handleInputChange}
            onFocus={() => setState((prev) => ({ ...prev, isVisible: true }))}
            onClear={handleClear}
          />
        </div>
        {state.isVisible && suggestions && suggestions.length > 0 && (
          <ul className="autocomplete-input_suggestions">
            {suggestions.slice(0, state.limit).map((suggestion, index) => (
              <li
                key={index}
                className={clsx(
                  "suggestion-item",
                  index === state.keyBoardFocusPosition && "hover",
                )}
                onClick={() => handleSelect(suggestion)}
                onMouseMove={handleMouseOverItem}
              >
                <h4>{suggestion.title}</h4>
                {suggestion.subtitle && <p>{suggestion.subtitle}</p>}
              </li>
            ))}
            {suggestions.length > state.limit && (
              <li className="suggestion-item more">
                <a href="#" onClick={handleMore}>
                  ...and {suggestions.length - state.limit} more
                </a>
              </li>
            )}
          </ul>
        )}
      </div>

      {state.isVisible && (
        <div
          className="autocomplete-input_outside"
          onClick={handleClickOutside}
        ></div>
      )}
    </>
  );
}
