import Image from "next/image";
import Link from "next/link";

import { ActionForm } from "@/components/admin/action-form";
import { saveProductAction } from "@/lib/actions/admin-catalogue";

const REGULATORY_CLASSES = [
  ["otc", "Médicament OTC"],
  ["parapharmacy", "Parapharmacie"],
  ["medical_device", "Dispositif médical"],
  ["supplement", "Complément alimentaire"],
  ["prescription", "Sur ordonnance"],
  ["controlled", "Contrôlé"]
] as const;

export interface ProductImages {
  id: string;
  url: string;
  alt_text: string;
}

function value(
  product: Record<string, unknown> | null | undefined,
  key: string,
  fallback = ""
): string {
  const raw = product?.[key];
  return raw === null || raw === undefined ? fallback : String(raw);
}

function checked(product: Record<string, unknown> | null | undefined, key: string): boolean {
  return Boolean(product?.[key]);
}

export function ProductForm({
  product,
  images = [],
  categories,
  brands
}: {
  product?: Record<string, unknown> | null;
  images?: ProductImages[];
  categories: Array<{ id: string; name_fr: string; is_active: boolean }>;
  brands: Array<{ id: string; name: string; is_active: boolean }>;
}) {
  const editing = Boolean(product?.id);

  return (
    <div className="admin-grid-side">
      <ActionForm
        action={saveProductAction}
        submitLabel={editing ? "Enregistrer les modifications" : "Créer le produit"}
        hiddenFields={editing ? { productId: String(product?.id) } : undefined}
        confirmMessage={
          editing ? "Enregistrer les modifications de ce produit ?" : undefined
        }
      >
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <h2>Identité produit</h2>
              <p>Référence interne et noms affichés dans les trois langues.</p>
            </div>
          </div>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="product-sku">SKU *</label>
              <input
                id="product-sku"
                name="sku"
                defaultValue={value(product, "sku")}
                maxLength={64}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="product-slug">Slug *</label>
              <input
                id="product-slug"
                name="slug"
                defaultValue={value(product, "slug")}
                maxLength={80}
                pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                required
              />
              <small>Minuscules, chiffres et tirets.</small>
            </div>
            <div className="field">
              <label htmlFor="product-name-fr">Nom (français) *</label>
              <input
                id="product-name-fr"
                name="nameFr"
                defaultValue={value(product, "name_fr")}
                maxLength={180}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="product-name-ar">Nom (arabe) *</label>
              <input
                id="product-name-ar"
                name="nameAr"
                dir="rtl"
                defaultValue={value(product, "name_ar")}
                maxLength={180}
                required
              />
            </div>
            <div className="field span-2">
              <label htmlFor="product-name-en">Nom (anglais) *</label>
              <input
                id="product-name-en"
                name="nameEn"
                defaultValue={value(product, "name_en")}
                maxLength={180}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="product-category">Catégorie *</label>
              <select
                id="product-category"
                name="categoryId"
                defaultValue={value(product, "category_id")}
                required
              >
                <option value="">— Choisir —</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name_fr}
                    {category.is_active ? "" : " (inactive)"}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="product-brand">Marque</label>
              <select
                id="product-brand"
                name="brandId"
                defaultValue={value(product, "brand_id")}
              >
                <option value="">— Aucune —</option>
                {brands.map((brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.name}
                    {brand.is_active ? "" : " (inactive)"}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <h2>Descriptions</h2>
              <p>Textes affichés sur la fiche produit. Laissez vide si non disponible.</p>
            </div>
          </div>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="product-short-fr">Accroche (français)</label>
              <textarea
                id="product-short-fr"
                name="shortDescriptionFr"
                defaultValue={value(product, "short_description_fr")}
                maxLength={500}
                rows={2}
              />
            </div>
            <div className="field">
              <label htmlFor="product-short-ar">Accroche (arabe)</label>
              <textarea
                id="product-short-ar"
                name="shortDescriptionAr"
                dir="rtl"
                defaultValue={value(product, "short_description_ar")}
                maxLength={500}
                rows={2}
              />
            </div>
            <div className="field span-2">
              <label htmlFor="product-short-en">Accroche (anglais)</label>
              <textarea
                id="product-short-en"
                name="shortDescriptionEn"
                defaultValue={value(product, "short_description_en")}
                maxLength={500}
                rows={2}
              />
            </div>
            <div className="field">
              <label htmlFor="product-desc-fr">Description (français)</label>
              <textarea
                id="product-desc-fr"
                name="descriptionFr"
                defaultValue={value(product, "description_fr")}
                maxLength={5000}
                rows={5}
              />
            </div>
            <div className="field">
              <label htmlFor="product-desc-ar">Description (arabe)</label>
              <textarea
                id="product-desc-ar"
                name="descriptionAr"
                dir="rtl"
                defaultValue={value(product, "description_ar")}
                maxLength={5000}
                rows={5}
              />
            </div>
            <div className="field span-2">
              <label htmlFor="product-desc-en">Description (anglais)</label>
              <textarea
                id="product-desc-en"
                name="descriptionEn"
                defaultValue={value(product, "description_en")}
                maxLength={5000}
                rows={4}
              />
            </div>
          </div>
        </section>

        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <h2>Prix, statut et conformité</h2>
              <p>
                Les produits sur ordonnance ou contrôlés ne peuvent jamais être vendus en
                ligne. Cette règle est aussi appliquée par la base de données.
              </p>
            </div>
          </div>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="product-price">Prix de vente (DZD) *</label>
              <input
                id="product-price"
                name="priceDzd"
                type="number"
                min="0"
                step="0.01"
                defaultValue={value(product, "price_dzd", "0")}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="product-cost">Coût d’achat (DZD)</label>
              <input
                id="product-cost"
                name="costDzd"
                type="number"
                min="0"
                step="0.01"
                defaultValue={value(product, "cost_dzd")}
              />
            </div>
            <div className="field">
              <label htmlFor="product-regulatory">Classe réglementaire *</label>
              <select
                id="product-regulatory"
                name="regulatoryClass"
                defaultValue={value(product, "regulatory_class", "otc")}
                required
              >
                {REGULATORY_CLASSES.map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="product-status">Statut *</label>
              <select
                id="product-status"
                name="status"
                defaultValue={value(product, "status", "draft")}
                required
              >
                <option value="draft">Brouillon</option>
                <option value="active">Actif</option>
                <option value="archived">Archivé</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="product-threshold">Seuil de stock bas *</label>
              <input
                id="product-threshold"
                name="lowStockThreshold"
                type="number"
                min="0"
                step="1"
                defaultValue={value(product, "low_stock_threshold", "10")}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="product-image">Image produit</label>
              <input
                id="product-image"
                name="image"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
              />
              <small>JPEG, PNG, WebP ou AVIF · 5 Mo maximum. Remplace l’image existante.</small>
            </div>
            <div className="field span-2">
              <label htmlFor="product-image-alt">Texte alternatif de l’image</label>
              <input
                id="product-image-alt"
                name="imageAlt"
                maxLength={200}
                defaultValue={images[0]?.alt_text ?? ""}
              />
            </div>
          </div>
          <div className="checkbox-grid">
            <label className="checkbox-row">
              <input
                type="checkbox"
                name="requiresPrescription"
                defaultChecked={checked(product, "requires_prescription")}
              />
              Ordonnance requise
            </label>
            <label className="checkbox-row">
              <input
                type="checkbox"
                name="isOnlineSellable"
                defaultChecked={checked(product, "is_online_sellable")}
              />
              Vendable en ligne
            </label>
            <label className="checkbox-row">
              <input
                type="checkbox"
                name="isFeatured"
                defaultChecked={checked(product, "is_featured")}
              />
              Mettre en avant
            </label>
          </div>
        </section>
      </ActionForm>

      <aside>
        {images.length > 0 ? (
          <section className="admin-section">
            <div className="admin-section-heading">
              <div>
                <h2>Image actuelle</h2>
                <p>Une seule image principale par produit.</p>
              </div>
            </div>
            <div className="admin-image-preview">
              <Image
                src={images[0].url}
                alt={images[0].alt_text || "Image produit"}
                width={360}
                height={360}
                style={{ objectFit: "cover", width: "100%", height: "auto" }}
              />
            </div>
          </section>
        ) : (
          <section className="admin-section">
            <div className="admin-empty">
              <b>Aucune image</b>
              <span>Ajoutez une image depuis le formulaire.</span>
            </div>
          </section>
        )}

        <section className="admin-section">
          <h2>Après enregistrement</h2>
          <p className="admin-muted">
            Le produit reste invisible dans la boutique tant que son statut n’est pas
            « actif » et qu’il n’est pas marqué vendable en ligne.
          </p>
          <Link href="/admin/products" className="admin-link">
            Retour au catalogue
          </Link>
        </section>
      </aside>
    </div>
  );
}
