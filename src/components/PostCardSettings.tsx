import React from 'react';
import styled from 'styled-components';

import SwitchButton from './SwitchButton';
import { InputBox } from '../utils/components';
import { FontSizes, LineHeights, Part, Positions } from '../utils/style';

const Details = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const DetailedLine = styled.div``;

const HintText = styled.div`
  font-size: 11px;
  color: #666;
  margin-bottom: 2px;
`;

const LeftLabel = styled.div`
  width: 6.2em;
  margin-right: 8px;
  display: inline-block;
  white-space: nowrap;
`;

const Input = styled(InputBox)<{ length: number }>`
  width: ${(props) => props.length}em;
`;

interface PostCardSettingsProps {
  selectedPart: Part;
  positions: Positions;
  fontSizes: FontSizes;
  lineHeights: LineHeights;
  addressMaxChars: number;
  postalCodeAdvance: number;
  senderAddressMaxChars: number;
  senderPostalCodeAdvance: number;
  addressAlignBottom: boolean;
  addressLine2Offset: number;
  setSelectedPart(value: Part): void;
  setPositions: (value: Positions) => void;
  setFontSizes: (value: FontSizes) => void;
  setLineHeights: (value: LineHeights) => void;
  setAddressMaxChars: (value: number) => void;
  setPostalCodeAdvance: (value: number) => void;
  setSenderAddressMaxChars: (value: number) => void;
  setSenderPostalCodeAdvance: (value: number) => void;
  setAddressAlignBottom: (value: boolean) => void;
  setAddressLine2Offset: (value: number) => void;
}

const PostCardSettings = ({
  selectedPart,
  positions,
  fontSizes,
  lineHeights,
  addressMaxChars,
  postalCodeAdvance,
  senderAddressMaxChars,
  senderPostalCodeAdvance,
  addressAlignBottom,
  addressLine2Offset,
  setSelectedPart,
  setPositions,
  setFontSizes,
  setLineHeights,
  setAddressMaxChars,
  setPostalCodeAdvance,
  setSenderAddressMaxChars,
  setSenderPostalCodeAdvance,
  setAddressAlignBottom,
  setAddressLine2Offset,
}: PostCardSettingsProps) => {
  const addressPartItems: { key: Part; label: string }[] = [
    { key: 'name', label: '名前' },
    { key: 'organization', label: '組織名' },
    { key: 'address', label: '住所' },
    { key: 'postalCode', label: '郵便番号' },
  ];

  const senderPartItems: { key: Part; label: string }[] = [
    { key: 'senderName', label: '差出人名' },
    { key: 'senderAddress', label: '差出人住所' },
    { key: 'senderPostalCode', label: '差出人〒' },
  ];

  const changePosition = (e: React.ChangeEvent<HTMLInputElement>, x: boolean) => {
    const newPositions: Positions = { ...positions };
    newPositions[selectedPart][x ? 0 : 1] = parseFloat(e.target.value);
    setPositions(newPositions);
  };

  const changeFontSize = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newFontSizes: FontSizes = { ...fontSizes };
    newFontSizes[selectedPart] = parseFloat(e.target.value);
    setFontSizes(newFontSizes);
  };

  const changeLineHeight = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newLineHeights: LineHeights = { ...lineHeights };
    newLineHeights[selectedPart] = parseFloat(e.target.value);
    setLineHeights(newLineHeights);
  };

  const changeAddressMaxChars = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAddressMaxChars(parseInt(e.target.value));
  };

  const changePostalCodeAdvance = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPostalCodeAdvance(parseFloat(e.target.value));
  };

  const changeSenderAddressMaxChars = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSenderAddressMaxChars(parseInt(e.target.value));
  };

  const changeSenderPostalCodeAdvance = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSenderPostalCodeAdvance(parseFloat(e.target.value));
  };

  const changeAddressAlignBottom = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAddressAlignBottom(e.target.checked);
  };

  const changeAddressLine2Offset = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setAddressLine2Offset(Number.isNaN(val) ? 0 : val);
  };

  return (
    <div>
      <SwitchButton<Part>
        items={addressPartItems}
        selectedItem={selectedPart}
        setSelectedItem={setSelectedPart}
      />
      <SwitchButton<Part>
        items={senderPartItems}
        selectedItem={selectedPart}
        setSelectedItem={setSelectedPart}
      />
      <Details>
        {(selectedPart === 'name' || selectedPart === 'senderName') && (
          <HintText>※ 1行〜複数行全体の中心位置を指定します</HintText>
        )}
        {selectedPart === 'organization' && (
          <HintText>※ 名前の右端・中心からの相対位置を指定します</HintText>
        )}
        <DetailedLine>
          <LeftLabel>
            {selectedPart === 'organization'
              ? '相対 X 座標'
              : selectedPart === 'name' || selectedPart === 'senderName'
              ? '中心 X 座標'
              : 'X 座標'}
          </LeftLabel>
          <label>
            <Input
              type="number"
              length={4}
              value={positions[selectedPart][0]}
              step={0.25}
              onChange={(e) => changePosition(e, true)}
            />{' '}
            mm
          </label>{' '}
        </DetailedLine>
        <DetailedLine>
          <LeftLabel>
            {selectedPart === 'organization'
              ? '相対 Y 座標'
              : selectedPart === 'name' || selectedPart === 'senderName'
              ? '中心 Y 座標'
              : 'Y 座標'}
          </LeftLabel>
          <label>
            <Input
              type="number"
              length={4}
              value={positions[selectedPart][1]}
              step={0.25}
              onChange={(e) => changePosition(e, false)}
            />{' '}
            mm
          </label>
        </DetailedLine>
        <DetailedLine>
          <LeftLabel>サイズ</LeftLabel>
          <Input
            type="number"
            length={4}
            value={fontSizes[selectedPart]}
            step={0.25}
            onChange={changeFontSize}
          />{' '}
          mm（{fontSizes[selectedPart] * 4} Q）
        </DetailedLine>
        <DetailedLine>
          <LeftLabel>行送り</LeftLabel>
          <Input
            type="number"
            length={4}
            value={lineHeights[selectedPart]}
            step={0.5}
            onChange={changeLineHeight}
          />{' '}
          mm（{lineHeights[selectedPart] * 4} Q）
        </DetailedLine>
        {selectedPart === 'address' && (
          <>
            <DetailedLine>
              <LeftLabel>最大字数</LeftLabel>
              <Input
                type="number"
                length={4}
                value={addressMaxChars}
                onChange={changeAddressMaxChars}
              />
            </DetailedLine>
            <DetailedLine>
              <LeftLabel>2行目下揃え</LeftLabel>
              <label>
                <input
                  type="checkbox"
                  checked={addressAlignBottom}
                  onChange={changeAddressAlignBottom}
                />{' '}
                1行目の下に揃える
              </label>
            </DetailedLine>
            <DetailedLine>
              <LeftLabel>2行目下げ</LeftLabel>
              <Input
                type="number"
                length={4}
                value={addressLine2Offset}
                step={0.5}
                onChange={changeAddressLine2Offset}
              />{' '}
              mm
            </DetailedLine>
          </>
        )}
        {selectedPart === 'postalCode' && (
          <DetailedLine>
            <LeftLabel>字送り</LeftLabel>
            <Input
              type="number"
              length={4}
              value={postalCodeAdvance}
              step={0.5}
              onChange={changePostalCodeAdvance}
            />{' '}
            mm（{postalCodeAdvance * 4} Q）
          </DetailedLine>
        )}
        {selectedPart === 'senderAddress' && (
          <DetailedLine>
            <LeftLabel>最大字数</LeftLabel>
            <Input
              type="number"
              length={4}
              value={senderAddressMaxChars}
              onChange={changeSenderAddressMaxChars}
            />
          </DetailedLine>
        )}
        {selectedPart === 'senderPostalCode' && (
          <DetailedLine>
            <LeftLabel>字送り</LeftLabel>
            <Input
              type="number"
              length={4}
              value={senderPostalCodeAdvance}
              step={0.5}
              onChange={changeSenderPostalCodeAdvance}
            />{' '}
            mm（{senderPostalCodeAdvance * 4} Q）
          </DetailedLine>
        )}
      </Details>
    </div>
  );
};

export default PostCardSettings;
