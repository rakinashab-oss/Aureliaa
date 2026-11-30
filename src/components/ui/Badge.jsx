import React from 'react';

export function Badge({ variant = 'neutral', children, className = '' }) {
  const variants = {
    neutral: 'bg-[#F2ECE5] text-[#3D3833] border-[#E5DDD2]',
    authentic: 'bg-[#F4ECE9] text-[#7D514A] border-[#E8D7D3]',
    sale: 'bg-[#7D514A] text-[#FAF8F5] border-[#7D514A]',
    bestseller: 'bg-[#222120] text-[#FAF8F5] border-[#222120]',
    new: 'bg-[#EBF0EB] text-[#3E5240] border-[#D4E0D5]',
    soldout: 'bg-[#EDEAE5] text-[#8C847A] border-[#DFD9D0]'
  };

  const baseStyle = 'inline-flex items-center text-[10px] uppercase font-sans font-medium px-2 py-0.5 rounded-[2px] border tracking-wide';

  return (
    <span className={`${baseStyle} ${variants[variant] || variants.neutral} ${className}`}>
      {children}
    </span>
  );
}
