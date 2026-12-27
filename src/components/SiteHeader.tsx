import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PATHNAMES } from "@/lib/constants";
import { LocaleSwitcher } from "./LocaleSwitcher";

export async function SiteHeader() {
  const t = await getTranslations();

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link href={PATHNAMES.HOME} className="site-header__brand">
          {t("brand.name")}
        </Link>
        <div className="site-header__actions">
          <nav aria-label={t("nav.label")}>
            <Link href={PATHNAMES.CONTACT} className="site-header__link">
              {t("nav.contact")}
            </Link>
          </nav>
          <LocaleSwitcher />
        </div>
      </div>
    </header>
  );
}
