"use client";

import { useEffect, useState } from "react";
import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Plus, Trash2 } from "lucide-react";

import { createPurchaseOrderAction } from "@/lib/actions/admin-procurement";
import { idleState } from "@/lib/actions/types";
import { formatDzd } from "@/lib/format";

interface Line {
  key: string;
  productId: string;
  quantity: number;
  unitCostDzd: number;
}

function newLine(): Line {
  return {
    key: Math.random().toString(36).slice(2),
    productId: "",
    quantity: 1,
    unitCostDzd: 0
  };
}

export function PurchaseOrderForm({
  suppliers,
  products
}: {
  suppliers: Array<{ id: string; name: string }>;
  products: Array<{ id: string; sku: string; name_fr: string }>;
}) {
  const [state, formAction, pending] = useActionState(
    createPurchaseOrderAction,
    idleState
  );
  const [lines, setLines] = useState<Line[]>([newLine()]);
  const router = useRouter();

  useEffect(() => {
    if (state.status === "success" && state.redirectTo) {
      router.push(state.redirectTo);
      router.refresh();
    }
  }, [state, router]);

  const total = lines.reduce(
    (sum, line) => sum + (Number(line.quantity) || 0) * (Number(line.unitCostDzd) || 0),
    0
  );

  return (
    <form action={formAction} className="admin-form">
      <input
        type="hidden"
        name="lines"
        value={JSON.stringify(
          lines
            .filter((line) => line.productId)
            .map((line) => ({
              productId: line.productId,
              quantity: Number(line.quantity),
              unitCostDzd: Number(line.unitCostDzd)
            }))
        )}
      />

      {state.status === "error" ? (
        <div className="notice notice-error" role="alert">
          <AlertTriangle size={15} aria-hidden="true" />
          <div>{state.message ?? "Création impossible."}</div>
        </div>
      ) : null}

      {suppliers.length === 0 || products.length === 0 ? (
        <div className="notice notice-warning">
          <AlertTriangle size={15} aria-hidden="true" />
          <div>
            Créez d’abord un fournisseur et au moins un produit actif dans le catalogue.
          </div>
        </div>
      ) : null}

      <div className="form-grid">
        <div className="field">
          <label htmlFor="po-supplier">Fournisseur *</label>
          <select id="po-supplier" name="supplierId" required defaultValue="">
            <option value="">— Choisir —</option>
            {suppliers.map((supplier) => (
              <option key={supplier.id} value={supplier.id}>
                {supplier.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="po-expected">Date de livraison attendue</label>
          <input id="po-expected" name="expectedAt" type="date" />
        </div>
        <div className="field span-2">
          <label htmlFor="po-notes">Notes</label>
          <textarea id="po-notes" name="notes" maxLength={1000} rows={2} />
        </div>
      </div>

      <div className="po-lines">
        <div className="po-lines-heading">
          <h3>Lignes commandées</h3>
          <button
            type="button"
            className="button button-outline button-sm"
            onClick={() => setLines((current) => [...current, newLine()])}
          >
            <Plus size={13} aria-hidden="true" /> Ajouter une ligne
          </button>
        </div>

        {lines.map((line, index) => (
          <div className="po-line" key={line.key}>
            <div className="field">
              <label htmlFor={`po-product-${line.key}`}>Produit {index + 1} *</label>
              <select
                id={`po-product-${line.key}`}
                value={line.productId}
                onChange={(event) =>
                  setLines((current) =>
                    current.map((entry) =>
                      entry.key === line.key
                        ? { ...entry, productId: event.target.value }
                        : entry
                    )
                  )
                }
                required
              >
                <option value="">— Choisir —</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.sku} · {product.name_fr}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor={`po-qty-${line.key}`}>Quantité *</label>
              <input
                id={`po-qty-${line.key}`}
                type="number"
                min={1}
                step={1}
                value={line.quantity}
                onChange={(event) =>
                  setLines((current) =>
                    current.map((entry) =>
                      entry.key === line.key
                        ? { ...entry, quantity: Number(event.target.value) }
                        : entry
                    )
                  )
                }
                required
              />
            </div>
            <div className="field">
              <label htmlFor={`po-cost-${line.key}`}>Coût unitaire (DZD) *</label>
              <input
                id={`po-cost-${line.key}`}
                type="number"
                min={0}
                step="0.01"
                value={line.unitCostDzd}
                onChange={(event) =>
                  setLines((current) =>
                    current.map((entry) =>
                      entry.key === line.key
                        ? { ...entry, unitCostDzd: Number(event.target.value) }
                        : entry
                    )
                  )
                }
                required
              />
            </div>
            <button
              type="button"
              className="icon-only danger"
              aria-label={`Supprimer la ligne ${index + 1}`}
              onClick={() =>
                setLines((current) =>
                  current.length > 1
                    ? current.filter((entry) => entry.key !== line.key)
                    : current
                )
              }
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))}
      </div>

      <div className="po-total">
        <span>Total commande</span>
        <strong>{formatDzd(total, "fr")}</strong>
      </div>

      <div className="admin-form-actions">
        <button
          type="submit"
          className="button button-dark button-sm"
          disabled={pending || suppliers.length === 0 || products.length === 0}
        >
          {pending ? "Création…" : "Créer la commande d’achat"}
        </button>
      </div>
    </form>
  );
}
