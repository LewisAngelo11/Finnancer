import { Skeleton } from "../../ui/skeleton";
import { defaultPageSize } from "../table-pagination";

function DetailSkeleton({ width }: { width: number }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Skeleton width={56} height={12} className="max-w-full lg:hidden" />
      <Skeleton width={width} height={14} className="max-w-full" />
    </div>
  );
}

export function TransactionsTableSkeleton({ transfer = false }: { transfer?: boolean }) {
  return (
    <>
      {Array.from({ length: defaultPageSize }, (_, index) => (
        <tr
          key={index}
          aria-hidden="true"
          className="relative grid grid-cols-2 gap-x-3 gap-y-2 p-3 lg:table-row lg:p-0"
        >
          <td className="col-span-2 min-w-0 pr-10 lg:px-5 lg:py-3.5">
            <div className="flex items-center gap-3">
              <Skeleton width={36} height={36} radius={12} />
              <Skeleton width={148} height={14} className="max-w-[calc(100%-3rem)]" />
            </div>
          </td>
          {transfer ? (
            <td className="col-span-2 lg:px-5 lg:py-3.5">
              <div className="grid grid-cols-2 gap-x-3 lg:flex lg:gap-6">
                <DetailSkeleton width={96} />
                <DetailSkeleton width={112} />
              </div>
            </td>
          ) : (
            <>
              <td className="min-w-0 lg:px-5 lg:py-3.5">
                <DetailSkeleton width={96} />
              </td>
              <td className="min-w-0 lg:px-5 lg:py-3.5">
                <DetailSkeleton width={112} />
              </td>
            </>
          )}
          <td className="self-center lg:px-5 lg:py-3.5">
            <Skeleton width={transfer ? 96 : 84} height={24} radius={999} className="max-w-full" />
          </td>
          <td className="lg:px-5 lg:py-3.5">
            <div className="flex h-9 flex-col items-end justify-center gap-1">
              <Skeleton width={72} height={14} className="max-w-full" />
              <Skeleton width={24} height={10} />
            </div>
          </td>
          <td className="col-span-2 lg:px-5 lg:py-3.5">
            <Skeleton width={132} height={16} className="max-w-full" />
          </td>
          <td className="absolute right-4 top-4 lg:static lg:px-3 lg:py-3.5">
            <Skeleton width={36} height={36} radius={8} />
          </td>
        </tr>
      ))}
    </>
  );
}

export function FrequentsTableSkeleton({ transfer = false }: { transfer?: boolean }) {
  return (
    <>
      {Array.from({ length: defaultPageSize }, (_, index) => (
        <tr
          key={index}
          aria-hidden="true"
          className="relative grid grid-cols-2 gap-x-3 gap-y-2 p-3 lg:table-row lg:p-0"
        >
          <td className="col-span-2 min-w-0 pr-10 lg:px-5 lg:py-3.5">
            <div className="flex items-center gap-3">
              <Skeleton width={36} height={36} radius={12} />
              <Skeleton width={148} height={14} className="max-w-[calc(100%-3rem)]" />
            </div>
          </td>
          <td className={`min-w-0 lg:px-5 lg:py-3.5 ${transfer ? "col-span-2" : ""}`}>
            <DetailSkeleton width={132} />
          </td>
          {transfer ? (
            <td className="col-span-2 min-w-0 lg:px-5 lg:py-3.5">
              <div className="grid grid-cols-2 gap-x-3 lg:flex lg:gap-6">
                <DetailSkeleton width={96} />
                <DetailSkeleton width={112} />
              </div>
            </td>
          ) : (
            <td className="min-w-0 lg:px-5 lg:py-3.5">
              <DetailSkeleton width={112} />
            </td>
          )}
          <td className="col-span-2 lg:px-5 lg:py-3.5">
            <Skeleton width={transfer ? 96 : 84} height={24} radius={999} className="max-w-full" />
          </td>
          <td className="absolute right-4 top-4 lg:static lg:px-3 lg:py-3.5">
            <Skeleton width={36} height={36} radius={8} />
          </td>
        </tr>
      ))}
    </>
  );
}
