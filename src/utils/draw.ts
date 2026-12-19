import { PDFDocument, PDFImage } from 'pdf-lib';
import { consistentAddress, Family } from './family';
import { drawPath, loadFont } from './font';
import { isSenderEmpty, Sender } from './sender';
import { FontSizes, LineHeights, Positions } from './style';

const dpi = 350;
const width = 100;
const height = 148;

const mmToPt = (mm: number) => mm / (25.4 / 72);

export const mmToCanvasPx = (mm: number) => {
  const canvasScale = dpi * 0.03937;
  return mm * canvasScale;
};

export const drawLineChars = (
  text: string,
  position: [number, number],
  fontName: string,
  fontSize: number,
  advance: number,
  isVertical: boolean,
  context: CanvasRenderingContext2D,
) => {
  const ascender = 880 / 1000;
  for (let chari = 0; chari < text.length; chari++) {
    const x = isVertical ? position[0] - fontSize : position[0] + advance * chari;
    const y = (isVertical ? position[1] + advance * chari : position[1]) + fontSize * ascender;
    drawPath(text[chari], mmToCanvasPx(fontSize), mmToCanvasPx(x), mmToCanvasPx(y), context);
  }
};

const parseConsecutiveName = (rawName: string): { surname: string; givenName: string } => {
  const trimmed = rawName.trim();
  const match = trimmed.match(/^([^\s　]+)[\s　]+(.+)$/);
  if (match) {
    return { surname: match[1], givenName: match[2] };
  }
  return { surname: '', givenName: trimmed };
};

interface NameEntry {
  surname: string;
  givenName: string;
  title: string;
}

export const getNameEntries = (family: Family): NameEntry[] => {
  const nameEntries: NameEntry[] = [];
  if (family.personalName.length > 0 || family.familyName.length > 0) {
    nameEntries.push({
      surname: family.familyName,
      givenName: family.personalName,
      title: family.title || '',
    });
  }
  const consecutivePairs: [string, string][] = [
    [family.consecutiveName1, family.consecutiveTitle1 || ''],
    [family.consecutiveName2, family.consecutiveTitle2 || ''],
    [family.consecutiveName3, family.consecutiveTitle3 || ''],
  ];
  for (const [rawName, rawTitle] of consecutivePairs) {
    if (rawName.length > 0) {
      const { surname, givenName } = parseConsecutiveName(rawName);
      nameEntries.push({ surname, givenName, title: rawTitle });
    }
  }
  return nameEntries;
};

export const getNameBlockRightEdgeX = (
  columnCount: number,
  positions: Positions,
  fontSizes: FontSizes,
  lineHeights: LineHeights,
): number => {
  const count = Math.max(1, columnCount);
  return positions.name[0] + ((count - 1) / 2) * lineHeights.name + fontSizes.name / 2;
};

export const getOrganizationOrigin = (
  family: Family | undefined,
  positions: Positions,
  fontSizes: FontSizes,
  lineHeights: LineHeights,
): [number, number] => {
  const columnCount = family ? Math.max(1, getNameEntries(family).length) : 1;
  const nameRightEdgeX = getNameBlockRightEdgeX(columnCount, positions, fontSizes, lineHeights);
  const orgPosX = nameRightEdgeX + positions.organization[0] + fontSizes.organization;
  const orgPosY = positions.name[1] + positions.organization[1];
  return [orgPosX, orgPosY];
};

export const drawFamilyImage = async (
  family: Family,
  sender: Sender,
  positions: Positions,
  fontSizes: FontSizes,
  lineHeights: LineHeights,
  addressMaxChars: number,
  postalCodeAdvance: number,
  senderAddressMaxChars: number,
  senderPostalCodeAdvance: number,
  convertsToKanjiNumber: boolean,
  addressAlignBottom: boolean,
  addressLine2Offset: number,
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
) => {
  await loadFont();
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#000';

  const fontName = 'shipporiMedium';

  // postal code
  drawLineChars(
    family.postalCode,
    positions.postalCode,
    fontName,
    fontSizes.postalCode,
    postalCodeAdvance,
    false,
    context,
  );

  // address
  const address0 = consistentAddress(family.prefecture + family.municipalities, convertsToKanjiNumber);
  const address1 = consistentAddress(family.address, convertsToKanjiNumber);
  const address2 = consistentAddress(family.building, convertsToKanjiNumber);

  const addressLines: string[] = [address0];
  if (addressLines.at(-1)!.length + address1.length > addressMaxChars) {
    addressLines.push('');
  }
  addressLines[addressLines.length - 1] += address1;
  if (addressLines.at(-1)!.length + address2.length > addressMaxChars) {
    addressLines.push('');
  } else {
  }
  addressLines[addressLines.length - 1] += address2;

  for (let linei = 0; linei < addressLines.length; linei++) {
    const baseIndentChars =
      linei > 0 && addressAlignBottom
        ? Math.max(linei, addressLines[0].length - addressLines[linei].length)
        : linei;
    const extraOffsetMm = linei > 0 ? addressLine2Offset * linei : 0;
    drawLineChars(
      addressLines[linei],
      [
        positions.address[0] - lineHeights.address * linei,
        positions.address[1] + fontSizes.address * baseIndentChars + extraOffsetMm,
      ],
      fontName,
      fontSizes.address,
      fontSizes.address,
      true,
      context,
    );
  }

  // name
  const nameEntries = getNameEntries(family);
  const nameCount = nameEntries.length;

  // organization (relative to recipient name position)
  if (family.organization && family.organization.length > 0) {
    const [orgPosX, orgPosY] = getOrganizationOrigin(family, positions, fontSizes, lineHeights);
    const orgLines = family.organization
      .split(/\n/)
      .map((line) => consistentAddress(line, convertsToKanjiNumber))
      .filter((line) => line.length > 0);
    for (let linei = 0; linei < orgLines.length; linei++) {
      drawLineChars(
        orgLines[linei],
        [
          orgPosX - lineHeights.organization * linei,
          orgPosY + fontSizes.organization * linei,
        ],
        fontName,
        fontSizes.organization,
        fontSizes.organization,
        true,
        context,
      );
    }
  }

  const maxSurnameLength = Math.max(0, ...nameEntries.map((entry) => entry.surname.length));
  const maxPersonalNameLength = Math.max(0, ...nameEntries.map((entry) => entry.givenName.length));
  const surnameSeparator =
    maxSurnameLength > 0 &&
    maxPersonalNameLength > 0 &&
    maxSurnameLength + maxPersonalNameLength < 8
      ? '　'
      : '';

  const suffixRatio = 1.0;
  const suffixFontSize = fontSizes.name * suffixRatio;
  const suffixText = family.honorific && family.honorific.length > 0 ? family.honorific : '様';
  const suffixGap = 4;
  const nameBodyHeight =
    fontSizes.name * (maxSurnameLength + surnameSeparator.length + maxPersonalNameLength);
  const suffixHeight = suffixText.length * suffixFontSize;

  const maxTitleLength = Math.max(0, ...nameEntries.map((entry) => entry.title.length));
  const titleRatio = 0.5;
  const titleFontSize = fontSizes.name * titleRatio;
  const titleGap = fontSizes.name * 0.25;
  const titleBlockHeight = maxTitleLength > 0 ? maxTitleLength * titleFontSize + titleGap : 0;

  const totalNameBlockHeight = titleBlockHeight + nameBodyHeight + suffixGap + suffixHeight;
  const minBlockTopY = 26;
  const blockTopY = Math.max(minBlockTopY, positions.name[1] - totalNameBlockHeight / 2);
  const effectiveNameY = blockTopY + titleBlockHeight;

  for (let namei = 0; namei < nameCount; namei++) {
    const entry = nameEntries[namei];
    const colCenterX = positions.name[0] + ((nameCount - 1) / 2 - namei) * lineHeights.name;
    const x = colCenterX + fontSizes.name / 2;

    if (entry.title.length > 0) {
      const titleText = consistentAddress(entry.title, convertsToKanjiNumber);
      const titleY = effectiveNameY - titleGap - titleText.length * titleFontSize;
      const titleX = x - (fontSizes.name - titleFontSize) / 2;
      drawLineChars(
        titleText,
        [titleX, titleY],
        fontName,
        titleFontSize,
        titleFontSize,
        true,
        context,
      );
    }

    const surnamePart =
      entry.surname.length > 0
        ? justifyName(entry.surname, maxSurnameLength) + surnameSeparator
        : '　'.repeat(maxSurnameLength + surnameSeparator.length);
    const givenNamePart = justifyName(entry.givenName, maxPersonalNameLength);
    const name = consistentAddress(surnamePart + givenNamePart, convertsToKanjiNumber);

    drawLineChars(
      name,
      [x, effectiveNameY],
      fontName,
      fontSizes.name,
      fontSizes.name,
      true,
      context,
    );
    const suffixY = effectiveNameY + nameBodyHeight + suffixGap;
    drawLineChars(
      suffixText,
      [x - (fontSizes.name * (1.0 - suffixRatio)) / 2, suffixY],
      fontName,
      suffixFontSize,
      suffixFontSize,
      true,
      context,
    );
  }

  // sender
  const hasRowSenderOverride =
    (family.senderPersonalName && family.senderPersonalName.length > 0) ||
    (family.senderConsecutiveName1 && family.senderConsecutiveName1.length > 0);
  const effectiveSender: Sender = hasRowSenderOverride
    ? {
        ...sender,
        personalName: family.senderPersonalName || sender.personalName,
        consecutiveName1: family.senderConsecutiveName1 || '',
        consecutiveName2: '',
        consecutiveName3: '',
      }
    : sender;

  if (!isSenderEmpty(effectiveSender)) {
    // sender postal code
    drawLineChars(
      effectiveSender.postalCode,
      positions.senderPostalCode,
      fontName,
      fontSizes.senderPostalCode,
      senderPostalCodeAdvance,
      false,
      context,
    );

    // sender address
    const senderAddress0 = consistentAddress(
      effectiveSender.prefecture + effectiveSender.municipalities,
      convertsToKanjiNumber,
    );
    const senderAddress1 = consistentAddress(effectiveSender.address, convertsToKanjiNumber);
    const senderAddress2 = consistentAddress(effectiveSender.building, convertsToKanjiNumber);

    const senderAddressLines: string[] = [senderAddress0];
    if (senderAddressLines.at(-1)!.length + senderAddress1.length > senderAddressMaxChars) {
      senderAddressLines.push('');
    }
    senderAddressLines[senderAddressLines.length - 1] += senderAddress1;
    if (senderAddressLines.at(-1)!.length + senderAddress2.length > senderAddressMaxChars) {
      senderAddressLines.push('');
    }
    senderAddressLines[senderAddressLines.length - 1] += senderAddress2;

    for (let linei = 0; linei < senderAddressLines.length; linei++) {
      drawLineChars(
        senderAddressLines[linei],
        [
          positions.senderAddress[0] - lineHeights.senderAddress * linei,
          positions.senderAddress[1] + fontSizes.senderAddress * linei,
        ],
        fontName,
        fontSizes.senderAddress,
        fontSizes.senderAddress,
        true,
        context,
      );
    }

    // sender name (centered around positions.senderName)
    const senderNames = [
      effectiveSender.personalName,
      effectiveSender.consecutiveName1,
      effectiveSender.consecutiveName2,
      effectiveSender.consecutiveName3,
    ].filter((name) => name.length > 0);
    const senderCount = senderNames.length;
    const maxSenderPersonalNameLength = Math.max(0, ...senderNames.map((name) => name.length));
    const trimmedSenderFamilyName = effectiveSender.familyName.replace(/[ 　]+$/, '');
    const senderFamilyName =
      trimmedSenderFamilyName +
      (trimmedSenderFamilyName.length > 0 &&
      maxSenderPersonalNameLength > 0 &&
      trimmedSenderFamilyName.length + maxSenderPersonalNameLength < 8
        ? '　'
        : '');
    const senderTotalHeight =
      (senderFamilyName.length + maxSenderPersonalNameLength) * fontSizes.senderName;
    const senderNameTopY = positions.senderName[1] - senderTotalHeight / 2;

    for (let namei = 0; namei < senderCount; namei++) {
      const colCenterX =
        positions.senderName[0] + ((senderCount - 1) / 2 - namei) * lineHeights.senderName;
      const x = colCenterX + fontSizes.senderName / 2;
      const justifiedSenderGivenName = justifyName(senderNames[namei], maxSenderPersonalNameLength);
      const name = consistentAddress(
        (namei === 0 ? senderFamilyName : '　'.repeat(senderFamilyName.length)) +
          justifiedSenderGivenName,
        convertsToKanjiNumber,
      );
      drawLineChars(
        name,
        [x, senderNameTopY],
        fontName,
        fontSizes.senderName,
        fontSizes.senderName,
        true,
        context,
      );
    }
  }
};

function justifyName(str: string, maxLen: number) {
  const diff = maxLen - str.length;
  if (diff <= 0) return str;
  const intervals = Math.max(1, str.length - 1);
  const quotient = Math.floor(diff / intervals);
  let remainder = diff % intervals;
  let result = '';
  for (let i = 0; i < str.length; i++) {
    result += str[i];
    if (i < str.length - 1) {
      let spaceCount = quotient + (remainder > 0 ? 1 : 0);
      if (remainder > 0) remainder--;
      result += '　'.repeat(spaceCount);
    }
  }
  return result;
}

export const outputPdf = async (
  families: Family[],
  sender: Sender,
  positions: Positions,
  fontSizes: FontSizes,
  lineHeights: LineHeights,
  addressMaxChars: number,
  postalCodeAdvance: number,
  senderAddressMaxChars: number,
  senderPostalCodeAdvance: number,
  convertsToKanjiNumber: boolean,
  addressAlignBottom: boolean,
  addressLine2Offset: number,
) => {
  const widthPt = mmToPt(width);
  const heightPt = mmToPt(height);

  // generate images on canvas
  const canvas = document.createElement('canvas');
  canvas.width = mmToCanvasPx(width);
  canvas.height = mmToCanvasPx(height);
  const context = canvas.getContext('2d');
  if (context == null) {
    return;
  }

  const base64s: string[] = [];
  for (const family of families) {
    await drawFamilyImage(
      family,
      sender,
      positions,
      fontSizes,
      lineHeights,
      addressMaxChars,
      postalCodeAdvance,
      senderAddressMaxChars,
      senderPostalCodeAdvance,
      convertsToKanjiNumber,
      addressAlignBottom,
      addressLine2Offset,
      canvas,
      context,
    );
    base64s.push(canvas.toDataURL('image/png'));
  }

  const pdfDoc = await PDFDocument.create();
  const pages = families.map(() => pdfDoc.addPage([widthPt, heightPt]));

  const pngImages = base64s.map((base64) => pdfDoc.embedPng(base64));
  Promise.all(pngImages).then((resolved) => {
    for (let i = 0; i < resolved.length; i++) {
      console.log(pdfDoc.getPageCount());
      pages[i].drawImage(resolved[i], { x: 0, y: 0, width: widthPt, height: heightPt });
    }
  });

  const thisYear = new Date().getFullYear();
  const blobUrl = URL.createObjectURL(new Blob([await pdfDoc.save()]));
  const link = document.createElement('a');
  link.href = blobUrl;
  link.setAttribute('download', `nenga${thisYear}.pdf`);
  link.click();
  link.remove();
  URL.revokeObjectURL(blobUrl);
};
