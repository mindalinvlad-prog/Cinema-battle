export function renderPrimaryButton({
  id = "cb-primary-action",
  label = "",
  sublabel = "",
  variant = "primary", // "primary" | "secondary" | "gold-green" | "danger"
  disabled = false,
  className = ""
} = {}) {
  const variantClass =
    variant === "gold-green"
      ? "cb-cta-gold-green"
      : variant === "secondary"
        ? "cb-secondary-action"
        : variant === "danger"
          ? "cb-danger-btn"
          : "cb-primary-btn";

  const subHtml = sublabel
    ? `<div style="font-size:12px;font-weight:700;margin-top:2px;">${sublabel}</div>`
    : "";

  return `
    <button type="button" id="${id}" class="${variantClass} ${className}".trim() ${disabled ? "disabled" : ""}>
      <span>${label}</span>
      ${subHtml}
    </button>
  `;
}