"use strict";

// Returns a whole VND amount, or null when the entry needs correction.
function quotePrice(value) {
  if (typeof value === "number") {
    return Number.isSafeInteger(value) && value >= 0 && value <= 9_999_999_999 ? BigInt(value) : null;
  }
  if (typeof value !== "string") return null;
  const text = value.trim().replace(/\s*(?:₫|đ|vnđ|vnd)$/iu, "").replace(/[\u00a0\u202f]/g, " ");
  const digits = /^\d{1,3}([., ])\d{3}(?:\1\d{3})*$/.test(text) ? text.replace(/[., ]/g, "") : text;
  return /^\d{1,10}$/.test(digits) ? BigInt(digits) : null;
}
