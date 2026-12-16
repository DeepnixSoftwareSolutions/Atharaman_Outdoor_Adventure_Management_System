export function hasRateValue(v) {
    return v !== null && v !== undefined && String(v).trim() !== '';
}

export function formatVehicleRentalType(rentalType) {
    if (rentalType === 'both') return 'With Driver & Self Drive';
    if (rentalType === 'with_driver') return 'With Driver';
    if (rentalType === 'self_drive') return 'Self Drive';
    return rentalType ?? '—';
}

/**
 * Reusable dynamic Vehicle Pricing Options UI:
 * - When rental_type is 'with_driver' or 'self_drive': 2 checkboxes (Per Day, Per Km).
 * - When rental_type is 'both': 4 checkboxes grouped into With Driver (Per Day, Per Km)
 *   and Self Drive (Per Day, Per Km), allowing distinct rates for each mode.
 */
export default function VehiclePricingFields({ form, onChange }) {
    const isBoth = form.rental_type === 'both';

    if (!isBoth) {
        const useDay = Boolean(form.use_day_rate);
        const useKm = Boolean(form.use_km_rate);

        const toggleDay = (checked) => {
            onChange({
                use_day_rate: checked,
                rate_per_day: checked ? form.rate_per_day : '',
                pricing_model:
                    checked && useKm ? 'both' : checked ? 'per_day' : useKm ? 'per_km' : '',
            });
        };

        const toggleKm = (checked) => {
            onChange({
                use_km_rate: checked,
                rate_per_km: checked ? form.rate_per_km : '',
                pricing_model:
                    useDay && checked ? 'both' : useDay ? 'per_day' : checked ? 'per_km' : '',
            });
        };

        return (
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
                <div>
                    <p className="text-sm font-black text-slate-900">
                        Pricing Options ({form.rental_type === 'self_drive' ? 'Self Drive' : 'With Driver'}) *
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                        Select Per Day, Per Km, or both.
                    </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5">
                        <input
                            type="checkbox"
                            checked={useDay}
                            onChange={e => toggleDay(e.target.checked)}
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm font-bold text-slate-800">Per Day Rate</span>
                    </label>

                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5">
                        <input
                            type="checkbox"
                            checked={useKm}
                            onChange={e => toggleKm(e.target.checked)}
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm font-bold text-slate-800">Per Km Rate</span>
                    </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    {useDay && (
                        <label className="block">
                            <span className="text-xs font-black uppercase tracking-wider text-slate-600">
                                Rate Per Day (LKR) *
                            </span>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                required
                                value={form.rate_per_day ?? ''}
                                onChange={e => onChange({ rate_per_day: e.target.value })}
                                placeholder="e.g. 12000"
                                className="mt-1.5 block w-full rounded-xl border-slate-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            />
                        </label>
                    )}

                    {useKm && (
                        <label className="block">
                            <span className="text-xs font-black uppercase tracking-wider text-slate-600">
                                Rate Per Km (LKR) *
                            </span>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                required
                                value={form.rate_per_km ?? ''}
                                onChange={e => onChange({ rate_per_km: e.target.value })}
                                placeholder="e.g. 150"
                                className="mt-1.5 block w-full rounded-xl border-slate-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            />
                        </label>
                    )}
                </div>
            </div>
        );
    }

    // BOTH RENTAL TYPES SELECTED -> 4 PRICING OPTIONS
    const wdDay = Boolean(form.use_wd_day);
    const wdKm = Boolean(form.use_wd_km);
    const sdDay = Boolean(form.use_sd_day);
    const sdKm = Boolean(form.use_sd_km);

    const computeModel = (next) => {
        const hasD = (next.use_wd_day ?? wdDay) || (next.use_sd_day ?? sdDay);
        const hasK = (next.use_wd_km ?? wdKm) || (next.use_sd_km ?? sdKm);
        return hasD && hasK ? 'both' : hasD ? 'per_day' : hasK ? 'per_km' : '';
    };

    const updateToggle = (patch) => {
        onChange({ ...patch, pricing_model: computeModel(patch) });
    };

    return (
        <div className="space-y-5 rounded-2xl border border-blue-200 bg-blue-50/40 p-5">
            <div>
                <p className="text-sm font-black text-slate-900">
                    Pricing Options — Both Rental Types (4 Options) *
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                    Set separate rates for <strong>With Driver</strong> and <strong>Self Drive</strong>. Select at least one rate under each rental type.
                </p>
            </div>

            {/* WITH DRIVER GROUP */}
            <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-black uppercase tracking-wider text-blue-700">
                    1. With Driver Rates
                </p>

                <div className="grid gap-3 sm:grid-cols-2">
                    <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
                        <input
                            type="checkbox"
                            checked={wdDay}
                            onChange={e =>
                                updateToggle({
                                    use_wd_day: e.target.checked,
                                    with_driver_rate_per_day: e.target.checked ? form.with_driver_rate_per_day : '',
                                })
                            }
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-xs font-bold text-slate-800">With Driver — Per Day</span>
                    </label>

                    <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
                        <input
                            type="checkbox"
                            checked={wdKm}
                            onChange={e =>
                                updateToggle({
                                    use_wd_km: e.target.checked,
                                    with_driver_rate_per_km: e.target.checked ? form.with_driver_rate_per_km : '',
                                })
                            }
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-xs font-bold text-slate-800">With Driver — Per Km</span>
                    </label>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                    {wdDay && (
                        <label className="block">
                            <span className="text-xs font-bold text-slate-600">With Driver / Day (LKR) *</span>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                required
                                value={form.with_driver_rate_per_day ?? ''}
                                onChange={e => onChange({ with_driver_rate_per_day: e.target.value })}
                                placeholder="e.g. 15000"
                                className="mt-1 block w-full rounded-xl border-slate-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            />
                        </label>
                    )}

                    {wdKm && (
                        <label className="block">
                            <span className="text-xs font-bold text-slate-600">With Driver / Km (LKR) *</span>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                required
                                value={form.with_driver_rate_per_km ?? ''}
                                onChange={e => onChange({ with_driver_rate_per_km: e.target.value })}
                                placeholder="e.g. 180"
                                className="mt-1 block w-full rounded-xl border-slate-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            />
                        </label>
                    )}
                </div>
            </div>

            {/* SELF DRIVE GROUP */}
            <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-black uppercase tracking-wider text-emerald-700">
                    2. Self Drive Rates
                </p>

                <div className="grid gap-3 sm:grid-cols-2">
                    <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
                        <input
                            type="checkbox"
                            checked={sdDay}
                            onChange={e =>
                                updateToggle({
                                    use_sd_day: e.target.checked,
                                    self_drive_rate_per_day: e.target.checked ? form.self_drive_rate_per_day : '',
                                })
                            }
                            className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                        />
                        <span className="text-xs font-bold text-slate-800">Self Drive — Per Day</span>
                    </label>

                    <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
                        <input
                            type="checkbox"
                            checked={sdKm}
                            onChange={e =>
                                updateToggle({
                                    use_sd_km: e.target.checked,
                                    self_drive_rate_per_km: e.target.checked ? form.self_drive_rate_per_km : '',
                                })
                            }
                            className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                        />
                        <span className="text-xs font-bold text-slate-800">Self Drive — Per Km</span>
                    </label>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                    {sdDay && (
                        <label className="block">
                            <span className="text-xs font-bold text-slate-600">Self Drive / Day (LKR) *</span>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                required
                                value={form.self_drive_rate_per_day ?? ''}
                                onChange={e => onChange({ self_drive_rate_per_day: e.target.value })}
                                placeholder="e.g. 10500"
                                className="mt-1 block w-full rounded-xl border-slate-300 text-sm shadow-sm focus:border-emerald-500 focus:ring-emerald-500"
                            />
                        </label>
                    )}

                    {sdKm && (
                        <label className="block">
                            <span className="text-xs font-bold text-slate-600">Self Drive / Km (LKR) *</span>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                required
                                value={form.self_drive_rate_per_km ?? ''}
                                onChange={e => onChange({ self_drive_rate_per_km: e.target.value })}
                                placeholder="e.g. 120"
                                className="mt-1 block w-full rounded-xl border-slate-300 text-sm shadow-sm focus:border-emerald-500 focus:ring-emerald-500"
                            />
                        </label>
                    )}
                </div>
            </div>
        </div>
    );
}
