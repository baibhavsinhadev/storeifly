const getPositiveInteger = (
  value: string | null,
  fallback: number,
): number | null => {
  if (value === null) return fallback;

  const parsed = Number(value);

  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    return null;
  }

  return parsed;
};

export default getPositiveInteger;
