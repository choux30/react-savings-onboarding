// ABA weights repeat across the three groups of three digits.
export function validRouting(value: string) {
  if (!/^\d{9}$/.test(value) || value === "000000000") return false;
  return (
    [...value].reduce(
      (sum, digit, i) =>
        sum + Number(digit) * (i % 3 === 0 ? 3 : i % 3 === 1 ? 7 : 1),
      0,
    ) %
      10 ===
    0
  );
}
