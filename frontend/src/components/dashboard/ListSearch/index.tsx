import { Search } from "lucide-react";
import s from "./ListSearch.module.css";

interface ListSearchProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
}

export function ListSearch({ value, onChange, label }: ListSearchProps) {
  return (
    <label className={s.root}>
      <Search size={16} aria-hidden />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={label}
        aria-label={label}
      />
    </label>
  );
}
