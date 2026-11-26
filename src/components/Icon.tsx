import Svg, { Circle, Path, Rect } from 'react-native-svg';

// Our own icon set: 24 px grid, 1.75 stroke, round caps. Services are drawn with salon tools.
export type IconName =
  | 'kesim'
  | 'renk'
  | 'bakim'
  | 'tirnak'
  | 'kas'
  | 'makyaj'
  | 'etiket'
  | 'kemer'
  | 'menu'
  | 'defter'
  | 'bekleme'
  | 'saat'
  | 'bilgi'
  | 'geri'
  | 'ileri'
  | 'konum'
  | 'kapali'
  | 'kisi'
  | 'tik'
  | 'carpi'
  | 'degistir'
  | 'gunduz'
  | 'gece'
  | 'asagi';

function Shapes({ name }: { name: IconName }) {
  switch (name) {
    case 'kesim':
      return (
        <>
          <Circle cx={6.5} cy={17.5} r={2.8} />
          <Circle cx={6.5} cy={6.5} r={2.8} />
          <Path d="M8.6 8.4 20 17.8M8.6 15.6 20 6.2" />
        </>
      );
    case 'renk':
      return <Path d="M3 12.5h12c0 3.6-2.7 6.5-6 6.5s-6-2.9-6-6.5zM13.2 9.8 20.5 3.5M11 12.5l2.2-2.7" />;
    case 'bakim':
      return <Path d="M12 3.2c3.4 4 5.9 7.4 5.9 10.4a5.9 5.9 0 0 1-11.8 0c0-3 2.5-6.4 5.9-10.4zM9.3 14.2a2.8 2.8 0 0 0 2.4 2.6" />;
    case 'tirnak':
      return <Path d="M10 3.2h4v4.6h-4zM7 10.6a2.6 2.6 0 0 1 2.6-2.6h4.8a2.6 2.6 0 0 1 2.6 2.6V19a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z" />;
    case 'kas':
      return <Path d="M3 11.5c2.6 3 5.6 4.5 9 4.5s6.4-1.5 9-4.5M6 13.8 4.4 16.2M9 15.4l-.8 2.7M12 16v2.8M15 15.4l.8 2.7M18 13.8l1.6 2.4M5 6.5c2.5-1.4 4.8-1.8 7-1.2" />;
    case 'makyaj':
      return <Path d="M9 21h6v-8.2H9zM9.6 12.8V9.2l4.8-3.7v7.3" />;
    case 'etiket':
      return (
        <>
          <Path d="M6 3.5h12a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2zM8 12.5h8M8 16h5" />
          <Circle cx={12} cy={7.5} r={1.6} />
        </>
      );
    case 'kemer':
      return <Path d="M5 20.5V11a7 7 0 0 1 14 0v9.5zM3 20.5h18" />;
    case 'menu':
      return <Path d="M4 7h16M4 12h16M4 17h10" />;
    case 'defter':
      return (
        <>
          <Rect x={3.5} y={4} width={17} height={16.5} rx={2.5} />
          <Path d="M9.5 4v16.5M15 4v16.5M3.5 9.5h17M3.5 15h17" />
        </>
      );
    case 'bekleme':
      // Waitlist: a list with a running clock.
      return (
        <>
          <Path d="M4 6.5h12M4 11.5h7M4 16.5h5M16.8 13.7V16l1.6 1.1" />
          <Circle cx={16.8} cy={16} r={4.6} />
        </>
      );
    case 'saat':
      return (
        <>
          <Circle cx={12} cy={12} r={8.5} />
          <Path d="M12 7.5V12l3 2" />
        </>
      );
    case 'bilgi':
      return (
        <>
          <Circle cx={12} cy={12} r={8.5} />
          <Path d="M12 11v5.5M12 7.6v.2" />
        </>
      );
    case 'geri':
      return <Path d="M14.5 5 7.5 12l7 7" />;
    case 'ileri':
      return <Path d="M9.5 5l7 7-7 7" />;
    case 'konum':
      return (
        <>
          <Path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
          <Circle cx={12} cy={10} r={2.3} />
        </>
      );
    case 'kapali':
      return (
        <>
          <Circle cx={12} cy={12} r={8.5} />
          <Path d="M8.5 12h7" />
        </>
      );
    case 'kisi':
      return (
        <>
          <Circle cx={12} cy={8} r={3.6} />
          <Path d="M5 20c.8-3.6 3.6-5.6 7-5.6s6.2 2 7 5.6" />
        </>
      );
    case 'tik':
      return <Path d="M5 12.5l4.5 4.5L19 7.5" />;
    case 'carpi':
      return <Path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />;
    case 'gunduz':
      return (
        <>
          <Circle cx={12} cy={12} r={4} />
          <Path d="M12 2.8v2.2M12 19v2.2M2.8 12h2.2M19 12h2.2M5.5 5.5l1.6 1.6M16.9 16.9l1.6 1.6M5.5 18.5l1.6-1.6M16.9 7.1l1.6-1.6" />
        </>
      );
    case 'gece':
      return <Path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z" />;
    case 'asagi':
      return <Path d="M6 9.5l6 6 6-6" />;
    case 'degistir':
      return <Path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5" />;
  }
}

export function Icon({ name, size = 24, color }: { name: IconName; size?: number; color: string }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable={false}
    >
      <Shapes name={name} />
    </Svg>
  );
}
