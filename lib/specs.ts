import type { SpecRow } from './types';

// Researched spec templates (Daraz/Amazon-style listing fields)
// for the two launch categories. Admin loads a template, then edits.

export const SPEC_TEMPLATES: Record<string, SpecRow[]> = {
  cat_earbuds: [
    { label: 'Driver Size', value: '13mm dynamic' },
    { label: 'Bluetooth Version', value: '5.3' },
    { label: 'Noise Cancellation', value: 'Hybrid ANC (up to -42dB)' },
    { label: 'Playtime (buds)', value: '8 hours' },
    { label: 'Playtime (with case)', value: '32 hours total' },
    { label: 'Charging Port', value: 'USB-C' },
    { label: 'Water Resistance', value: 'IPX5' },
    { label: 'Microphones', value: '4-mic ENC for calls' },
    { label: 'Codecs', value: 'AAC / SBC' },
    { label: 'Low-Latency Mode', value: 'Yes (gaming mode)' },
    { label: 'App Support', value: '—' },
    { label: 'In the Box', value: 'Earbuds, case, 3 ear-tip sizes, cable' },
    { label: 'Warranty', value: '12 months' },
  ],
  cat_smartwatch: [
    { label: 'Display', value: '1.96" AMOLED' },
    { label: 'Resolution', value: '466 × 466' },
    { label: 'Bluetooth Calling', value: 'Yes (BT 5.2)' },
    { label: 'Health Sensors', value: 'Heart rate, SpO2, sleep' },
    { label: 'Sports Modes', value: '100+' },
    { label: 'Battery', value: '300 mAh — up to 7 days' },
    { label: 'Charging', value: 'Magnetic charger' },
    { label: 'Water Resistance', value: 'IP68' },
    { label: 'Strap', value: '22mm silicone (replaceable)' },
    { label: 'Compatibility', value: 'Android 8+ / iOS 12+' },
    { label: 'Notifications', value: 'Calls, WhatsApp, SMS, apps' },
    { label: 'In the Box', value: 'Watch, strap, charger, manual' },
    { label: 'Warranty', value: '12 months' },
  ],
};

export function templateFor(categoryId: string): SpecRow[] {
  const t = SPEC_TEMPLATES[categoryId];
  return t ? t.map((r) => ({ ...r })) : [];
}
