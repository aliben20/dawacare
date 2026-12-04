"use server";

import { revalidatePath } from "next/cache";

import { getViewer } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/env";
import { getDictionary } from "@/lib/i18n/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { addressSchema } from "@/lib/validation/schemas";
import { errorState, successState, type ActionState } from "@/lib/actions/types";

function revalidateAddresses() {
  revalidatePath("/account/addresses");
  revalidatePath("/checkout");
}

export async function saveAddressAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  const { t } = await getDictionary();
  if (!isSupabaseConfigured) return errorState(t.errors.not_configured);
  const viewer = await getViewer();
  if (!viewer.user) return errorState(t.errors.auth_required);

  const parsed = addressSchema.safeParse({
    label: formData.get("label"),
    recipientName: formData.get("recipientName"),
    phone: formData.get("phone"),
    wilayaCode: formData.get("wilayaCode"),
    communeId: formData.get("communeId"),
    addressLine: formData.get("addressLine"),
    landmark: formData.get("landmark"),
    isDefault: formData.get("isDefault") === "on"
  });

  if (!parsed.success) return errorState(t.errors.invalid_input);

  const addressId = String(formData.get("addressId") ?? "");
  const payload = {
    customer_id: viewer.user.id,
    label: parsed.data.label,
    recipient_name: parsed.data.recipientName,
    phone: parsed.data.phone,
    wilaya_code: parsed.data.wilayaCode,
    commune_id: parsed.data.communeId,
    address_line: parsed.data.addressLine,
    landmark: parsed.data.landmark ?? null,
    is_default: parsed.data.isDefault
  };

  try {
    const supabase = await createSupabaseServerClient();

    if (payload.is_default) {
      await supabase
        .from("delivery_addresses")
        .update({ is_default: false })
        .eq("customer_id", viewer.user.id)
        .eq("is_default", true);
    }

    if (addressId) {
      const { error } = await supabase
        .from("delivery_addresses")
        .update(payload)
        .eq("id", addressId)
        .eq("customer_id", viewer.user.id);
      if (error) return errorState(t.errors.generic);
    } else {
      const { error } = await supabase.from("delivery_addresses").insert(payload);
      if (error) return errorState(t.errors.generic);
    }

    revalidateAddresses();
    return successState(t.account.addressSaved);
  } catch {
    return errorState(t.errors.generic);
  }
}

export async function setDefaultAddressAction(addressId: string): Promise<ActionState> {
  const { t } = await getDictionary();
  if (!isSupabaseConfigured) return errorState(t.errors.not_configured);
  const viewer = await getViewer();
  if (!viewer.user) return errorState(t.errors.auth_required);
  if (!/^[0-9a-f-]{36}$/i.test(addressId)) return errorState(t.errors.generic);

  try {
    const supabase = await createSupabaseServerClient();
    const { error: clearError } = await supabase
      .from("delivery_addresses")
      .update({ is_default: false })
      .eq("customer_id", viewer.user.id)
      .eq("is_default", true);
    if (clearError) return errorState(t.errors.generic);

    const { error } = await supabase
      .from("delivery_addresses")
      .update({ is_default: true })
      .eq("id", addressId)
      .eq("customer_id", viewer.user.id);
    if (error) return errorState(t.errors.generic);

    revalidateAddresses();
    return successState(t.account.addressSaved);
  } catch {
    return errorState(t.errors.generic);
  }
}

export async function deleteAddressAction(addressId: string): Promise<ActionState> {
  const { t } = await getDictionary();
  if (!isSupabaseConfigured) return errorState(t.errors.not_configured);
  const viewer = await getViewer();
  if (!viewer.user) return errorState(t.errors.auth_required);
  if (!/^[0-9a-f-]{36}$/i.test(addressId)) return errorState(t.errors.generic);

  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase
      .from("delivery_addresses")
      .delete()
      .eq("id", addressId)
      .eq("customer_id", viewer.user.id);
    if (error) return errorState(t.errors.generic);

    revalidateAddresses();
    return successState(t.account.deleteAddressConfirm);
  } catch {
    return errorState(t.errors.generic);
  }
}
