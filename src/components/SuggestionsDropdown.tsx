"use client";

import { Suggestion } from "@/types/paper";

interface SuggestionDropdownProps {
    suggestions: Suggestion[];
    highlightedIndex: number;
    onSelect: (title: string) => void;
    onHighlight: (index: number) => void;
}

export default function SuggestionsDropdown({
    suggestions,
    highlightedIndex,
    onSelect,
    onHighlight,
}: SuggestionDropdownProps) {
    if (suggestions.length === 0) return null;

    return (
        <ul
            id="search-suggestions-listbox"
            role="listbox"
            className="absolute left-0 right-0 z-50 w-full overflow-hidden rounded-b-xl border border-t-0 border-slate-300 bg-white shadow-lg dark:border-slate-600 dark:bg-slate-800"
        >
            {suggestions.map((suggestion, index) => (
                <li key={suggestion.id} role="option" aria-selected={index === highlightedIndex}>
                    <button
                        id={`search-suggestion-${suggestion.id}`}
                        type="button"
                        onMouseDown={(e) => {
                            e.preventDefault();
                            onSelect(suggestion.title);
                        }}
                        onMouseEnter={() => onHighlight(index)}
                        className={`w-full px-4 py-2 text-left text-sm ${
                            index === highlightedIndex
                                ? "bg-blue-50 text-blue-900 dark:bg-slate-700 dark:text-slate-100"
                                : "text-slate-700 dark:text-slate-200"
                        }`}
                    >
                        {suggestion.title}
                    </button>
                </li>
            ))}
        </ul>
    );
}