export interface Family {
  enabled: boolean;
  familyName: string;
  personalName: string;
  honorific: string;
  postalCode: string;
  prefecture: string;
  municipalities: string;
  address: string;
  building: string;
  consecutiveName1: string;
  consecutiveName2: string;
  consecutiveName3: string;
  organization: string;
  title: string;
  consecutiveTitle1: string;
  consecutiveTitle2: string;
  consecutiveTitle3: string;
  senderPersonalName: string;
  senderConsecutiveName1: string;
}

export const familyFields: { key: keyof Family; label: string }[] = [
  { key: 'enabled', label: '印刷' },
  { key: 'familyName', label: '姓' },
  { key: 'personalName', label: '名' },
  { key: 'honorific', label: '敬称' },
  { key: 'postalCode', label: '郵便番号' },
  { key: 'prefecture', label: '都道府県' },
  { key: 'municipalities', label: '市区町村' },
  { key: 'address', label: '番地' },
  { key: 'building', label: '建物名等' },
  { key: 'consecutiveName1', label: '連名1' },
  { key: 'consecutiveName2', label: '連名2' },
  { key: 'consecutiveName3', label: '連名3' },
  { key: 'organization', label: '組織名' },
  { key: 'title', label: '肩書' },
  { key: 'consecutiveTitle1', label: '連名1肩書' },
  { key: 'consecutiveTitle2', label: '連名2肩書' },
  { key: 'consecutiveTitle3', label: '連名3肩書' },
  { key: 'senderPersonalName', label: '差出人名' },
  { key: 'senderConsecutiveName1', label: '差出人連名1' },
];

export const normalizeFamily = (family: Partial<Family>): Family => ({
  enabled: Boolean(family.enabled),
  familyName: family.familyName ?? '',
  personalName: family.personalName ?? '',
  honorific: family.honorific ?? '',
  postalCode: family.postalCode ?? '',
  prefecture: family.prefecture ?? '',
  municipalities: family.municipalities ?? '',
  address: family.address ?? '',
  building: family.building ?? '',
  consecutiveName1: family.consecutiveName1 ?? '',
  consecutiveName2: family.consecutiveName2 ?? '',
  consecutiveName3: family.consecutiveName3 ?? '',
  organization: family.organization ?? '',
  title: family.title ?? '',
  consecutiveTitle1: family.consecutiveTitle1 ?? '',
  consecutiveTitle2: family.consecutiveTitle2 ?? '',
  consecutiveTitle3: family.consecutiveTitle3 ?? '',
  senderPersonalName: family.senderPersonalName ?? '',
  senderConsecutiveName1: family.senderConsecutiveName1 ?? '',
});

export const readCsv = (csv: string) => {
  const data: Family[] = [];
  const lines = csv.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const headers = lines[0].split(',').map((h) => h.trim());
  const reversedLabels: { [key in string]: string } = familyFields.reduce(
    (previous, current) => ({ [current.label]: current.key, ...previous }),
    {},
  );

  for (let y = 1; y < lines.length; y++) {
    const bodies = lines[y].split(',');
    const family: { [key in string]: any } = { enabled: false };
    for (let x = 0; x < Math.min(bodies.length, headers.length); x++) {
      if (headers[x] === '印刷') {
        family.enabled = bodies[x] === 'o';
      } else if (headers[x] in reversedLabels) {
        family[reversedLabels[headers[x]]] = bodies[x];
      }
    }
    data.push(normalizeFamily(family));
  }
  return data;
};

export const familiesToCsv = (families: Family[]) => {
  const delimiter = ',';
  const header = familyFields.map((item) => item.label).join(delimiter);
  const body = families.map((family) =>
    familyFields.map(({ key }) =>
      key === 'enabled'
        ? family.enabled
          ? 'o'
          : 'x'
        : key in family
        ? (family as { [key in string]: any })[key]
        : '',
    ),
  );
  return [header, ...body].join('\n');
};

export const saveCsv = (families: Family[]) => {
  const blob = new Blob([familiesToCsv(families)], { type: 'text/csv' }); //配列に上記の文字列(str)を設定
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'address.csv';
  link.click();
};

export const saveFamiliesToLocalStorage = (families: Family[]) => {
  const json = JSON.stringify(families);
  localStorage.setItem('families', json);
};

export const convertNumbersToKanji = (text: string): string => {
  const kanjiNumbers: { [key: string]: string } = {
    '0': '〇', '０': '〇',
    '1': '一', '１': '一',
    '2': '二', '２': '二',
    '3': '三', '３': '三',
    '4': '四', '４': '四',
    '5': '五', '５': '五',
    '6': '六', '６': '六',
    '7': '七', '７': '七',
    '8': '八', '８': '八',
    '9': '九', '９': '九',
  };

  return text.replace(/[0-9０-９]/g, (digit) => kanjiNumbers[digit] || digit);
};

export const consistentAddress = (address: string, convertToKanji: boolean = false) => {
  let result = address
    .replace(/[A-Za-z0-9]/g, (s) => String.fromCharCode(s.charCodeAt(0) + 0xfee0))
    .replace(/-/g, '―');

  if (convertToKanji) {
    result = convertNumbersToKanji(result);
  }

  return result;
};

export const isEmptyFamily = (family: Family) =>
  !family.enabled &&
  family.familyName.length === 0 &&
  family.personalName.length === 0 &&
  family.honorific.length === 0 &&
  family.postalCode.length === 0 &&
  family.prefecture.length === 0 &&
  family.municipalities.length === 0 &&
  family.address.length === 0 &&
  family.building.length === 0 &&
  family.consecutiveName1.length === 0 &&
  family.consecutiveName2.length === 0 &&
  family.consecutiveName3.length === 0 &&
  family.organization.length === 0 &&
  family.title.length === 0 &&
  family.consecutiveTitle1.length === 0 &&
  family.consecutiveTitle2.length === 0 &&
  family.consecutiveTitle3.length === 0 &&
  family.senderPersonalName.length === 0 &&
  family.senderConsecutiveName1.length === 0;

export const fillFamilies = (families: Partial<Family>[]) => {
  const normalizedFamilies = families.map(normalizeFamily);
  const filteredFamilies = normalizedFamilies.filter((family) => !isEmptyFamily(family));
  const newFamily = [normalizeFamily({})];
  return [...filteredFamilies, ...newFamily];
};
