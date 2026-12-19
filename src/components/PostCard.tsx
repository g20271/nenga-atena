import React, { useEffect, useRef } from 'react';
import styled from 'styled-components';
import { drawFamilyImage, getOrganizationOrigin, mmToCanvasPx } from '../utils/draw';
import { Family } from '../utils/family';
import { Sender } from '../utils/sender';
import { FontSizes, LineHeights, Part, Positions } from '../utils/style';

const Card = styled.div`
  width: ${100 * 3}px;
  height: ${148 * 3}px;
  box-shadow: 0 1px 10px rgba(0, 0, 0, 0.2);
  position: relative;
`;

const Canvas = styled.canvas`
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1;
`;

const BorderCanvas = styled(Canvas)`
  pointer-events: none;
  z-index: 2;
`;

const BgImg = styled.img`
  width: 100%;
  height: 100%;
  pointer-events: none;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 3;
`;

interface PostCardProps {
  families: Family[];
  selectedFamilyIndex: number;
  sender: Sender;
  positions: Positions;
  fontSizes: FontSizes;
  lineHeights: LineHeights;
  addressMaxChars: number;
  postalCodeAdvance: number;
  senderAddressMaxChars: number;
  senderPostalCodeAdvance: number;
  convertsToKanjiNumber: boolean;
  addressAlignBottom: boolean;
  addressLine2Offset: number;
  selectedPart: Part;
  setSelectedPart: (part: Part) => void;
}

const PostCard = ({
  families,
  selectedFamilyIndex,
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
  selectedPart,
  setSelectedPart,
}: PostCardProps) => {
  const width = 100;
  const height = 148;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvasBorderRef = useRef<HTMLCanvasElement>(null);

  const getPartCrosshairPosition = (part: Part): [number, number] => {
    if (part === 'organization') {
      const currentFamily =
        selectedFamilyIndex >= 0 && selectedFamilyIndex < families.length
          ? families[selectedFamilyIndex]
          : undefined;
      return getOrganizationOrigin(currentFamily, positions, fontSizes, lineHeights);
    }
    return positions[part];
  };

  const onMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const bounding = e.currentTarget.getBoundingClientRect();
    const x = e.pageX - bounding.left;
    const y = e.pageY - bounding.top;

    const mmToScreenPx = (mm: number) => {
      return (mm / 100) * 300;
    };

    const parts: Part[] = ['name', 'organization', 'address', 'postalCode', 'senderName', 'senderAddress', 'senderPostalCode'];
    for (const part of parts) {
      const [px, py] = getPartCrosshairPosition(part);
      const left = mmToScreenPx(px - 4);
      const right = mmToScreenPx(px + 4);
      const top = mmToScreenPx(py - 4);
      const bottom = mmToScreenPx(py + 4);
      if (left <= x && x <= right && top <= y && y <= bottom) {
        setSelectedPart(part);
        break;
      }
    }
  };

  useEffect(() => {
    if (!canvasBorderRef.current) {
      return;
    }
    const context = canvasBorderRef.current.getContext('2d');
    if (!context) {
      return;
    }
    context.clearRect(0, 0, canvasBorderRef.current.width, canvasBorderRef.current.height);
    context.lineWidth = 4;

    const parts: Part[] = ['name', 'organization', 'address', 'postalCode', 'senderName', 'senderAddress', 'senderPostalCode'];
    for (const part of parts) {
      const [px, py] = getPartCrosshairPosition(part);
      context.strokeStyle = selectedPart === part ? '#00f' : '#ccc';
      context.beginPath();
      context.moveTo(mmToCanvasPx(px - 4), mmToCanvasPx(py));
      context.lineTo(mmToCanvasPx(px + 4), mmToCanvasPx(py));
      context.moveTo(mmToCanvasPx(px), mmToCanvasPx(py - 4));
      context.lineTo(mmToCanvasPx(px), mmToCanvasPx(py + 4));
      context.stroke();
    }
  }, [selectedPart, positions, fontSizes, lineHeights, families, selectedFamilyIndex]);

  useEffect(() => {
    if (!canvasRef.current) {
      return;
    }
    const context = canvasRef.current.getContext('2d');
    if (context && selectedFamilyIndex >= 0 && selectedFamilyIndex < families.length) {
      drawFamilyImage(
        families[selectedFamilyIndex],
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
        canvasRef.current,
        context,
      );
    }
  }, [
    families,
    selectedFamilyIndex,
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
  ]);

  return (
    <Card>
      <BorderCanvas
        width={mmToCanvasPx(width)}
        height={mmToCanvasPx(height)}
        ref={canvasBorderRef}
      />
      <Canvas
        width={mmToCanvasPx(width)}
        height={mmToCanvasPx(height)}
        ref={canvasRef}
        onMouseDown={onMouseDown}
      />
      <BgImg src="hagaki.png" />
    </Card>
  );
};

export default PostCard;
