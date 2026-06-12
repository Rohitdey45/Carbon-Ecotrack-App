type SelectOption<Value extends string> = {
  label: string;
  value: Value;
};

type SelectFieldProps<Value extends string> = {
  label: string;
  onChange: (value: Value) => void;
  options: Array<SelectOption<Value>>;
  value: Value;
};

type NumberFieldProps = {
  label: string;
  max: number;
  min: number;
  onChange: (value: number) => void;
  suffix: string;
  value: number;
};

const fieldClassName =
  "h-11 rounded-md border border-white/10 bg-white/[0.06] px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30";

export function SelectField<Value extends string>({
  label,
  onChange,
  options,
  value,
}: SelectFieldProps<Value>) {
  return (
    <label className="grid gap-2 text-sm font-medium">
      {label}
      <select
        className={fieldClassName}
        onChange={(event) => onChange(event.currentTarget.value as Value)}
        value={value}
      >
        {options.map((option) => (
          <option className="bg-background text-foreground" key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function NumberField({ label, max, min, onChange, suffix, value }: NumberFieldProps) {
  const safeValue = Number.isFinite(value) ? value : min;

  return (
    <label className="grid gap-2 text-sm font-medium">
      <span className="flex items-center justify-between gap-3">
        <span>{label}</span>
        <span className="text-xs text-muted-foreground">{suffix}</span>
      </span>
      <input
        aria-label={label}
        className={fieldClassName}
        inputMode="decimal"
        max={max}
        min={min}
        onChange={(event) => onChange(clampInput(event.currentTarget.value, min, max))}
        type="number"
        value={safeValue}
      />
    </label>
  );
}

export function clampInput(rawValue: string, min: number, max: number) {
  const value = rawValue === "" ? min : Number(rawValue);

  if (!Number.isFinite(value)) {
    return min;
  }

  return Math.min(Math.max(value, min), max);
}
