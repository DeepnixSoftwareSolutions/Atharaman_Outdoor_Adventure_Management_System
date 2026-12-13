import {
    ChevronLeft,
    ChevronRight,
    Eye,
    Pencil,
    Trash2,
} from 'lucide-react';


export default function DataTable({
    columns,
    rows,
    loading,
    onView,
    onEdit,
    onDelete,
    meta,
    onPage,
}) {
    const hasActions =
        onView ||
        onEdit ||
        onDelete;

    return (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">

                    <thead className="bg-slate-50">
                        <tr>
                            {columns.map(column => (
                                <th
                                    key={column.key}
                                    className="px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-slate-500"
                                >
                                    {column.label}
                                </th>
                            ))}

                            {hasActions && (
                                <th className="px-5 py-3.5 text-right text-xs font-bold uppercase tracking-wider text-slate-500">
                                    Actions
                                </th>
                            )}
                        </tr>
                    </thead>


                    <tbody className="divide-y divide-slate-100">

                        {loading ? (

                            <tr>
                                <td
                                    colSpan={
                                        columns.length +
                                        (hasActions ? 1 : 0)
                                    }
                                    className="px-5 py-16 text-center text-slate-500"
                                >
                                    Loading…
                                </td>
                            </tr>

                        ) : rows.length === 0 ? (

                            <tr>
                                <td
                                    colSpan={
                                        columns.length +
                                        (hasActions ? 1 : 0)
                                    }
                                    className="px-5 py-16 text-center text-slate-500"
                                >
                                    No records found.
                                </td>
                            </tr>

                        ) : (

                            rows.map(row => (

                                <tr
                                    key={row.id}
                                    className="hover:bg-slate-50/70"
                                >

                                    {columns.map(column => (
                                        <td
                                            key={column.key}
                                            className="px-5 py-4 text-sm text-slate-700"
                                        >
                                            {
                                                column.render
                                                    ? column.render(
                                                        row[column.key],
                                                        row
                                                    )
                                                    : row[column.key] ?? '—'
                                            }
                                        </td>
                                    ))}


                                    {hasActions && (

                                        <td className="px-5 py-4">
                                            <div className="flex justify-end gap-2">

                                                {onView && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            onView(row)
                                                        }
                                                        title="View details"
                                                        className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-950"
                                                    >
                                                        <Eye size={16} />
                                                    </button>
                                                )}


                                                {onEdit && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            onEdit(row)
                                                        }
                                                        title="Edit"
                                                        className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                                                    >
                                                        <Pencil size={16} />
                                                    </button>
                                                )}


                                                {onDelete && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            onDelete(row)
                                                        }
                                                        title="Delete"
                                                        className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                )}

                                            </div>
                                        </td>
                                    )}

                                </tr>
                            ))
                        )}

                    </tbody>
                </table>
            </div>


            {meta && meta.last_page > 1 && (

                <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-sm text-slate-500">

                    <span>
                        Page {meta.current_page} of {meta.last_page}
                    </span>

                    <div className="flex gap-2">

                        <button
                            disabled={meta.current_page <= 1}
                            onClick={() =>
                                onPage(meta.current_page - 1)
                            }
                            className="rounded-lg border border-slate-200 p-2 disabled:opacity-40"
                        >
                            <ChevronLeft size={16} />
                        </button>

                        <button
                            disabled={
                                meta.current_page >= meta.last_page
                            }
                            onClick={() =>
                                onPage(meta.current_page + 1)
                            }
                            className="rounded-lg border border-slate-200 p-2 disabled:opacity-40"
                        >
                            <ChevronRight size={16} />
                        </button>

                    </div>

                </div>
            )}
        </div>
    );
}