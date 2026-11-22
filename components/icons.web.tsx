import Feather from '@expo/vector-icons/Feather';
import type {ComponentProps} from 'react';

const iconMap = {
  'account-group': 'users',
  'account-group-outline': 'users',
  'account-outline': 'user',
  alert: 'alert-circle',
  'arrow-left': 'arrow-left',
  'arrow-right': 'arrow-right',
  'arrow-right-circle': 'arrow-right-circle',
  calculator: 'grid',
  'calendar-check-outline': 'check-circle',
  'calendar-month-outline': 'calendar',
  cancel: 'x-circle',
  'certificate-outline': 'award',
  'chart-bar': 'bar-chart-2',
  check: 'check',
  'check-circle': 'check-circle',
  'check-circle-outline': 'check-circle',
  'chevron-right': 'chevron-right',
  'clipboard-check-outline': 'check-square',
  'clock-alert-outline': 'alert-circle',
  'clock-fast': 'clock',
  'clock-outline': 'clock',
  close: 'x',
  'close-circle': 'x-circle',
  'close-circle-outline': 'x-circle',
  'cloud-check-outline': 'cloud',
  'code-tags': 'code',
  'coffee-outline': 'coffee',
  'database-outline': 'database',
  'dots-vertical': 'more-vertical',
  'email-outline': 'mail',
  'eye-off-outline': 'eye-off',
  'eye-outline': 'eye',
  'flask-outline': 'activity',
  'gesture-tap': 'mouse-pointer',
  home: 'home',
  'home-outline': 'home',
  'information-outline': 'info',
  laptop: 'monitor',
  'lock-outline': 'lock',
  magnify: 'search',
  memory: 'cpu',
  'playlist-check': 'check-square',
  'receipt-text-outline': 'file-text',
  'record-circle-outline': 'disc',
  'school-outline': 'book-open',
  'shield-outline': 'shield',
} as const satisfies Record<string, keyof typeof Feather.glyphMap>;

type IconName = keyof typeof iconMap;
type IconProps = Omit<ComponentProps<typeof Feather>, 'name'> & {name: IconName};

function WebIcon({name, ...props}: IconProps) {
  return <Feather {...props} name={iconMap[name]} />;
}

export const MaterialCommunityIcons = Object.assign(WebIcon, {glyphMap: iconMap});
