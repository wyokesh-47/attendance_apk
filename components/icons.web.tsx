import {Text, type TextProps} from 'react-native';

const iconMap = {
  'account-group': '♟',
  'account-group-outline': '♟',
  'account-outline': '♙',
  alert: '!',
  'arrow-left': '←',
  'arrow-right': '→',
  'arrow-right-circle': '→',
  calculator: '▦',
  'calendar-check-outline': '▣',
  'calendar-month-outline': '▦',
  cancel: '×',
  'certificate-outline': '★',
  'chart-bar': '▥',
  check: '✓',
  'check-circle': '✓',
  'check-circle-outline': '✓',
  'chevron-right': '›',
  'clipboard-check-outline': '✓',
  'clock-alert-outline': '◷',
  'clock-fast': '◷',
  'clock-outline': '◷',
  close: '×',
  'close-circle': '×',
  'close-circle-outline': '×',
  'cloud-check-outline': '☁',
  'code-tags': '‹›',
  'coffee-outline': '♨',
  'database-outline': '▤',
  'dots-vertical': '⋮',
  'email-outline': '✉',
  'eye-off-outline': '⊘',
  'eye-outline': '◉',
  'flask-outline': '⚗',
  'gesture-tap': '☝',
  home: '⌂',
  'home-outline': '⌂',
  'information-outline': 'i',
  laptop: '▣',
  'lock-outline': '▣',
  magnify: '⌕',
  memory: '▦',
  'playlist-check': '☷',
  'receipt-text-outline': '▤',
  'record-circle-outline': '⦿',
  'school-outline': '⌂',
  'shield-outline': '⬡',
} as const;

type IconName = keyof typeof iconMap;
type IconProps = Omit<TextProps, 'children'> & {
  name: IconName;
  size?: number;
  color?: string;
};

function WebIcon({name, size = 20, color, style, ...props}: IconProps) {
  return (
    <Text
      {...props}
      style={[
        {fontSize: size, lineHeight: size + 4, color, textAlign: 'center', includeFontPadding: false},
        style,
      ]}
    >
      {iconMap[name]}
    </Text>
  );
}

export const MaterialCommunityIcons = Object.assign(WebIcon, {glyphMap: iconMap});
