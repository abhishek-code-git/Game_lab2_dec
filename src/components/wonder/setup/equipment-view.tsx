"use client";

import type { ReactElement } from "react";
import { EQUIPMENT_CATEGORIES } from "@/lib/setup-planner";
import { buildRecommendedEquipment } from "@/lib/setup-templates";
import { SetupShell } from "@/components/wonder/setup/setup-shell";

export function EquipmentView(): ReactElement {
  const items = buildRecommendedEquipment();
  const catLabel = (id: string) => EQUIPMENT_CATEGORIES.find((c) => c.id === id)?.label ?? id;

  return (
    <SetupShell
      sectionNumber="04"
      title="Equipment & Learning Materials"
      description="Reference list of child-safe furniture, hands-on Montessori toys, books, art supplies, and digital tools."
    >
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
            <tr>
              <th className="px-5 py-3">Item</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Specification</th>
              <th className="px-4 py-3">Room</th>
              <th className="px-4 py-3 text-right">Suggested Qty</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50/70">
                <td className="px-5 py-3 font-semibold text-[#1E325C]">{item.name}</td>
                <td className="px-4 py-3 text-xs text-slate-600">{catLabel(item.category)}</td>
                <td className="px-4 py-3 text-xs text-slate-600">{item.specification}</td>
                <td className="px-4 py-3 text-xs text-slate-600">{item.room_department}</td>
                <td className="px-4 py-3 text-right font-bold text-teal-700">
                  {item.qty_required}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SetupShell>
  );
}
