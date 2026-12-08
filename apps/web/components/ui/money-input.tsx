"use client";

import type { ChangeEvent } from "react";

type MoneyInputProps = {
  id: string;
  value: string;
  onChange: (amountText: string) => void;
  editing?: boolean;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
};

const mexicanPesoFormat = new Intl.NumberFormat("es-MX", {
  currency: "MXN",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function limitToTwoDecimals(typedValue: string) {
  const digitsAndDecimalPoint = typedValue.replace(/[^\d.]/g, "");
  const [wholePesos, ...decimalPieces] = digitsAndDecimalPoint.split(".");

  if (decimalPieces.length === 0) return wholePesos;

  const cents = decimalPieces.join("").slice(0, 2);
  return `${wholePesos}.${cents}`;
}

function parsePesos(amountText: string) {
  const plainAmount = limitToTwoDecimals(amountText);
  if (plainAmount === "" || plainAmount === ".") return null;

  const numericAmount = Number(plainAmount);
  if (Number.isNaN(numericAmount)) return null;

  return numericAmount;
}

export function MoneyInput({
  id,
  value,
  onChange,
  required,
  disabled,
  className,
  placeholder = "$0.00",
}: MoneyInputProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(limitToTwoDecimals(event.target.value));
  }

  function handleFocus() {
    const alreadyPlain = !value.includes("$") && !value.includes(",");
    if (alreadyPlain) return;

    const numericAmount = parsePesos(value);
    if (numericAmount === null) return;

    onChange(numericAmount.toFixed(2));
  }

  function handleBlur() {
    if (value.trim() === "") return;

    const numericAmount = parsePesos(value);
    if (numericAmount === null) {
      onChange("");
      return;
    }

    onChange(mexicanPesoFormat.format(numericAmount));
  }

  return (
    <input
      id={id}
      type="text"
      inputMode="decimal"
      autoComplete="off"
      required={required}
      placeholder={placeholder}
      value={value}
      onChange={handleChange}
      onFocus={handleFocus}
      onBlur={handleBlur}
      disabled={disabled}
      className={[
        className,
        disabled ? "cursor-not-allowed" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    />
  );
}
