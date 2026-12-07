import type { ComponentType, ReactNode, SVGProps } from "react";
import { InboxIcon } from "@heroicons/react/24/outline";

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  action?: ReactNode;
}

export default function EmptyState({
  title,
  description,
  icon: Icon = InboxIcon,
  action,
}: EmptyStateProps) {
  return (
    <div className="border-base-content/5 bg-base-200/50 flex flex-col items-center rounded-2xl border px-6 py-12 text-center">
      <div className="bg-base-200 text-base-content/40 mb-4 flex size-14 items-center justify-center rounded-2xl">
        <Icon className="size-7" aria-hidden="true" />
      </div>
      <h2 className="font-semibold">{title}</h2>
      {description && (
        <p className="text-base-content/50 mt-2 max-w-md text-sm">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
