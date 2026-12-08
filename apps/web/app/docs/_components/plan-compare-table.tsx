import { Fragment } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import {
  PlanEmprendedorIcon,
  PlanPersonalIcon,
  PlanProfesionalIcon,
} from "@/components/plan-icons";

export type PlanCompareColumn = {
  name: string;
  price: string;
  href: string;
};

export type PlanCompareValue = boolean | string;

export type PlanCompareGroup = {
  title: string;
  rows: {
    feature: string;
    values: PlanCompareValue[];
  }[];
};

export type PlanCompareData = {
  plans: PlanCompareColumn[];
  groups: PlanCompareGroup[];
};

const PLAN_ICONS = {
  Personal: PlanPersonalIcon,
  Emprendedor: PlanEmprendedorIcon,
  Profesional: PlanProfesionalIcon,
} as const;

function CellValue({ value }: { value: PlanCompareValue }) {
  if (value === true) {
    return (
      <span className="inline-flex items-center justify-center" aria-label="Incluido">
        <Check className="h-4 w-4 text-primary" strokeWidth={2.5} />
      </span>
    );
  }

  if (value === false) {
    return (
      <span className="text-neutral-600" aria-label="No incluido">
        —
      </span>
    );
  }

  return <span className="text-sm text-neutral-300">{value}</span>;
}

/** Comparativa de planes al estilo Apple: limpia, por grupos y con checks. */
export function PlanCompareTable({ data }: { data: PlanCompareData }) {
  const colCount = data.plans.length + 1;

  return (
    <div className="mt-5 overflow-x-auto rounded-2xl border border-white/10 bg-white/2">
      <table className="w-full min-w-160 border-collapse text-left">
        <thead>
          <tr className="border-b border-white/10">
            <th
              scope="col"
              className="sticky left-0 z-10 bg-[#0f0f0f] px-4 py-5 text-left text-xs font-medium uppercase tracking-wider text-neutral-500 sm:px-5"
            >
              Comparar
            </th>
            {data.plans.map((plan) => {
              const Icon =
                PLAN_ICONS[plan.name as keyof typeof PLAN_ICONS] ?? PlanPersonalIcon;

              return (
                <th
                  key={plan.name}
                  scope="col"
                  className="min-w-34 px-3 py-5 text-center sm:min-w-38 sm:px-4"
                >
                  <div className="flex flex-col items-center gap-2">
                    <Icon size={28} strokeWidth={1.3} className="text-primary" />
                    <span className="text-sm font-semibold text-white">
                      {plan.name}
                    </span>
                    <span className="text-xs text-neutral-500">{plan.price}</span>
                    <Link
                      href={plan.href}
                      className="mt-0.5 text-xs font-medium text-primary underline-offset-4 hover:underline"
                    >
                      Ver detalle
                    </Link>
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {data.groups.map((group) => (
            <Fragment key={group.title}>
              <tr className="border-b border-white/10">
                <th
                  colSpan={colCount}
                  scope="colgroup"
                  className="bg-white/3 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-neutral-400 sm:px-5"
                >
                  {group.title}
                </th>
              </tr>
              {group.rows.map((row) => (
                <tr
                  key={`${group.title}-${row.feature}`}
                  className="border-b border-white/6 last:border-b-0"
                >
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-[#0c0c0c] px-4 py-3.5 text-left text-sm font-medium text-neutral-300 sm:px-5"
                  >
                    {row.feature}
                  </th>
                  {row.values.map((value, index) => (
                    <td
                      key={`${row.feature}-${data.plans[index]?.name ?? index}`}
                      className="px-3 py-3.5 text-center sm:px-4"
                    >
                      <CellValue value={value} />
                    </td>
                  ))}
                </tr>
              ))}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
