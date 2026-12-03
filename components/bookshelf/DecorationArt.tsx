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
  cactus: (
    <G>
      <Rect x="16" y="14" width="13" height="50" rx="6.5" fill="#5F8F58" />
      <Path d="M16 40 H9 a4 4 0 0 1 -4 -4 V26 a3.5 3.5 0 0 1 7 0 V33 H16" fill="#5F8F58" />
      <Path d="M29 34 H35 V22 a3.5 3.5 0 0 1 7 0 V31 a4 4 0 0 1 -4 4 Z" fill="#5F8F58" transform="translate(-2 0)" />
      <Line x1="22.5" y1="18" x2="22.5" y2="60" stroke="#4B7746" strokeWidth="1.2" />
      <Circle cx="22.5" cy="13" r="3" fill="#E68FA0" />
      <Path d="M8 62 H37 L33 86 H12 Z" fill="#D9C2A0" />
      <Rect x="6" y="59" width="33" height="6" rx="2" fill="#E8D6B8" />
    </G>
  ),
  vase: (
    <G>
      <Line x1="25" y1="52" x2="16" y2="14" stroke="#5C7A4C" strokeWidth="2" />
      <Line x1="25" y1="52" x2="27" y2="8" stroke="#5C7A4C" strokeWidth="2" />
      <Line x1="25" y1="52" x2="36" y2="18" stroke="#5C7A4C" strokeWidth="2" />
      <Circle cx="16" cy="14" r="6" fill="#E9B44C" />
      <Circle cx="27" cy="8" r="6" fill="#D96C5F" />
      <Circle cx="36" cy="18" r="6" fill="#F1E7D6" />
      <Circle cx="16" cy="14" r="2" fill="#8A5A2B" />
      <Circle cx="27" cy="8" r="2" fill="#8A4A3B" />
      <Circle cx="36" cy="18" r="2" fill="#B8823F" />
      <Path d="M19 48 H31 V56 C42 62 44 80 40 96 C38 108 33 118 25 118 C17 118 12 108 10 96 C6 80 8 62 19 56 Z" fill="#7E9FB5" />
      <Path d="M14 84 C20 88 30 88 36 84" stroke="#F1E7D6" strokeWidth="2" fill="none" />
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
  frame: (
    // a little cartoon Mona Lisa in a gilded frame
    <G>
      <Rect x="4" y="6" width="58" height="74" rx="3" fill="#B8863B" />
      <Rect x="7" y="9" width="52" height="68" rx="2" fill="#8A6128" />
      <Rect x="11" y="13" width="44" height="60" fill="#6F7A4E" />
      {/* hazy landscape */}
      <Rect x="11" y="13" width="44" height="20" fill="#A9B07A" />
      <Path d="M11 36 C17 30 21 34 26 30 L40 30 C44 33 49 29 55 34 V44 H11 Z" fill="#7E8A57" />
      <Path d="M44 40 C47 38 50 41 55 39 V46 H44 Z" fill="#9A8B5A" />
      {/* hair and veil */}
      <Path d="M22 35 C20 22 25 15 33 15 C41 15 46 22 44 35 C45 44 44 52 45 58 H21 C22 52 21 44 22 35 Z" fill="#3B2A1A" />
      {/* face */}
      <Ellipse cx="33" cy="29" rx="7.5" ry="9.5" fill="#E2B47A" />
      <Path d="M27 25.5 Q29 24.6 31 25.5" stroke="#5A3D22" strokeWidth="0.9" fill="none" />
      <Path d="M35 25.5 Q37 24.6 39 25.5" stroke="#5A3D22" strokeWidth="0.9" fill="none" />
      <Ellipse cx="29.2" cy="27.4" rx="1.1" ry="0.8" fill="#3B2A1A" />
      <Ellipse cx="37.2" cy="27.4" rx="1.1" ry="0.8" fill="#3B2A1A" />
      <Path d="M33 27 Q32.6 30.5 33.6 31" stroke="#B98A55" strokeWidth="0.8" fill="none" />
      {/* the famous smile */}
      <Path d="M30.6 34 Q33.2 35.4 35.6 33.8" stroke="#8A4E34" strokeWidth="1" fill="none" strokeLinecap="round" />
      {/* neck and neckline */}
      <Rect x="30.5" y="37" width="5" height="4" fill="#DDAA6E" />
      <Path d="M26 41 Q33 46 40 41 L42 44 Q33 50 24 44 Z" fill="#E2B47A" />
      {/* dark dress */}
      <Path d="M17 73 C17 58 21 45 26 43 Q33 49 40 43 C45 45 49 58 49 73 Z" fill="#2F2A1E" />
      <Path d="M24 44 Q33 50.5 42 44" stroke="#C49A4A" strokeWidth="0.8" fill="none" />
      {/* folded hands */}
      <Ellipse cx="30" cy="64" rx="7" ry="3.6" fill="#E2B47A" />
      <Ellipse cx="36" cy="62.5" rx="7" ry="3.4" fill="#D9A86C" />
    </G>
  ),
  globe: (
    <G>
      <Path d="M8 54 A26 26 0 0 0 56 54" stroke="#B08D57" strokeWidth="3" fill="none" />
      <Circle cx="32" cy="42" r="24" fill="#6FA3C0" />
      <Path d="M18 30 C24 26 30 32 28 38 C26 44 20 42 18 48 C14 44 12 34 18 30 Z" fill="#8DB27A" />
      <Path d="M36 22 C44 22 50 30 48 36 C44 34 40 40 36 36 C34 32 32 26 36 22 Z" fill="#8DB27A" />
      <Path d="M38 50 C44 48 50 52 46 58 C42 62 36 58 38 50 Z" fill="#8DB27A" />
      <Line x1="32" y1="68" x2="32" y2="90" stroke="#8A6643" strokeWidth="4" />
      <Rect x="14" y="90" width="36" height="10" rx="3" fill="#6B4A2F" />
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
  mug: (
    <G>
      <Path d="M16 4 C12 10 20 12 16 18" stroke="#CFC4B5" strokeWidth="2" fill="none" />
      <Path d="M26 2 C22 8 30 10 26 16" stroke="#CFC4B5" strokeWidth="2" fill="none" />
      <Path d="M36 30 C48 28 48 44 36 42" stroke="#C25B4A" strokeWidth="5" fill="none" />
      <Path d="M4 20 H40 V42 C40 47 36 50 31 50 H13 C8 50 4 47 4 42 Z" fill="#D8695A" />
      <Rect x="4" y="20" width="36" height="5" fill="#E9877A" />
    </G>
  ),
  cat: (
    <G>
      <Path d="M44 76 C56 74 56 56 46 58" stroke="#3A3330" strokeWidth="5" fill="none" strokeLinecap="round" />
      <Path d="M10 78 C6 56 12 38 28 36 C44 38 50 56 46 78 Z" fill="#3A3330" />
      <Circle cx="28" cy="26" r="15" fill="#3A3330" />
      <Path d="M15 18 L14 2 L25 13 Z" fill="#3A3330" />
      <Path d="M41 18 L42 2 L31 13 Z" fill="#3A3330" />
      <Ellipse cx="22" cy="25" rx="2.5" ry="3.5" fill="#E9C46A" />
      <Ellipse cx="34" cy="25" rx="2.5" ry="3.5" fill="#E9C46A" />
      <Path d="M26 32 L28 34 L30 32" stroke="#E8A0A0" strokeWidth="1.5" fill="none" />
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
};
