import React, { useMemo } from 'react';
import styled from 'styled-components';
import { YubinBangoCore } from 'yubinbango-core-strict';
import { prefectures } from '../const/prefectures';
import { fontFamily } from '../const/style';
import { familyFields, familiesToCsv, isEmptyFamily, Family } from '../utils/family';
import { Sender } from '../utils/sender';

const Wrapper = styled.div`
  width: 100%;
  position: relative;
`;

const Tr = styled.tr`
  height: 20px;
  line-height: 20px;
  font-size: 12px;
`;

const Th = styled.th<{ length: number }>`
  width: ${(props) => props.length}em;
  min-width: ${(props) => props.length}em;
  white-space: nowrap;
`;

const Input = styled.input`
  width: 100%;
  min-width: 0;
  height: 18px;
  font-size: 12px;
  font-family: ${fontFamily};
  border: none;
  border-bottom: 1px solid #f0f0f0;
  background: transparent;
`;

const Select = styled.select`
  width: 100%;
  height: 20px;
  font-size: 12px;
  font-family: ${fontFamily};
  border: none;
  border-bottom: 1px solid #f0f0f0;
  background: transparent;
  cursor: pointer;
`;

const CautionTd = styled.td`
  color: #c00;
  font-weight: bold;
`;

const Textarea = styled.textarea`
  width: 100%;
  min-height: 400px;
  font-family: ${fontFamily};
`;

interface NavigationProps {
  families: Family[];
  sender: Sender;
  editsCsv: boolean;
  displaysOnlyPrintable: boolean;
  updateFamilies: (families: Family[]) => void;
  updateCsvData: (csv: string) => void;
  setSelectedFamilyIndex: (index: number) => void;
}

const Address = ({
  families,
  sender,
  editsCsv,
  displaysOnlyPrintable,
  updateFamilies,
  updateCsvData,
  setSelectedFamilyIndex,
}: NavigationProps) => {
  const changeEnabled = (e: React.ChangeEvent<HTMLInputElement>, lineIndex: number) => {
    const newFamilies = [...families];
    newFamilies[lineIndex].enabled = e.target.checked;
    updateFamilies(newFamilies);
    if (newFamilies[lineIndex].enabled) {
      setSelectedFamilyIndex(
        newFamilies.slice(0, lineIndex).filter((family) => family.enabled).length,
      );
    }
  };

  const changeTextField = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
    lineIndex: number,
    key: keyof Family,
  ) => {
    const newFamilies = [...families];
    (newFamilies[lineIndex][key] as string) = e.target.value ?? '';
    updateFamilies(newFamilies);
    if (newFamilies[lineIndex].enabled) {
      setSelectedFamilyIndex(
        newFamilies.slice(0, lineIndex).filter((family) => family.enabled).length,
      );
    }
  };

  const selectFamily = (lineIndex: number) => {
    if (families[lineIndex].enabled) {
      setSelectedFamilyIndex(
        families.slice(0, lineIndex).filter((family) => family.enabled).length,
      );
    }
  };

  const predictPostalCode = (postalCode: string, lineIndex: number) => {
    if (postalCode.length !== 7) {
      return;
    }
    new YubinBangoCore(postalCode, (address: any) => {
      if (address.region.length > 0 && address.locality.length > 0) {
        const newFamilies = [...families];
        newFamilies[lineIndex].prefecture = address.region;
        newFamilies[lineIndex].municipalities = address.locality + address.street;
        updateFamilies(newFamilies);
      }
    });
  };

  const textFields = familyFields.slice(1).map((field) => field.key);
  const displayingFamilies = families
    .map((family, originalIndex) => ({ family, originalIndex }))
    .filter(
      ({ family, originalIndex }) =>
        family.enabled || !displaysOnlyPrintable || originalIndex === families.length - 1,
    );

  const senderNameOptions = useMemo(() => {
    const names = new Set<string>();
    if (sender.personalName) names.add(sender.personalName);
    if (sender.consecutiveName1) names.add(sender.consecutiveName1);
    if (sender.consecutiveName2) names.add(sender.consecutiveName2);
    if (sender.consecutiveName3) names.add(sender.consecutiveName3);
    for (const family of families) {
      if (family.senderPersonalName) names.add(family.senderPersonalName);
      if (family.senderConsecutiveName1) names.add(family.senderConsecutiveName1);
    }
    return Array.from(names);
  }, [families, sender]);

  return (
    <Wrapper>
      <datalist id="sender-name-suggestions">
        {senderNameOptions.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>
      {!editsCsv ? (
        <table>
          <tbody>
            <Tr>
              <Th length={2}>印刷</Th>
              <Th length={5}>氏</Th>
              <Th length={5}>名</Th>
              <Th length={5}>敬称</Th>
              <Th length={6}>郵便番号</Th>
              <Th length={5}>都道府県</Th>
              <Th length={10}>市区町村</Th>
              <Th length={8}>番地</Th>
              <Th length={12}>建物名等</Th>
              <Th length={7}>連名1</Th>
              <Th length={5}>連名2</Th>
              <Th length={5}>連名3</Th>
              <Th length={10}>組織名</Th>
              <Th length={6}>肩書</Th>
              <Th length={6}>連名1肩書</Th>
              <Th length={6}>連名2肩書</Th>
              <Th length={6}>連名3肩書</Th>
              <Th length={5}>差出人名</Th>
              <Th length={6}>差出人連名1</Th>
            </Tr>
            {displayingFamilies.map(({ family, originalIndex }) => {
              const errors: string[] = [];
              // postal code
              if (!/^[0-9]{7}$/.test(family.postalCode)) {
                errors.push('郵便番号は 7 桁の数値で記入してください');
              }
              // prefecture
              if (prefectures.indexOf(family.prefecture) < 0) {
                errors.push('都道府県が不正です');
              }

              return (
                <React.Fragment key={originalIndex}>
                  <Tr key={originalIndex}>
                    <td>
                      <input
                        type="checkbox"
                        checked={family.enabled}
                        onChange={(e) => changeEnabled(e, originalIndex)}
                        onSelect={() => selectFamily(originalIndex)}
                      />
                    </td>
                    {textFields.map((field) => (
                      <td key={field}>
                        {field === 'honorific' ? (
                          <Select
                            value={family.honorific}
                            onChange={(e) => changeTextField(e, originalIndex, field)}
                            onFocus={() => selectFamily(originalIndex)}
                          >
                            {family.honorific === '' && <option value="">(様)</option>}
                            <option value="様">様</option>
                            <option value="御中">御中</option>
                            {family.honorific !== '' &&
                              family.honorific !== '様' &&
                              family.honorific !== '御中' && (
                                <option value={family.honorific}>{family.honorific}</option>
                              )}
                          </Select>
                        ) : (
                          <Input
                            value={family[field] as string}
                            list={
                              field === 'senderPersonalName' || field === 'senderConsecutiveName1'
                                ? 'sender-name-suggestions'
                                : undefined
                            }
                            onChange={(e) => {
                              changeTextField(e, originalIndex, field);
                              if (field === 'postalCode') {
                                predictPostalCode(e.target.value, originalIndex);
                              }
                            }}
                            onSelect={() => selectFamily(originalIndex)}
                          />
                        )}
                      </td>
                    ))}
                  </Tr>
                  {errors.length > 0 && !isEmptyFamily(family) && (
                    <Tr>
                      <td></td>
                      <CautionTd colSpan={textFields.length}>{errors.join('、')}</CautionTd>
                    </Tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      ) : (
        <Textarea onChange={(e) => updateCsvData(e.target.value)}>
          {familiesToCsv(families)}
        </Textarea>
      )}
    </Wrapper>
  );
};

export default Address;
