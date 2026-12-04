import Link from "next/link";
import { AlertTriangle, Tags } from "lucide-react";

import { ActionForm } from "@/components/admin/action-form";
import { saveBrandAction, saveCategoryAction } from "@/lib/actions/admin-catalogue";
import { requireAdminPage } from "@/lib/admin/guard";
import { getAdminCategories } from "@/lib/admin/queries";

export const metadata = { title: "Catégories & marques" };

export default async function AdminCategoriesPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminPage("catalogue.manage");
  const params = await searchParams;
  const editCategoryId =
    typeof params.editCategory === "string" ? params.editCategory : "";
  const editBrandId = typeof params.editBrand === "string" ? params.editBrand : "";
  const result = await getAdminCategories();

  if (!result.ok) {
    return (
      <div className="notice notice-error" role="alert">
        <AlertTriangle size={16} aria-hidden="true" />
        <div>
          <strong>Catégories indisponibles</strong>
          {result.message}
        </div>
      </div>
    );
  }

  const editingCategory = result.data.categories.find(
    (category) => category.id === editCategoryId
  );
  const editingBrand = result.data.brands.find((brand) => brand.id === editBrandId);

  return (
    <>
      <div className="admin-section-heading">
        <div>
          <h1>Catégories & marques</h1>
          <p>Structure du catalogue. Les compteurs sont calculés sur les produits réels.</p>
        </div>
      </div>

      <div className="admin-grid-2">
        <section className="admin-section" id="category-form">
          <div className="admin-section-heading">
            <div>
              <h2>{editingCategory ? "Modifier la catégorie" : "Nouvelle catégorie"}</h2>
              <p>Noms obligatoires dans les trois langues.</p>
            </div>
            {editingCategory ? (
              <Link href="/admin/categories" className="admin-link">
                Annuler
              </Link>
            ) : null}
          </div>
          <ActionForm
            action={saveCategoryAction}
            submitLabel={editingCategory ? "Enregistrer" : "Créer la catégorie"}
            hiddenFields={editingCategory ? { id: editingCategory.id } : undefined}
          >
            <div className="form-grid">
              <div className="field">
                <label htmlFor="category-name-fr">Nom (français) *</label>
                <input
                  id="category-name-fr"
                  name="nameFr"
                  defaultValue={editingCategory?.name_fr ?? ""}
                  maxLength={120}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="category-name-ar">Nom (arabe) *</label>
                <input
                  id="category-name-ar"
                  name="nameAr"
                  dir="rtl"
                  defaultValue={editingCategory?.name_ar ?? ""}
                  maxLength={120}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="category-name-en">Nom (anglais) *</label>
                <input
                  id="category-name-en"
                  name="nameEn"
                  defaultValue={editingCategory?.name_en ?? ""}
                  maxLength={120}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="category-slug">Slug *</label>
                <input
                  id="category-slug"
                  name="slug"
                  defaultValue={editingCategory?.slug ?? ""}
                  maxLength={80}
                  pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="category-sort">Ordre d’affichage *</label>
                <input
                  id="category-sort"
                  name="sortOrder"
                  type="number"
                  min={0}
                  step={1}
                  defaultValue={editingCategory?.sort_order ?? 100}
                  required
                />
              </div>
              <div className="field span-2">
                <label htmlFor="category-desc-fr">Description (français)</label>
                <textarea
                  id="category-desc-fr"
                  name="descriptionFr"
                  defaultValue={editingCategory?.description_fr ?? ""}
                  maxLength={1000}
                  rows={2}
                />
              </div>
              <div className="field span-2">
                <label htmlFor="category-desc-ar">Description (arabe)</label>
                <textarea
                  id="category-desc-ar"
                  name="descriptionAr"
                  dir="rtl"
                  defaultValue={editingCategory?.description_ar ?? ""}
                  maxLength={1000}
                  rows={2}
                />
              </div>
              <div className="field span-2">
                <label htmlFor="category-desc-en">Description (anglais)</label>
                <textarea
                  id="category-desc-en"
                  name="descriptionEn"
                  defaultValue={editingCategory?.description_en ?? ""}
                  maxLength={1000}
                  rows={2}
                />
              </div>
            </div>
            <label className="checkbox-row">
              <input
                type="checkbox"
                name="isActive"
                defaultChecked={editingCategory ? editingCategory.is_active : true}
              />
              Catégorie active
            </label>
          </ActionForm>
        </section>

        <section className="admin-section" id="brand-form">
          <div className="admin-section-heading">
            <div>
              <h2>{editingBrand ? "Modifier la marque" : "Nouvelle marque"}</h2>
              <p>Les marques restent optionnelles sur les produits.</p>
            </div>
            {editingBrand ? (
              <Link href="/admin/categories" className="admin-link">
                Annuler
              </Link>
            ) : null}
          </div>
          <ActionForm
            action={saveBrandAction}
            submitLabel={editingBrand ? "Enregistrer" : "Créer la marque"}
            hiddenFields={editingBrand ? { id: editingBrand.id } : undefined}
          >
            <div className="form-grid">
              <div className="field">
                <label htmlFor="brand-name">Nom de la marque *</label>
                <input
                  id="brand-name"
                  name="name"
                  defaultValue={editingBrand?.name ?? ""}
                  maxLength={120}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="brand-slug">Slug *</label>
                <input
                  id="brand-slug"
                  name="slug"
                  defaultValue={editingBrand?.slug ?? ""}
                  maxLength={80}
                  pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                  required
                />
              </div>
            </div>
            <label className="checkbox-row">
              <input
                type="checkbox"
                name="isActive"
                defaultChecked={editingBrand ? editingBrand.is_active : true}
              />
              Marque active
            </label>
          </ActionForm>
        </section>
      </div>

      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <h2>
              <Tags size={16} aria-hidden="true" /> Catégories
            </h2>
            <p>{result.data.categories.length} catégories.</p>
          </div>
        </div>
        {result.data.categories.length === 0 ? (
          <div className="admin-empty">
            <Tags size={24} aria-hidden="true" />
            <b>Aucune catégorie</b>
            <span>Créez une catégorie pour commencer le catalogue.</span>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Catégorie</th>
                  <th>Slug</th>
                  <th>Ordre</th>
                  <th className="num">Produits</th>
                  <th>Actif</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {result.data.categories.map((category) => (
                  <tr key={category.id}>
                    <td>
                      <span className="primary">{category.name_fr}</span>
                      <span className="sub" dir="rtl">
                        {category.name_ar}
                      </span>
                    </td>
                    <td>{category.slug}</td>
                    <td>{category.sort_order}</td>
                    <td className="num">{category.product_count}</td>
                    <td>{category.is_active ? "Oui" : "Non"}</td>
                    <td className="actions">
                      <Link href={`/admin/categories?editCategory=${category.id}#category-form`}>
                        Modifier
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <h2>Marques</h2>
            <p>{result.data.brands.length} marques.</p>
          </div>
        </div>
        {result.data.brands.length === 0 ? (
          <div className="admin-empty">
            <b>Aucune marque</b>
            <span>Les marques sont optionnelles.</span>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Marque</th>
                  <th>Slug</th>
                  <th className="num">Produits</th>
                  <th>Actif</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {result.data.brands.map((brand) => (
                  <tr key={brand.id}>
                    <td>
                      <span className="primary">{brand.name}</span>
                    </td>
                    <td>{brand.slug}</td>
                    <td className="num">{brand.product_count}</td>
                    <td>{brand.is_active ? "Oui" : "Non"}</td>
                    <td className="actions">
                      <Link href={`/admin/categories?editBrand=${brand.id}#brand-form`}>
                        Modifier
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
