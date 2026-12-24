import styles from "./text-field.module.css";

/** "Required" / "Optional" at the end of a field's label. Read aloud in brackets: "Name (Required)". */
export function Requirement({ text }: { text?: string }) {
  if (!text) return null;
  return <span className={styles.requirement}><span className="ds-visually-hidden"> (</span>{text}<span className="ds-visually-hidden">)</span></span>;
}
