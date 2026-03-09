import { type Lang, t } from "../i18n";

interface Props {
  lang: Lang;
}

export function MedicalDisclaimer({ lang }: Props) {
  return (
    <div className="disclaimer">
      <span className="disclaimer-icon">&#x26A0;</span>
      <p>{t("disclaimer", lang) as string}</p>
    </div>
  );
}
