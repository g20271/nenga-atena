export type Part =
  | 'postalCode'
  | 'address'
  | 'organization'
  | 'name'
  | 'senderPostalCode'
  | 'senderAddress'
  | 'senderName';

export type Positions = { [key in Part]: [number, number] };
export type FontSizes = { [key in Part]: number };
export type LineHeights = { [key in Part]: number };

export const DEFAULT_ORGANIZATION_POSITION: [number, number] = [6, -40];
export const DEFAULT_ORGANIZATION_FONT_SIZE = 4.5;
export const DEFAULT_ORGANIZATION_LINE_HEIGHT = 6;

export const normalizePositions = (positions: Partial<Positions>): Positions => ({
  postalCode: positions.postalCode ?? [45, 11.75],
  address: positions.address ?? [90, 30],
  organization: positions.organization ?? [...DEFAULT_ORGANIZATION_POSITION],
  name: positions.name ?? [50, 74],
  senderPostalCode: positions.senderPostalCode ?? [6.5, 123],
  senderAddress: positions.senderAddress ?? [30, 70],
  senderName: positions.senderName ?? [15, 94],
});

export const normalizeFontSizes = (fontSizes: Partial<FontSizes>): FontSizes => ({
  postalCode: fontSizes.postalCode ?? 8,
  address: fontSizes.address ?? 5,
  organization: fontSizes.organization ?? DEFAULT_ORGANIZATION_FONT_SIZE,
  name: fontSizes.name ?? 10,
  senderPostalCode: fontSizes.senderPostalCode ?? 5,
  senderAddress: fontSizes.senderAddress ?? 3.5,
  senderName: fontSizes.senderName ?? 5,
});

export const normalizeLineHeights = (lineHeights: Partial<LineHeights>): LineHeights => ({
  postalCode: lineHeights.postalCode ?? 8,
  address: lineHeights.address ?? 7,
  organization: lineHeights.organization ?? DEFAULT_ORGANIZATION_LINE_HEIGHT,
  name: lineHeights.name ?? 13,
  senderPostalCode: lineHeights.senderPostalCode ?? 4,
  senderAddress: lineHeights.senderAddress ?? 5,
  senderName: lineHeights.senderName ?? 7,
});

export interface StyleSettings {
  positions: Positions;
  fontSizes: FontSizes;
  lineHeights: LineHeights;
  addressMaxChars: number;
  postalCodeAdvance: number;
  senderAddressMaxChars: number;
  senderPostalCodeAdvance: number;
  addressAlignBottom?: boolean;
  addressLine2Offset?: number;
}

export const saveStylesToLocalStorage = (
  positions: Positions,
  fontSizes: FontSizes,
  lineHeights: LineHeights,
  addressMaxChars: number,
  postalCodeAdvance: number,
  senderAddressMaxChars: number,
  senderPostalCodeAdvance: number,
  addressAlignBottom: boolean,
  addressLine2Offset: number,
) => {
  const json = JSON.stringify({
    positions,
    fontSizes,
    lineHeights,
    addressMaxChars,
    postalCodeAdvance,
    senderAddressMaxChars,
    senderPostalCodeAdvance,
    addressAlignBottom,
    addressLine2Offset,
  });
  localStorage.setItem('styles', json);
};

export const downloadStyleSettings = (
  positions: Positions,
  fontSizes: FontSizes,
  lineHeights: LineHeights,
  addressMaxChars: number,
  postalCodeAdvance: number,
  senderAddressMaxChars: number,
  senderPostalCodeAdvance: number,
  addressAlignBottom: boolean,
  addressLine2Offset: number,
) => {
  const settings: StyleSettings = {
    positions,
    fontSizes,
    lineHeights,
    addressMaxChars,
    postalCodeAdvance,
    senderAddressMaxChars,
    senderPostalCodeAdvance,
    addressAlignBottom,
    addressLine2Offset,
  };
  const json = JSON.stringify(settings, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'nenga-settings.json';
  link.click();
};

export const readStyleSettings = (json: string): StyleSettings | null => {
  try {
    const settings = JSON.parse(json);
    if (
      settings &&
      typeof settings === 'object' &&
      'positions' in settings &&
      'fontSizes' in settings &&
      'lineHeights' in settings &&
      'addressMaxChars' in settings &&
      'postalCodeAdvance' in settings
    ) {
      return {
        ...settings,
        positions: normalizePositions(settings.positions),
        fontSizes: normalizeFontSizes(settings.fontSizes),
        lineHeights: normalizeLineHeights(settings.lineHeights),
      } as StyleSettings;
    }
  } catch (e) {
    console.error('Failed to parse style settings:', e);
  }
  return null;
};
