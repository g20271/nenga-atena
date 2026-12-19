import React, { useEffect, useMemo, useState } from 'react';
import styled from 'styled-components';
import Description from './Description';
import Header from './Header';
import Address from './Address';
import Left from './Left';
import { fontFamily } from '../const/style';
import {
  fillFamilies,
  readCsv,
  saveCsv,
  saveFamiliesToLocalStorage,
  Family,
} from '../utils/family';
import {
  createEmptySender,
  readSenderCsv,
  saveSenderCsv,
  saveSenderToLocalStorage,
  Sender,
} from '../utils/sender';
import { outputPdf } from '../utils/draw';
import {
  saveStylesToLocalStorage,
  FontSizes,
  LineHeights,
  Positions,
  downloadStyleSettings,
  readStyleSettings,
  normalizePositions,
  normalizeFontSizes,
  normalizeLineHeights,
  DEFAULT_ORGANIZATION_POSITION,
  DEFAULT_ORGANIZATION_FONT_SIZE,
  DEFAULT_ORGANIZATION_LINE_HEIGHT,
} from '../utils/style';

const Page = styled.div`
  font-size: 14px;
  font-family: ${fontFamily};
`;

const HeaderWrapper = styled.div`
  background: #fff;
  position: sticky;
  top: 0;
  z-index: 2;
`;

const Main = styled.main`
  margin: 10px 30px 30px 30px;
  display: flex;
  gap: 30px;
`;

const LeftWrapper = styled.div`
  width: 300px;
  flex-shrink: 0;
`;

const Right = styled.div`
  flex: 1;
  min-width: 0;
  overflow-x: auto;
`;

const DescriptionWrapper = styled.div`
  margin-top: 30px;
`;

const Footer = styled.footer`
  line-height: 24px;
  margin-top: 30px;
`;

const App = () => {
  const [families, setFamilies] = useState<Family[]>([]);
  const [selectedFamilyIndex, setSelectedFamilyIndex] = useState(0);
  const [editsCsv, setEditsCsv] = useState(false);
  const [displaysOnlyPrintable, setDisplaysOnlyPrintable] = useState(false);
  const [convertsToKanjiNumber, setConvertsToKanjiNumber] = useState(false);

  // sender
  const [sender, setSender] = useState<Sender>(createEmptySender());

  // styles
  const [positions, setPositions] = useState<Positions>({
    postalCode: [45, 11.75],
    address: [90, 30],
    organization: [...DEFAULT_ORGANIZATION_POSITION],
    name: [50, 74],
    senderPostalCode: [6.5, 123],
    senderAddress: [30, 70],
    senderName: [15, 94],
  });
  const [fontSizes, setFontSizes] = useState<FontSizes>({
    postalCode: 8,
    address: 5,
    organization: DEFAULT_ORGANIZATION_FONT_SIZE,
    name: 10,
    senderPostalCode: 5,
    senderAddress: 3.5,
    senderName: 5,
  });
  const [lineHeights, setLineHeights] = useState<LineHeights>({
    postalCode: 8,
    address: 7,
    organization: DEFAULT_ORGANIZATION_LINE_HEIGHT,
    name: 13,
    senderPostalCode: 4,
    senderAddress: 5,
    senderName: 7,
  });
  const [addressMaxChars, setAddressMaxChars] = useState<number>(12);
  const [postalCodeAdvance, setPostalCodeAdvance] = useState<number>(7);
  const [senderAddressMaxChars, setSenderAddressMaxChars] = useState<number>(16);
  const [senderPostalCodeAdvance, setSenderPostalCodeAdvance] = useState<number>(4.1);
  const [addressAlignBottom, setAddressAlignBottom] = useState<boolean>(false);
  const [addressLine2Offset, setAddressLine2Offset] = useState<number>(0);

  const updatePositions = (value: Positions) => {
    setPositions(value);
    saveStylesToLocalStorage(value, fontSizes, lineHeights, addressMaxChars, postalCodeAdvance, senderAddressMaxChars, senderPostalCodeAdvance, addressAlignBottom, addressLine2Offset);
  };

  const updateFontSizes = (value: FontSizes) => {
    setFontSizes(value);
    saveStylesToLocalStorage(positions, value, lineHeights, addressMaxChars, postalCodeAdvance, senderAddressMaxChars, senderPostalCodeAdvance, addressAlignBottom, addressLine2Offset);
  };

  const updateLineHeights = (value: LineHeights) => {
    setLineHeights(value);
    saveStylesToLocalStorage(positions, fontSizes, value, addressMaxChars, postalCodeAdvance, senderAddressMaxChars, senderPostalCodeAdvance, addressAlignBottom, addressLine2Offset);
  };

  const updateAddressMaxChars = (value: number) => {
    setAddressMaxChars(value);
    saveStylesToLocalStorage(positions, fontSizes, lineHeights, value, postalCodeAdvance, senderAddressMaxChars, senderPostalCodeAdvance, addressAlignBottom, addressLine2Offset);
  };

  const updatePostalCodeAdvance = (value: number) => {
    setPostalCodeAdvance(value);
    saveStylesToLocalStorage(positions, fontSizes, lineHeights, addressMaxChars, value, senderAddressMaxChars, senderPostalCodeAdvance, addressAlignBottom, addressLine2Offset);
  };

  const updateSenderAddressMaxChars = (value: number) => {
    setSenderAddressMaxChars(value);
    saveStylesToLocalStorage(positions, fontSizes, lineHeights, addressMaxChars, postalCodeAdvance, value, senderPostalCodeAdvance, addressAlignBottom, addressLine2Offset);
  };

  const updateSenderPostalCodeAdvance = (value: number) => {
    setSenderPostalCodeAdvance(value);
    saveStylesToLocalStorage(positions, fontSizes, lineHeights, addressMaxChars, postalCodeAdvance, senderAddressMaxChars, value, addressAlignBottom, addressLine2Offset);
  };

  const updateAddressAlignBottom = (value: boolean) => {
    setAddressAlignBottom(value);
    saveStylesToLocalStorage(positions, fontSizes, lineHeights, addressMaxChars, postalCodeAdvance, senderAddressMaxChars, senderPostalCodeAdvance, value, addressLine2Offset);
  };

  const updateAddressLine2Offset = (value: number) => {
    setAddressLine2Offset(value);
    saveStylesToLocalStorage(positions, fontSizes, lineHeights, addressMaxChars, postalCodeAdvance, senderAddressMaxChars, senderPostalCodeAdvance, addressAlignBottom, value);
  };

  // sender
  const updateSender = (value: Sender) => {
    setSender(value);
    saveSenderToLocalStorage(value);
  };

  const updateSenderCsvData = (csv: string) => {
    const newSender = readSenderCsv(csv);
    if (newSender) {
      updateSender(newSender);
    }
  };

  const saveSenderCsvWrapper = () => {
    saveSenderCsv(sender);
  };

  // family
  const updateFamilies = (families: Family[]) => {
    setFamilies(fillFamilies(families));
    saveFamiliesToLocalStorage(families);
  };

  const updateCsvData = (csv: string) => {
    const families = readCsv(csv);
    updateFamilies(families);
  };

  const saveCsvWrapper = () => {
    saveCsv(families);
  };

  const downloadSettingsWrapper = () => {
    downloadStyleSettings(
      positions,
      fontSizes,
      lineHeights,
      addressMaxChars,
      postalCodeAdvance,
      senderAddressMaxChars,
      senderPostalCodeAdvance,
      addressAlignBottom,
      addressLine2Offset,
    );
  };

  const loadSettingsFromJson = (json: string) => {
    const settings = readStyleSettings(json);
    if (settings) {
      setPositions(settings.positions);
      setFontSizes(settings.fontSizes);
      setLineHeights(settings.lineHeights);
      setAddressMaxChars(settings.addressMaxChars);
      setPostalCodeAdvance(settings.postalCodeAdvance);
      if ('senderAddressMaxChars' in settings) {
        setSenderAddressMaxChars(settings.senderAddressMaxChars);
      }
      if ('senderPostalCodeAdvance' in settings) {
        setSenderPostalCodeAdvance(settings.senderPostalCodeAdvance);
      }
      const nextAddressAlignBottom =
        typeof settings.addressAlignBottom === 'boolean' ? settings.addressAlignBottom : false;
      const nextAddressLine2Offset =
        typeof settings.addressLine2Offset === 'number' ? settings.addressLine2Offset : 0;
      setAddressAlignBottom(nextAddressAlignBottom);
      setAddressLine2Offset(nextAddressLine2Offset);
      saveStylesToLocalStorage(
        settings.positions,
        settings.fontSizes,
        settings.lineHeights,
        settings.addressMaxChars,
        settings.postalCodeAdvance,
        settings.senderAddressMaxChars || senderAddressMaxChars,
        settings.senderPostalCodeAdvance || senderPostalCodeAdvance,
        nextAddressAlignBottom,
        nextAddressLine2Offset,
      );
    }
  };

  const selectedFamilies = useMemo(() => families.filter((family) => family.enabled), [families]);

  const setPreviousFamilyIndex = () => {
    setSelectedFamilyIndex(
      selectedFamilyIndex > 0 ? selectedFamilyIndex - 1 : selectedFamilies.length - 1,
    );
  };

  const setNextFamilyIndex = () => {
    setSelectedFamilyIndex(
      selectedFamilyIndex + 1 < selectedFamilies.length ? selectedFamilyIndex + 1 : 0,
    );
  };

  const outputPdfWrapper = () => {
    outputPdf(
      selectedFamilies,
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
    );
  };

  // restore
  useEffect(() => {
    const familiesJson = localStorage.getItem('families');
    updateFamilies([]);
    if (familiesJson) {
      const familyArray = JSON.parse(familiesJson);
      if (Array.isArray(familyArray)) {
        updateFamilies(familyArray);
      }
    }

    const senderJson = localStorage.getItem('sender');
    if (senderJson) {
      const senderData = JSON.parse(senderJson);
      setSender(senderData);
    }

    const stylesJson = localStorage.getItem('styles');
    if (stylesJson) {
      const styles = JSON.parse(stylesJson);
      if (
        ['positions', 'fontSizes', 'lineHeights', 'addressMaxChars', 'postalCodeAdvance'].every(
          (key) => key in styles,
        )
      ) {
        setPositions(normalizePositions(styles.positions));
        setFontSizes(normalizeFontSizes(styles.fontSizes));
        setLineHeights(normalizeLineHeights(styles.lineHeights));
        setAddressMaxChars(styles.addressMaxChars);
        setPostalCodeAdvance(styles.postalCodeAdvance);
        if ('senderAddressMaxChars' in styles) {
          setSenderAddressMaxChars(styles.senderAddressMaxChars);
        }
        if ('senderPostalCodeAdvance' in styles) {
          setSenderPostalCodeAdvance(styles.senderPostalCodeAdvance);
        }
        if ('addressAlignBottom' in styles) {
          setAddressAlignBottom(Boolean(styles.addressAlignBottom));
        }
        if ('addressLine2Offset' in styles && typeof styles.addressLine2Offset === 'number') {
          setAddressLine2Offset(styles.addressLine2Offset);
        }
      }
    }

    const settingsJson = localStorage.getItem('settings');
    if (settingsJson) {
      const settings = JSON.parse(settingsJson);
      if ('convertsToKanjiNumber' in settings) {
        setConvertsToKanjiNumber(settings.convertsToKanjiNumber);
      }
    }
  }, []);

  // save settings to localStorage
  useEffect(() => {
    const settings = { convertsToKanjiNumber };
    localStorage.setItem('settings', JSON.stringify(settings));
  }, [convertsToKanjiNumber]);

  return (
    <Page>
      <HeaderWrapper>
        <Header
          editsCsv={editsCsv}
          displaysOnlyPrintable={displaysOnlyPrintable}
          convertsToKanjiNumber={convertsToKanjiNumber}
          updateCsvData={updateCsvData}
          setEditsCsv={setEditsCsv}
          setDisplaysOnlyPrintable={setDisplaysOnlyPrintable}
          setConvertsToKanjiNumber={setConvertsToKanjiNumber}
          outputPdf={outputPdfWrapper}
          saveCsv={saveCsvWrapper}
        />
      </HeaderWrapper>
      <Main>
        <LeftWrapper>
          <Left
            selectedFamilies={selectedFamilies}
            selectedFamilyIndex={selectedFamilyIndex}
            sender={sender}
            positions={positions}
            fontSizes={fontSizes}
            lineHeights={lineHeights}
            addressMaxChars={addressMaxChars}
            postalCodeAdvance={postalCodeAdvance}
            senderAddressMaxChars={senderAddressMaxChars}
            senderPostalCodeAdvance={senderPostalCodeAdvance}
            convertsToKanjiNumber={convertsToKanjiNumber}
            addressAlignBottom={addressAlignBottom}
            addressLine2Offset={addressLine2Offset}
            setPreviousFamilyIndex={setPreviousFamilyIndex}
            setNextFamilyIndex={setNextFamilyIndex}
            setSender={updateSender}
            setPositions={updatePositions}
            setFontSizes={updateFontSizes}
            setLineHeights={updateLineHeights}
            setAddressMaxChars={updateAddressMaxChars}
            setPostalCodeAdvance={updatePostalCodeAdvance}
            setSenderAddressMaxChars={updateSenderAddressMaxChars}
            setSenderPostalCodeAdvance={updateSenderPostalCodeAdvance}
            setAddressAlignBottom={updateAddressAlignBottom}
            setAddressLine2Offset={updateAddressLine2Offset}
            updateSenderCsvData={updateSenderCsvData}
            saveSenderCsv={saveSenderCsvWrapper}
            downloadSettings={downloadSettingsWrapper}
            loadSettings={loadSettingsFromJson}
          />
        </LeftWrapper>
        <Right>
          <Address
            families={families}
            sender={sender}
            editsCsv={editsCsv}
            displaysOnlyPrintable={displaysOnlyPrintable}
            updateFamilies={updateFamilies}
            updateCsvData={updateCsvData}
            setSelectedFamilyIndex={setSelectedFamilyIndex}
          />
          <DescriptionWrapper>
            <Description />
          </DescriptionWrapper>
          <Footer>
            <small>
              Copyright (c) 2022–2023 いなにわうどん. This software is released under{' '}
              <a href="https://opensource.org/licenses/mit-license.php">the MIT Liscense</a>. The
              source code is available on{' '}
              <a href="https://github.com/inaniwaudon/nengajo-atena">GitHub</a>.
            </small>
          </Footer>
        </Right>
      </Main>
    </Page>
  );
};

export default App;
