import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface CurrencySelectorProps {
  value: string;
  onChange: (value: string) => void;
}

export default function CurrencySelector({ value, onChange }: CurrencySelectorProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-[120px] bg-slate-800 border-slate-700 text-white">
        <SelectValue placeholder="Currency" />
      </SelectTrigger>
      <SelectContent className="bg-slate-800 border-slate-700">
        <SelectItem value="USD" className="text-white hover:bg-slate-700">USD ($)</SelectItem>
        <SelectItem value="GBP" className="text-white hover:bg-slate-700">GBP (£)</SelectItem>
        <SelectItem value="EUR" className="text-white hover:bg-slate-700">EUR (€)</SelectItem>
      </SelectContent>
    </Select>
  );
}