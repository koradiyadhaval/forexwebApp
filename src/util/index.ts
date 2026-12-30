export function isStringArray(value: string | string[]): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

export const isNotNull = (data: unknown): boolean => {
  try {
    return (
      data !== null &&
      data !== undefined &&
      data.toString().trim().length > 0
    );
  } catch {
    return false;
  }
};
