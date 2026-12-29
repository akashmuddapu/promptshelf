/**
 * Fill-in fields are the names written in curly brackets, such as {customer_name}.
 * Each distinct name becomes one box, and that box fills every place the name appears.
 *
 *   fillInFields("Hi {name}, re {product}") // ["name", "product"]
 *   fillText("Hi {name}", { name: "Ana" }) // "Hi Ana"
 */
const FIELD = /\{([^{}\n]+)\}/g;

export function fillInFields(body: string): string[] {
  const names = new Set<string>();
  for (const match of body.matchAll(FIELD)) {
    const name = match[1].trim();
    if (name) names.add(name);
  }
  return [...names];
}

/** The text with every filled field replaced. A field still empty keeps its {name} marker. */
export function fillText(body: string, values: Record<string, string>): string {
  return body.replace(FIELD, (marker, raw: string) => {
    const value = values[raw.trim()];
    return value ? value : marker;
  });
}
