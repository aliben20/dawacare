import { AlertTriangle, Settings } from "lucide-react";

import { ActionForm } from "@/components/admin/action-form";
import { saveSettingsAction } from "@/lib/actions/admin-settings";
import { requireAdminPage } from "@/lib/admin/guard";
import { getAdminSettings } from "@/lib/admin/queries";

export const metadata = { title: "Paramètres" };

export default async function AdminSettingsPage() {
  await requireAdminPage("settings.manage");
  const result = await getAdminSettings();

  if (!result.ok) {
    return (
      <div className="notice notice-error" role="alert">
        <AlertTriangle size={16} aria-hidden="true" />
        <div>
          <strong>Paramètres indisponibles</strong>
          {result.message}
        </div>
      </div>
    );
  }

  const settings = result.data;

  return (
    <>
      <div className="admin-section-heading">
        <div>
          <h1>Paramètres</h1>
          <p>Coordonnées publiques et messages affichés sur la boutique.</p>
        </div>
      </div>

      <div className="admin-grid-side">
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <h2>
                <Settings size={16} aria-hidden="true" /> Boutique
              </h2>
              <p>
                Ces valeurs sont publiques et affichées sur le site. Ne stockez jamais de
                secret ici.
              </p>
            </div>
          </div>
          <ActionForm
            action={saveSettingsAction}
            submitLabel="Enregistrer les paramètres"
            confirmMessage="Enregistrer ces paramètres publics ?"
          >
            <div className="form-grid">
              <div className="field span-2">
                <label htmlFor="settings-store-name">Nom de la boutique *</label>
                <input
                  id="settings-store-name"
                  name="storeName"
                  defaultValue={settings.storeName}
                  maxLength={120}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="settings-whatsapp">WhatsApp (chiffres uniquement)</label>
                <input
                  id="settings-whatsapp"
                  name="whatsapp"
                  dir="ltr"
                  defaultValue={settings.whatsapp}
                  maxLength={20}
                  placeholder="213XXXXXXXXX"
                />
              </div>
              <div className="field">
                <label htmlFor="settings-support-phone">Téléphone du support</label>
                <input
                  id="settings-support-phone"
                  name="supportPhone"
                  type="tel"
                  dir="ltr"
                  defaultValue={settings.supportPhone}
                  maxLength={24}
                />
              </div>
              <div className="field span-2">
                <label htmlFor="settings-support-email">E-mail du support</label>
                <input
                  id="settings-support-email"
                  name="supportEmail"
                  type="email"
                  dir="ltr"
                  defaultValue={settings.supportEmail}
                  maxLength={254}
                />
              </div>
              <div className="field span-2">
                <label htmlFor="settings-announcement-fr">Annonce (français)</label>
                <input
                  id="settings-announcement-fr"
                  name="announcementFr"
                  defaultValue={settings.announcementFr}
                  maxLength={300}
                />
              </div>
              <div className="field span-2">
                <label htmlFor="settings-announcement-ar">Annonce (arabe)</label>
                <input
                  id="settings-announcement-ar"
                  name="announcementAr"
                  dir="rtl"
                  defaultValue={settings.announcementAr}
                  maxLength={300}
                />
              </div>
              <div className="field span-2">
                <label htmlFor="settings-announcement-en">Annonce (anglais)</label>
                <input
                  id="settings-announcement-en"
                  name="announcementEn"
                  defaultValue={settings.announcementEn}
                  maxLength={300}
                />
              </div>
            </div>
          </ActionForm>
        </section>

        <aside className="admin-section">
          <h2>Bon à savoir</h2>
          <p className="admin-muted">
            Le numéro WhatsApp sert uniquement à ouvrir une conversation depuis une commande
            déjà créée sur le serveur. Aucune commande n’est créée par WhatsApp.
          </p>
          <p className="admin-muted">
            Les paramètres sont relus par la boutique à chaque rendu. Les changements sont
            immédiats après revalidation.
          </p>
        </aside>
      </div>
    </>
  );
}
