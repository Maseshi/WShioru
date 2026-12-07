import { TrashIcon } from "@heroicons/react/24/outline";

export default function DeleteRecordAction({
  label,
  onDelete,
}: {
  label: string;
  onDelete: () => void;
}) {
  return (
    <div className="border-base-content/5 relative mt-5 flex justify-end border-t pt-4">
      <button
        type="button"
        className="btn btn-ghost btn-sm text-error"
        onClick={onDelete}
      >
        <TrashIcon className="size-4" aria-hidden="true" />
        {label}
      </button>
    </div>
  );
}
