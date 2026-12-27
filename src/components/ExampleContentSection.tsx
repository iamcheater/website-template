import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { orNull } from "@/api/client";
import { getActiveExampleContent } from "@/api/example-content";
import { isMediaUrl } from "@/lib/media";
import { CARD_IMAGE_SIZES } from "./constants";

export async function ExampleContentSection() {
  const items = await orNull(getActiveExampleContent(await getLocale()));
  if (!items?.length) return null;

  const t = await getTranslations("exampleContent");

  return (
    <section className="section">
      <div className="container">
        <h2>{t("title")}</h2>
        <ul className="card-grid">
          {items.map((item) => (
            <li key={item.id} className="card">
              {isMediaUrl(item.imageUrl) && (
                <div className="card__image">
                  <Image
                    src={item.imageUrl}
                    alt={item.title}
                    fill
                    sizes={CARD_IMAGE_SIZES}
                  />
                </div>
              )}
              <div className="card__body">
                <h3>{item.title}</h3>
                {item.description && (
                  <p className="card__text">{item.description}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
