import { useTranslation } from "react-i18next";

/** Marks every page as a demo. Ignores the pointer so it never blocks what is underneath. */
export const DemoBadge = () => {
  const { t } = useTranslation();
  return (
    <p className="pointer-events-none fixed bottom-4 end-4 z-[150] flex items-center gap-2 rounded-full bg-ink-900 px-4 py-2 text-xs font-semibold text-white shadow-2xl ring-1 ring-white/20">
      <span className="size-2 rounded-full bg-amber-400" aria-hidden="true" />
      {t("common.demoSite")}
    </p>
  );
};
