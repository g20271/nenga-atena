export type Part = 'postalCode' | 'address' | 'name' | 'senderPostalCode' | 'senderAddress' | 'senderName';

export type Positions = { [key in Part]: [number, number] };
export type FontSizes = { [key in Part]: number };
export type LineHeights = { [key in Part]: number };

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
      return settings as StyleSettings;
    }
  } catch (e) {
    console.error('Failed to parse style settings:', e);
  }
  return null;
};
