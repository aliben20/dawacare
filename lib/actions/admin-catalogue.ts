"use server";

import { randomUUID } from "node:crypto";

import { revalidatePath } from "next/cache";

import { adminErrorState, failure, success } from "@/lib/admin/action-helpers";
import { writeAudit } from "@/lib/admin/audit";
import { requireStaffPermission } from "@/lib/auth/session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { ActionState } from "@/lib/actions/types";
import {
  brandSchema,
  categorySchema,
  productSchema
} from "@/lib/validation/schemas";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function nullable(value: string | undefined): string | null {
  return value && value.length > 0 ? value : null;
}

export async function saveProductAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const staff = await requireStaffPermission("catalogue.manage");
    const productId = String(formData.get("productId") ?? "");
    const editing = /^[0-9a-f-]{36}$/i.test(productId);

    const parsed = productSchema.safeParse({
      sku: formData.get("sku"),
      slug: formData.get("slug"),
      nameFr: formData.get("nameFr"),
      nameAr: formData.get("nameAr"),
      nameEn: formData.get("nameEn"),
      shortDescriptionFr: formData.get("shortDescriptionFr"),
      shortDescriptionAr: formData.get("shortDescriptionAr"),
      shortDescriptionEn: formData.get("shortDescriptionEn"),
      descriptionFr: formData.get("descriptionFr"),
      descriptionAr: formData.get("descriptionAr"),
      descriptionEn: formData.get("descriptionEn"),
      categoryId: formData.get("categoryId"),
      brandId: formData.get("brandId") || undefined,
      priceDzd: formData.get("priceDzd"),
      costDzd: formData.get("costDzd") || undefined,
      regulatoryClass: formData.get("regulatoryClass"),
      requiresPrescription: formData.get("requiresPrescription") === "on",
      isOnlineSellable: formData.get("isOnlineSellable") === "on",
      lowStockThreshold: formData.get("lowStockThreshold"),
      status: formData.get("status"),
      isFeatured: formData.get("isFeatured") === "on"
    });

    if (!parsed.success) {
      const first = parsed.error.issues[0];
      return failure(first ? `Données invalides : ${first.message}` : "Données invalides.");
    }

    const data = parsed.data;
    const restricted = data.regulatoryClass === "prescription" || data.regulatoryClass === "controlled";
    if (restricted && !data.requiresPrescription) {
      return failure("Un produit sur ordonnance doit être marqué comme nécessitant une ordonnance.");
    }
    if (restricted && data.isOnlineSellable) {
      return failure("Un produit sur ordonnance ou contrôlé ne peut pas être vendu en ligne.");
    }

    const admin = createSupabaseAdminClient();
    const payload = {
      sku: data.sku,
      slug: data.slug,
      name_fr: data.nameFr,
      name_ar: data.nameAr,
      name_en: data.nameEn,
      short_description_fr: nullable(data.shortDescriptionFr),
      short_description_ar: nullable(data.shortDescriptionAr),
      short_description_en: nullable(data.shortDescriptionEn),
      description_fr: nullable(data.descriptionFr),
      description_ar: nullable(data.descriptionAr),
      description_en: nullable(data.descriptionEn),
      category_id: data.categoryId,
      brand_id: data.brandId ?? null,
      price_dzd: data.priceDzd,
      cost_dzd: data.costDzd ?? null,
      regulatory_class: data.regulatoryClass,
      requires_prescription: data.requiresPrescription,
      is_online_sellable: data.isOnlineSellable,
      low_stock_threshold: data.lowStockThreshold,
      status: data.status,
      is_featured: data.isFeatured
    };

    let savedId = productId;
    let before: Record<string, unknown> | null = null;

    if (editing) {
      const { data: current } = await admin
        .from("products")
        .select("sku, slug, price_dzd, status, is_featured, is_online_sellable")
        .eq("id", productId)
        .maybeSingle();
      if (!current) return failure("Produit introuvable.");
      before = current as Record<string, unknown>;

      const { error } = await admin.from("products").update(payload).eq("id", productId);
      if (error) return adminErrorState(error);
    } else {
      const { data: inserted, error } = await admin
        .from("products")
        .insert({ ...payload, created_by: staff.userId })
        .select("id")
        .single();
      if (error || !inserted) return adminErrorState(error ?? new Error("INSERT_FAILED"));
      savedId = String(inserted.id);
    }

    const image = formData.get("image");
    const imageAlt = String(formData.get("imageAlt") ?? "").trim().slice(0, 200);
    if (image instanceof File && image.size > 0) {
      if (!IMAGE_TYPES.includes(image.type)) {
        return failure("Format d’image non accepté (JPEG, PNG, WebP ou AVIF).");
      }
      if (image.size > MAX_IMAGE_BYTES) {
        return failure("L’image dépasse 5 Mo.");
      }

      const extension =
        image.type === "image/png"
          ? "png"
          : image.type === "image/webp"
            ? "webp"
            : image.type === "image/avif"
              ? "avif"
              : "jpg";
      const path = `${savedId}/${randomUUID()}.${extension}`;
      const { error: uploadError } = await admin.storage
        .from("product-images")
        .upload(path, await image.arrayBuffer(), {
          contentType: image.type,
          upsert: false,
          cacheControl: "31536000"
        });

      if (uploadError) return failure(`Téléversement impossible : ${uploadError.message}`);

      const { data: publicUrl } = admin.storage.from("product-images").getPublicUrl(path);

      const { data: oldImages } = await admin
        .from("product_images")
        .select("id, url")
        .eq("product_id", savedId);

      if (oldImages?.length) {
        const { error: deleteError } = await admin
          .from("product_images")
          .delete()
          .eq("product_id", savedId);
        if (deleteError) {
          await admin.storage.from("product-images").remove([path]);
          return adminErrorState(deleteError);
        }
        for (const old of oldImages) {
          const url = String(old.url);
          const marker = "/storage/v1/object/public/product-images/";
          const index = url.indexOf(marker);
          if (index >= 0) {
            await admin.storage
              .from("product-images")
              .remove([decodeURIComponent(url.slice(index + marker.length))]);
          }
        }
      }

      const { error: imageInsertError } = await admin.from("product_images").insert({
        product_id: savedId,
        url: publicUrl.publicUrl,
        alt_text: imageAlt,
        sort_order: 0
      });
      if (imageInsertError) {
        await admin.storage.from("product-images").remove([path]);
        return adminErrorState(imageInsertError);
      }
    }

    await writeAudit({
      actor: staff,
      action: editing ? "product.updated" : "product.created",
      entityType: "product",
      entityId: savedId,
      before,
      after: payload
    });

    revalidatePath("/admin/products");
    revalidatePath("/admin/inventory");
    revalidatePath("/shop");
    revalidatePath("/");
    revalidatePath(`/product/${data.slug}`);
    return success(
      editing ? "Produit mis à jour." : "Produit créé.",
      editing ? undefined : `/admin/products/${savedId}`
    );
  } catch (error) {
    return adminErrorState(error);
  }
}

export async function deleteProductImageAction(
  imageId: string,
  productId: string
): Promise<ActionState> {
  try {
    const staff = await requireStaffPermission("catalogue.manage");
    if (!/^[0-9a-f-]{36}$/i.test(imageId) || !/^[0-9a-f-]{36}$/i.test(productId)) {
      return failure("Image invalide.");
    }
    const admin = createSupabaseAdminClient();
    const { data: image } = await admin
      .from("product_images")
      .select("url")
      .eq("id", imageId)
      .eq("product_id", productId)
      .maybeSingle();
    if (!image) return failure("Image introuvable.");

    const url = String(image.url);
    const marker = "/storage/v1/object/public/product-images/";
    const index = url.indexOf(marker);
    if (index >= 0) {
      await admin.storage
        .from("product-images")
        .remove([decodeURIComponent(url.slice(index + marker.length))]);
    }
    const { error } = await admin.from("product_images").delete().eq("id", imageId);
    if (error) return adminErrorState(error);

    await writeAudit({
      actor: staff,
      action: "product.image_deleted",
      entityType: "product",
      entityId: productId,
      before: { image_id: imageId, url }
    });
    revalidatePath(`/admin/products/${productId}`);
    return success("Image supprimée.");
  } catch (error) {
    return adminErrorState(error);
  }
}

export async function saveCategoryAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const staff = await requireStaffPermission("catalogue.manage");
    const id = String(formData.get("id") ?? "");
    const parsed = categorySchema.safeParse({
      slug: formData.get("slug"),
      nameFr: formData.get("nameFr"),
      nameAr: formData.get("nameAr"),
      nameEn: formData.get("nameEn"),
      descriptionFr: formData.get("descriptionFr"),
      descriptionAr: formData.get("descriptionAr"),
      descriptionEn: formData.get("descriptionEn"),
      sortOrder: formData.get("sortOrder"),
      isActive: formData.get("isActive") === "on"
    });
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      return failure(first ? `Données invalides : ${first.message}` : "Données invalides.");
    }
    const data = parsed.data;
    const payload = {
      slug: data.slug,
      name_fr: data.nameFr,
      name_ar: data.nameAr,
      name_en: data.nameEn,
      description_fr: nullable(data.descriptionFr),
      description_ar: nullable(data.descriptionAr),
      description_en: nullable(data.descriptionEn),
      sort_order: data.sortOrder,
      is_active: data.isActive
    };
    const admin = createSupabaseAdminClient();
    if (id) {
      if (!/^[0-9a-f-]{36}$/i.test(id)) return failure("Catégorie invalide.");
      const { error } = await admin.from("categories").update(payload).eq("id", id);
      if (error) return adminErrorState(error);
    } else {
      const { error } = await admin.from("categories").insert(payload);
      if (error) return adminErrorState(error);
    }
    await writeAudit({
      actor: staff,
      action: id ? "category.updated" : "category.created",
      entityType: "category",
      entityId: id || data.slug,
      after: payload
    });
    revalidatePath("/admin/categories");
    revalidatePath("/admin/products");
    revalidatePath("/shop");
    revalidatePath("/");
    return success(id ? "Catégorie mise à jour." : "Catégorie créée.");
  } catch (error) {
    return adminErrorState(error);
  }
}

export async function saveBrandAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const staff = await requireStaffPermission("catalogue.manage");
    const id = String(formData.get("id") ?? "");
    const parsed = brandSchema.safeParse({
      name: formData.get("name"),
      slug: formData.get("slug"),
      isActive: formData.get("isActive") === "on"
    });
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      return failure(first ? `Données invalides : ${first.message}` : "Données invalides.");
    }
    const payload = {
      name: parsed.data.name,
      slug: parsed.data.slug,
      is_active: parsed.data.isActive
    };
    const admin = createSupabaseAdminClient();
    if (id) {
      if (!/^[0-9a-f-]{36}$/i.test(id)) return failure("Marque invalide.");
      const { error } = await admin.from("brands").update(payload).eq("id", id);
      if (error) return adminErrorState(error);
    } else {
      const { error } = await admin.from("brands").insert(payload);
      if (error) return adminErrorState(error);
    }
    await writeAudit({
      actor: staff,
      action: id ? "brand.updated" : "brand.created",
      entityType: "brand",
      entityId: id || parsed.data.slug,
      after: payload
    });
    revalidatePath("/admin/categories");
    revalidatePath("/admin/products");
    return success(id ? "Marque mise à jour." : "Marque créée.");
  } catch (error) {
    return adminErrorState(error);
  }
}
