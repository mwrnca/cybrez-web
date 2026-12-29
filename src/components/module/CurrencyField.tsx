import { Field } from "@/components/module";

const CURRENCIES = ["KES", "UGX", "TZS", "RWF", "ETB", "USD", "EUR", "GBP", "NGN", "ZAR"];

export function CurrencyField({
  value,
  onChange,
}: {
  value: string;
  onChange: (currency: string) => void;
}) {
  const known = CURRENCIES.includes(value) ? CURRENCIES : [value, ...CURRENCIES];
  return (
    <Field label="Currency (fixed after the first order or priced booking)">
      <select
        className="cybrez-select"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {known.map((currency) => (
          <option key={currency}>{currency}</option>
        ))}
      </select>
    </Field>
  );
}
