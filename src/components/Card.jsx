import React from "react";

const HIDDEN_KEYS = new Set([
  "id",
  "created_at",
  "updated_at",
  "deleted_at",
  "user_id",
  "assigned_to",
  "property_id",
  "enquiry_id",
]);

function formatKey(key) {
  return key
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatValue(value) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.length ? value.join(", ") : "—";
  if (typeof value === "object") return JSON.stringify(value);
  const str = String(value);
  return str.length > 120 ? str.slice(0, 117) + "..." : str;
}

function pickFields(item) {
  const preferred = [
    "name",
    "full_name",
    "customer_name",
    "email",
    "phone",
    "mobile",
    "phone_number",
    "property_name",
    "property_type",
    "location",
    "city",
    "budget",
    "message",
    "requirements",
    "description",
    "status",
  ];

  const entries = [];
  const seen = new Set();
  for (const key of preferred) {
    if (key in item && !seen.has(key)) {
      entries.push([key, item[key]]);
      seen.add(key);
    }
  }

  for (const [key, value] of Object.entries(item)) {
    if (entries.length >= 8) break;
    if (seen.has(key) || HIDDEN_KEYS.has(key)) continue;
    if (value && typeof value === "object" && !Array.isArray(value)) continue;
    entries.push([key, value]);
    seen.add(key);
  }

  return entries;
}

export default function Card({ item, type }) {
  const fields = pickFields(item);
  const title =
    item.name ||
    item.full_name ||
    item.customer_name ||
    item.email ||
    type.label;
  const date = item.created_at
    ? new Date(item.created_at).toLocaleString()
    : null;

  return (
    <article className="enquiry-card" style={{ "--accent": type.accent }}>
      {date && (
        <div className="enquiry-card__header">
          <span className="enquiry-card__date">{date}</span>
        </div>
      )}
      <h3 className="enquiry-card__title">{String(title)}</h3>
      <dl className="enquiry-card__fields">
        {fields.map(([key, value]) => (
          <div className="enquiry-card__field" key={key}>
            <dt>{formatKey(key)}</dt>
            <dd>{formatValue(value)}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
