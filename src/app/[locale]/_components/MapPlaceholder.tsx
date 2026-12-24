import { ButtonLink } from "@/design-system/components";
import { Text } from "@/design-system/primitives";
import { t, type Locale } from "@/content/ui-strings";
import { churchLocation, churchMapLink } from "@/content/church";
import styles from "../public.module.css";

/**
 * Map slot on Contact (owner requirement: a map only after the church's location is verified;
 * never invented coordinates or an address). `churchLocation` is null until the owner supplies and
 * approves them (src/content/church.ts), so this shows the placeholder; nothing loads from any map
 * service.
 */
export function MapPlaceholder({ locale }: { locale: Locale }) {
  if (churchLocation === null) {
    return (
      <div className={styles.map} data-map="placeholder">
        {churchMapLink ? (
          <ButtonLink href={churchMapLink} variant="secondary" large rel="noopener noreferrer" data-map-link>Google Maps</ButtonLink>
        ) : null}
        <Text variant="small" tone="secondary">{t("map.placeholder", locale)}</Text>
      </div>
    );
  }
  return null;
}
