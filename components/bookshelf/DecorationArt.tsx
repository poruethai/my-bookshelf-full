import { Image, type ImageSourcePropType } from 'react-native';
import Svg, { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';
import { decorationInfo, isDecorationKind, type DecorationKind } from '@/constants/decorations';

/** Decorations drawn from a picture (transparent PNG) instead of SVG. */
const IMAGE_ART = {
  skull: require('@/assets/decorations/skull.png') as ImageSourcePropType,
};
type ImageKind = keyof typeof IMAGE_ART;
const isImageKind = (kind: DecorationKind): kind is ImageKind => kind in IMAGE_ART;

/** Shelf decorations: mostly hand-drawn SVG, drawn in their own size units. */
export function DecorationArt({ kind, scale = 1 }: { kind: string; scale?: number }) {
  const { width, height } = decorationInfo(kind);
  const safeKind: DecorationKind = isDecorationKind(kind) ? kind : 'plant';
  if (isImageKind(safeKind)) {
    return (
      <Image
        source={IMAGE_ART[safeKind]}
        style={{ width: width * scale, height: height * scale }}
        resizeMode="contain"
      />
    );
  }
  return (
    <Svg width={width * scale} height={height * scale} viewBox={`0 0 ${width} ${height}`}>
      {ART[safeKind]}
    </Svg>
  );
}

const ART: Record<Exclude<DecorationKind, ImageKind>, React.ReactElement> = {
  plant: (
    <G>
      <Path d="M35 62 C20 40 8 38 4 22 C18 26 28 36 35 58" fill="#4F7A4A" />
      <Path d="M35 62 C48 38 60 34 66 16 C52 22 42 34 35 58" fill="#5E8C55" />
      <Path d="M35 64 C30 36 34 18 36 4 C42 20 42 40 36 64" fill="#6E9E62" />
      <Path d="M35 66 C22 54 12 56 6 48 C18 46 28 52 35 64" fill="#3F6B3D" />
      <Path d="M35 66 C48 54 58 56 64 46 C52 46 42 52 35 64" fill="#4A7646" />
      <Path d="M16 66 H54 L49 108 H21 Z" fill="#B5673F" />
      <Rect x="13" y="62" width="44" height="9" rx="2" fill="#C97B50" />
    </G>
  ),
  candle: (
    <G>
      <Ellipse cx="17" cy="10" rx="4.5" ry="8" fill="#F2C46B" />
      <Ellipse cx="17" cy="12" rx="2" ry="4" fill="#FFF4D6" />
      <Line x1="17" y1="17" x2="17" y2="24" stroke="#3A2A1C" strokeWidth="1.5" />
      <Rect x="7" y="22" width="20" height="52" rx="3" fill="#F6EEDF" />
      <Path d="M7 28 C11 30 12 36 15 34 C18 32 22 30 27 28 V25 H7 Z" fill="#FFFFFF" />
      <Rect x="2" y="72" width="30" height="8" rx="3" fill="#B08D57" />
    </G>
  ),
  globe: (
    // cream desk globe with sage continents on a curved wooden arm
    <G>
      <Path d="M14 79 C14 73 22 69.5 33 69.5 C44 69.5 52 73 52 79 Z" fill="#5A3520" stroke="#3A2620" strokeWidth="1.4" />
      <Rect x="29.5" y="60" width="7" height="10" rx="1.5" fill="#6E4428" stroke="#3A2620" strokeWidth="1.2" />
      <Circle cx="30" cy="34" r="24" fill="#E9DFC6" stroke="#3A2620" strokeWidth="1.4" />
      <Path d="M14 24 C18 18 26 18 28 24 C30 30 24 32 22 38 C20 44 14 42 12 36 C10.5 31 12 28 14 24 Z" fill="#9CAE88" />
      <Path d="M32 15 C38 13 44 17 46.5 22 C44 26 38 24 36 28 C34 30 30 26 30 21 Z" fill="#9CAE88" />
      <Path d="M36 34 C42 32 48 36 47.5 42 C46.5 50 40 54 36 50 C34 46 36 40 36 34 Z" fill="#9CAE88" />
      <Path d="M20 48 C24 48 26 52 24 56 C22 57 19 54 20 48 Z" fill="#9CAE88" />
      <Path d="M13 30 C13.5 22 19 16 25 14" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="2" fill="none" strokeLinecap="round" />
      <Path d="M36 5 C60 10 64 50 34 63" stroke="#3A2620" strokeWidth="6.2" fill="none" strokeLinecap="round" />
      <Path d="M36 5 C60 10 64 50 34 63" stroke="#6E4428" strokeWidth="3.6" fill="none" strokeLinecap="round" />
      <Circle cx="35" cy="4.5" r="3.4" fill="#6E4428" stroke="#3A2620" strokeWidth="1.2" />
    </G>
  ),
  clock: (
    <G>
      <Path d="M6 66 C6 30 14 8 31 8 C48 8 56 30 56 66 Z" fill="#8A5A3B" />
      <Circle cx="31" cy="34" r="17" fill="#F6EEDF" />
      <Line x1="31" y1="34" x2="31" y2="23" stroke="#2E2119" strokeWidth="2.5" strokeLinecap="round" />
      <Line x1="31" y1="34" x2="39" y2="38" stroke="#2E2119" strokeWidth="2" strokeLinecap="round" />
      <Circle cx="31" cy="34" r="2" fill="#B8823F" />
      <Rect x="2" y="64" width="58" height="8" rx="3" fill="#6B4A2F" />
    </G>
  ),
  bookstack: (
    <G>
      <Rect x="6" y="40" width="80" height="16" rx="2" fill="#5C2A2C" />
      <Rect x="6" y="44" width="80" height="2" fill="#C9A27A" />
      <Rect x="12" y="24" width="72" height="16" rx="2" fill="#3E4652" />
      <Rect x="70" y="24" width="4" height="16" fill="#E0A458" />
      <Rect x="4" y="10" width="68" height="14" rx="2" fill="#A3AD8F" />
      <Rect x="4" y="15" width="68" height="2" fill="#F1E7D6" />
      <Path d="M30 10 V0 L34 4 L38 0 V10" fill="#C25B4A" />
    </G>
  ),
  lamp: (
    <G>
      <Path d="M12 6 H46 L56 44 H2 Z" fill="#E9D9BC" />
      <Path d="M12 6 H46 L48 12 H10 Z" fill="#D6C29E" />
      <Ellipse cx="29" cy="46" rx="20" ry="3" fill="#FFF1C9" opacity="0.8" />
      <Rect x="26" y="44" width="6" height="70" fill="#B08D57" />
      <Rect x="12" y="114" width="34" height="12" rx="4" fill="#8A6643" />
    </G>
  ),
  bookend: (
    <G>
      <Rect x="2" y="90" width="28" height="10" rx="2" fill="#3A3330" />
      <Path d="M4 90 V30 C4 14 14 6 26 4 V90 Z" fill="#4A4440" />
      <Circle cx="15" cy="40" r="5" fill="#B8823F" />
    </G>
  ),
  landscape: (
    // moody, faded vintage landscape in a dark frame
    <G>
      <Rect x="3" y="4" width="86" height="64" rx="2" fill="#4A3524" />
      <Rect x="7" y="8" width="78" height="56" fill="#2F2419" />
      <Rect x="10" y="11" width="72" height="50" fill="#9C9A86" />
      <Rect x="10" y="11" width="72" height="18" fill="#B5AE94" />
      <Circle cx="62" cy="24" r="6" fill="#D9C8A0" opacity="0.7" />
      <Path d="M10 40 C20 30 28 33 36 28 C44 24 52 30 60 27 C68 25 76 30 82 28 V61 H10 Z" fill="#6F7466" />
      <Path d="M10 48 C22 42 34 46 46 42 C58 38 70 44 82 41 V61 H10 Z" fill="#5A5F4F" />
      <Path d="M10 55 C26 52 44 56 60 52 C68 50 76 53 82 52 V61 H10 Z" fill="#45483B" />
      <Path d="M24 50 L27 38 L30 50 Z" fill="#3B3D31" />
      <Path d="M30 51 L33.5 36 L37 51 Z" fill="#3B3D31" />
      <Path d="M66 49 L68.5 40 L71 49 Z" fill="#3B3D31" />
      <Rect x="10" y="11" width="72" height="50" fill="#5C4630" opacity="0.18" />
    </G>
  ),
  typewriter: (
    <G>
      <Rect x="16" y="2" width="44" height="22" fill="#F3EBDD" />
      <Line x1="22" y1="9" x2="52" y2="9" stroke="#9C8B6E" strokeWidth="1" />
      <Line x1="22" y1="14" x2="46" y2="14" stroke="#9C8B6E" strokeWidth="1" />
      <Rect x="8" y="20" width="72" height="8" rx="4" fill="#2B2B2B" />
      <Circle cx="6" cy="24" r="4" fill="#3A3A3A" />
      <Circle cx="82" cy="24" r="4" fill="#3A3A3A" />
      <Path d="M86 22 L94 14" stroke="#B8B8B8" strokeWidth="2" strokeLinecap="round" />
      <Path d="M10 28 H78 L88 52 H0 Z" fill="#2F3A33" />
      <Path d="M30 30 H58 L54 38 H34 Z" fill="#1E2420" />
      <Rect x="2" y="52" width="86" height="12" rx="3" fill="#252E28" />
      <Circle cx="14" cy="46" r="2.6" fill="#E8E1D2" />
      <Circle cx="22" cy="46" r="2.6" fill="#E8E1D2" />
      <Circle cx="30" cy="46" r="2.6" fill="#E8E1D2" />
      <Circle cx="38" cy="46" r="2.6" fill="#E8E1D2" />
      <Circle cx="46" cy="46" r="2.6" fill="#E8E1D2" />
      <Circle cx="54" cy="46" r="2.6" fill="#E8E1D2" />
      <Circle cx="62" cy="46" r="2.6" fill="#E8E1D2" />
      <Circle cx="70" cy="46" r="2.6" fill="#E8E1D2" />
      <Circle cx="18" cy="40" r="2.4" fill="#E8E1D2" />
      <Circle cx="26" cy="40" r="2.4" fill="#E8E1D2" />
      <Circle cx="62" cy="40" r="2.4" fill="#E8E1D2" />
      <Circle cx="70" cy="40" r="2.4" fill="#E8E1D2" />
      <Rect x="26" y="55" width="38" height="4" rx="2" fill="#E8E1D2" />
      <Line x1="10" y1="30" x2="78" y2="30" stroke="#C9A24E" strokeWidth="1" />
    </G>
  ),
  candelabra: (
    <G>
      {/* flames */}
      <Ellipse cx="10" cy="14" rx="3.5" ry="6.5" fill="#F2C46B" />
      <Ellipse cx="33" cy="8" rx="3.5" ry="6.5" fill="#F2C46B" />
      <Ellipse cx="56" cy="14" rx="3.5" ry="6.5" fill="#F2C46B" />
      <Ellipse cx="10" cy="16" rx="1.5" ry="3" fill="#FFF4D6" />
      <Ellipse cx="33" cy="10" rx="1.5" ry="3" fill="#FFF4D6" />
      <Ellipse cx="56" cy="16" rx="1.5" ry="3" fill="#FFF4D6" />
      {/* candles */}
      <Rect x="6" y="20" width="8" height="26" fill="#F1E7D6" />
      <Rect x="29" y="14" width="8" height="26" fill="#F1E7D6" />
      <Rect x="52" y="20" width="8" height="26" fill="#F1E7D6" />
      <Path d="M6 22 C8 25 9 23 10 26 C11 23 12 24 14 22 V20 H6 Z" fill="#FFFFFF" />
      {/* cups and arms */}
      <Rect x="3" y="46" width="14" height="4" rx="1.5" fill="#B08D57" />
      <Rect x="26" y="40" width="14" height="4" rx="1.5" fill="#B08D57" />
      <Rect x="49" y="46" width="14" height="4" rx="1.5" fill="#B08D57" />
      <Path d="M10 50 C10 66 24 68 33 66 C42 68 56 66 56 50" stroke="#9C7A45" strokeWidth="3.5" fill="none" />
      <Rect x="31" y="44" width="4" height="50" fill="#9C7A45" />
      <Circle cx="33" cy="72" r="4" fill="#B08D57" />
      <Circle cx="33" cy="84" r="3" fill="#B08D57" />
      <Path d="M18 106 C22 96 28 94 33 94 C38 94 44 96 48 106 Z" fill="#9C7A45" />
      <Rect x="14" y="104" width="38" height="7" rx="3" fill="#7E6135" />
    </G>
  ),
  armillary: (
    // golden mechanical (armillary) globe: rings around a small earth
    <G>
      <Circle cx="33" cy="44" r="27" stroke="#C9A24E" strokeWidth="3" fill="none" />
      <Ellipse cx="33" cy="44" rx="27" ry="9" stroke="#D8B45E" strokeWidth="2.5" fill="none" />
      <Ellipse cx="33" cy="44" rx="9" ry="27" stroke="#B8903F" strokeWidth="2.5" fill="none" />
      <Ellipse cx="33" cy="44" rx="27" ry="9" stroke="#E2C578" strokeWidth="2" fill="none" transform="rotate(-25 33 44)" />
      <Circle cx="33" cy="44" r="8" fill="#5F87A0" />
      <Path d="M28 41 C31 39 33 42 32 45 C30 47 27 46 28 41 Z" fill="#8DB27A" />
      <Path d="M35 46 C38 45 39 48 37 50 C35 50 34 48 35 46 Z" fill="#8DB27A" />
      <Line x1="13" y1="24" x2="53" y2="64" stroke="#9C7A45" strokeWidth="2" />
      <Circle cx="13" cy="24" r="2.5" fill="#E2C578" />
      <Path d="M28 71 H38 L36 90 H30 Z" fill="#B8903F" />
      <Circle cx="33" cy="80" r="3.5" fill="#D8B45E" />
      <Path d="M14 108 C18 96 26 92 33 92 C40 92 48 96 52 108 Z" fill="#B8903F" />
      <Rect x="10" y="106" width="46" height="6" rx="3" fill="#8A6A33" />
    </G>
  ),
  hourglass: (
    <G>
      <Path d="M11 9 H33 C33 21 25 28 23.5 33 C25 38 33 45 33 57 H11 C11 45 19 38 20.5 33 C19 28 11 21 11 9 Z" fill="#E6EEF0" fillOpacity="0.5" />
      <Path d="M14 19 H30 C28 25 24 29 22 31.5 C20 29 16 25 14 19 Z" fill="#D9B26B" />
      <Line x1="22" y1="31.5" x2="22" y2="49" stroke="#D9B26B" strokeWidth="1" />
      <Path d="M12.5 56.5 C14 50 18 47.5 22 47 C26 47.5 30 50 31.5 56.5 Z" fill="#D9B26B" />
      <Path d="M14.5 12 C15 18 17 22 19.5 26" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <Rect x="5" y="8" width="4" height="50" fill="#6E4428" />
      <Rect x="35" y="8" width="4" height="50" fill="#6E4428" />
      <Rect x="2" y="2" width="40" height="7" rx="2" fill="#8A5A35" />
      <Rect x="2" y="57" width="40" height="7" rx="2" fill="#8A5A35" />
    </G>
  ),
  inkwell: (
    // tall cream quill in a small ink bottle with a gold label
    <G>
      <Path d="M27 55 C21 45 22 37 25 31 L28 31.5 L27 28.5 C30 22 37 13 50.5 4 C53 13 51.5 23 46 32 L42.5 32.5 L44 35.5 C41 42 36 48 31 52 L28.5 51 Z" fill="#F4EEE2" stroke="#3A2620" strokeWidth="1.2" strokeLinejoin="round" />
      <Path d="M23.5 62 C27 46 37 22 50.5 4" stroke="#B8A88E" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      <Rect x="16" y="58" width="16" height="3.5" rx="1.5" fill="#20242C" stroke="#3A2620" strokeWidth="1.1" />
      <Rect x="18" y="61" width="12" height="6" rx="1.5" fill="#2A2F38" stroke="#3A2620" strokeWidth="1.1" />
      <Path d="M8 72 C8 68 12 66 16 66 H32 C36 66 40 68 40 72 V90 C40 92.5 38 93.5 36 93.5 H12 C10 93.5 8 92.5 8 90 Z" fill="#2A2F38" stroke="#3A2620" strokeWidth="1.4" />
      <Rect x="14.5" y="76" width="19" height="10" rx="1.5" fill="#C9A24E" stroke="#3A2620" strokeWidth="0.9" />
      <Line x1="18" y1="81" x2="30" y2="81" stroke="#7A5A28" strokeWidth="0.9" />
      <Path d="M12 71 V88" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="2" strokeLinecap="round" />
    </G>
  ),
  telescope: (
    <G>
      <Line x1="44" y1="46" x2="20" y2="78" stroke="#8A5A35" strokeWidth="2.2" strokeLinecap="round" />
      <Line x1="44" y1="46" x2="68" y2="78" stroke="#8A5A35" strokeWidth="2.2" strokeLinecap="round" />
      <Line x1="44" y1="46" x2="44" y2="78" stroke="#8A5A35" strokeWidth="2.2" strokeLinecap="round" />
      <G transform="rotate(-25 44 40)">
        <Rect x="4" y="37" width="9" height="6" rx="1" fill="#9C7330" />
        <Rect x="12" y="34" width="50" height="12" rx="2" fill="#C9A24E" />
        <Rect x="26" y="34" width="3" height="12" fill="#8A6128" />
        <Rect x="44" y="34" width="3" height="12" fill="#8A6128" />
        <Rect x="60" y="31" width="20" height="18" rx="2" fill="#B8893A" />
        <Ellipse cx="80" cy="40" rx="2" ry="7.5" fill="#6FA3C0" />
        <Line x1="16" y1="37" x2="58" y2="37" stroke="#F1D9A0" strokeWidth="1.2" />
      </G>
      <Circle cx="44" cy="44" r="4" fill="#C9A24E" />
    </G>
  ),
  victorianclock: (
    // Victorian mantel clock: dark wood, brass trim, pendulum window
    <G>
      <Rect x="6" y="77" width="8" height="5" rx="1.5" fill="#C9A24E" stroke="#3A2620" strokeWidth="1" />
      <Rect x="46" y="77" width="8" height="5" rx="1.5" fill="#C9A24E" stroke="#3A2620" strokeWidth="1" />
      <Rect x="28" y="8" width="4" height="5" fill="#C9A24E" stroke="#3A2620" strokeWidth="0.9" />
      <Circle cx="30" cy="6" r="3.5" fill="#C9A24E" stroke="#3A2620" strokeWidth="1.1" />
      <Path d="M8 70 V36 C8 20 18 12 30 12 C42 12 52 20 52 36 V70 Z" fill="#6E3B20" stroke="#3A2620" strokeWidth="1.4" />
      <Path d="M11 31 C6 27 8 20 13.5 21.5 M49 31 C54 27 52 20 46.5 21.5" stroke="#C9A24E" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <Rect x="10" y="44" width="4" height="26" fill="#8A5A35" stroke="#3A2620" strokeWidth="0.8" />
      <Rect x="46" y="44" width="4" height="26" fill="#8A5A35" stroke="#3A2620" strokeWidth="0.8" />
      <Circle cx="30" cy="38" r="15" fill="#C9A24E" stroke="#3A2620" strokeWidth="1.2" />
      <Circle cx="30" cy="38" r="12.5" fill="#F3EBDD" stroke="#3A2620" strokeWidth="0.8" />
      <Line x1="30.00" y1="27.50" x2="30.00" y2="29.80" stroke="#3A2620" strokeWidth="1.3" />
      <Line x1="35.25" y1="28.91" x2="34.65" y2="29.95" stroke="#3A2620" strokeWidth="0.8" />
      <Line x1="39.09" y1="32.75" x2="38.05" y2="33.35" stroke="#3A2620" strokeWidth="0.8" />
      <Line x1="40.50" y1="38.00" x2="38.20" y2="38.00" stroke="#3A2620" strokeWidth="1.3" />
      <Line x1="39.09" y1="43.25" x2="38.05" y2="42.65" stroke="#3A2620" strokeWidth="0.8" />
      <Line x1="35.25" y1="47.09" x2="34.65" y2="46.05" stroke="#3A2620" strokeWidth="0.8" />
      <Line x1="30.00" y1="48.50" x2="30.00" y2="46.20" stroke="#3A2620" strokeWidth="1.3" />
      <Line x1="24.75" y1="47.09" x2="25.35" y2="46.05" stroke="#3A2620" strokeWidth="0.8" />
      <Line x1="20.91" y1="43.25" x2="21.95" y2="42.65" stroke="#3A2620" strokeWidth="0.8" />
      <Line x1="19.50" y1="38.00" x2="21.80" y2="38.00" stroke="#3A2620" strokeWidth="1.3" />
      <Line x1="20.91" y1="32.75" x2="21.95" y2="33.35" stroke="#3A2620" strokeWidth="0.8" />
      <Line x1="24.75" y1="28.91" x2="25.35" y2="29.95" stroke="#3A2620" strokeWidth="0.8" />
      <Line x1="30" y1="38" x2="30" y2="30" stroke="#2A1A12" strokeWidth="1.5" strokeLinecap="round" />
      <Line x1="30" y1="38" x2="35.5" y2="41" stroke="#2A1A12" strokeWidth="1.5" strokeLinecap="round" />
      <Circle cx="30" cy="38" r="1.3" fill="#C9A24E" stroke="#2A1A12" strokeWidth="0.6" />
      <Rect x="21" y="56" width="18" height="12" rx="2" fill="#2A1A12" stroke="#C9A24E" strokeWidth="1.1" />
      <Line x1="30" y1="57" x2="30" y2="62.5" stroke="#C9A24E" strokeWidth="0.9" />
      <Circle cx="30" cy="64" r="2.5" fill="#C9A24E" />
      <Rect x="3" y="69" width="54" height="9" rx="2" fill="#5A3520" stroke="#3A2620" strokeWidth="1.4" />
      <Line x1="6" y1="72.5" x2="54" y2="72.5" stroke="#C9A24E" strokeWidth="0.9" />
    </G>
  ),
  crow: (
    // upright black crow, head turned to look right
    <G>
      <Line x1="21" y1="60" x2="17" y2="72" stroke="#5A5E68" strokeWidth="2.2" strokeLinecap="round" />
      <Line x1="28" y1="62" x2="28" y2="72" stroke="#5A5E68" strokeWidth="2.2" strokeLinecap="round" />
      <Path d="M10 73 H22 M14 73 L11 70.5 M21.5 73 H34 M28 73 L25 70.5" stroke="#5A5E68" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <Path d="M10 40 C8 24 13 11 23 7.5 C31 5 37.5 9.5 39.5 17 C43.5 27 46 39 44.5 51 C47.5 57 50 65 50.5 72 L40.5 64.5 C34 66.5 22 64.5 16 58 C11.5 52.5 10 46 10 40 Z" fill="#23232D" stroke="#0F0F14" strokeWidth="1.4" strokeLinejoin="round" />
      <Path d="M31 26 C40 30 44.5 43 42.5 58 C36.5 56 31 48.5 29 40.5 C28 34 28.5 30 31 26 Z" fill="#2D2D3A" stroke="#0F0F14" strokeWidth="0.9" />
      <Path d="M33 34 C37 39 39.5 46 40 53 M31 40 C33.5 45 35.5 50 36.5 55" stroke="#45455A" strokeWidth="0.8" fill="none" />
      <Path d="M14 30 C15 36 15 42 17 47 M19 34 C20 40 21 45 23 50 M13 46 C15 51 17 54 20 57" stroke="#3A3A4C" strokeWidth="0.8" fill="none" strokeLinecap="round" />
      <Path d="M17 11 C20 7.5 24.5 6.5 28 7.5" stroke="#3A3A4C" strokeWidth="1" fill="none" strokeLinecap="round" />
      <Path d="M30.5 13 C36 10.5 44 11.5 48.5 16.5 C44 18 38 19 32 20.5 C30 18.5 29.5 15 30.5 13 Z" fill="#4A4E58" stroke="#0F0F14" strokeWidth="1.1" strokeLinejoin="round" />
      <Path d="M32.5 17.5 C38 16.5 43 16.3 47 16.6" stroke="#0F0F14" strokeWidth="0.7" fill="none" />
      <Circle cx="25" cy="13" r="2.3" fill="#E8E6E0" />
      <Circle cx="25.5" cy="13.2" r="1.2" fill="#0A0A0E" />
    </G>
  ),
};
