"use client";

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export function MonthSelector({ value, onChange }: Props) {
  return (
    <input
      type="month"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-lg border border-slate-200 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none bg-white"
    />
  );
}
