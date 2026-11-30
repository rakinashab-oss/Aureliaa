import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export function Accordion({ items = [], allowMultiple = false, defaultOpenIndex = 0 }) {
  const [openIndices, setOpenIndices] = useState(
    defaultOpenIndex !== null ? [defaultOpenIndex] : []
  );

  const toggle = (idx) => {
    if (allowMultiple) {
      setOpenIndices((prev) =>
        prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
      );
    } else {
      setOpenIndices((prev) => (prev.includes(idx) ? [] : [idx]));
    }
  };

  return (
    <div className="divide-y divide-[#EAE3D9] border-y border-[#EAE3D9]">
      {items.map((item, idx) => {
        const isOpen = openIndices.includes(idx);
        return (
          <div key={item.title || idx} className="py-3">
            <button
              type="button"
              onClick={() => toggle(idx)}
              className="w-full flex items-center justify-between text-left py-2 text-sm font-medium text-[#1E1D1B] hover:text-[#9E6D65] transition-colors cursor-pointer group"
              aria-expanded={isOpen}
            >
              <span className="font-sans font-medium tracking-wide">{item.title}</span>
              <ChevronDown
                size={16}
                className={`text-[#7A736B] transition-transform duration-200 group-hover:text-[#9E6D65] ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {isOpen && (
              <div className="pt-2 pb-3 text-xs sm:text-sm text-[#5C554E] leading-relaxed font-sans">
                {typeof item.content === 'string' ? (
                  <p className="whitespace-pre-line">{item.content}</p>
                ) : (
                  item.content
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
