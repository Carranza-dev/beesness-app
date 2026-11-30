// Iconos de Phosphor Icons (MIT), una librería web de iconos
import {
  Car, Bicycle, Package, GasPump, Wrench, QrCode, CaretLeft, MapPin, Clock, Bell, User, SquaresFour,
  Hexagon, ShieldCheck, ChartBar, Users, Storefront, Trophy, Gift, CheckCircle, XCircle, NavigationArrow,
  Sparkle, ArrowRight, Gear, SignOut, Lock, LockOpen, Warning, Coins, Gauge, Receipt, Lightning, House, Presentation, Check, Fire, Target, Star, Camera, CalendarCheck, Path, Phone, ChatCircle, MagnifyingGlass, GraduationCap, Briefcase, FirstAidKit, Ticket, DownloadSimple, ChatCircleDots, GearSix, MusicNotes, Coffee, WifiHigh, Hamburger, CreditCard, Drop, Tire, Engine, Toolbox, CarProfile, Key, CaretDown } from '@phosphor-icons/react';

const MAPA = {
  car: Car, bike: Bicycle, package: Package, gas: GasPump, wrench: Wrench, qr: QrCode, back: CaretLeft,
  pin: MapPin, clock: Clock, bell: Bell, user: User, grid: SquaresFour, hex: Hexagon, shield: ShieldCheck,
  chart: ChartBar, users: Users, store: Storefront, trophy: Trophy, gift: Gift, check: CheckCircle, x: XCircle,
  nav: NavigationArrow, sparkle: Sparkle, arrow: ArrowRight, gear: Gear, out: SignOut, lock: Lock, unlock: LockOpen,
  warn: Warning, coins: Coins, gauge: Gauge, receipt: Receipt, bolt: Lightning, home: House, present: Presentation, checkSolo: Check, star: Star, camera: Camera, calendar: CalendarCheck, route: Path, phone: Phone, chat: ChatCircle, search: MagnifyingGlass, student: GraduationCap, briefcase: Briefcase, plus: FirstAidKit, ticket: Ticket, download: DownloadSimple, camara: Camera, mensajes: ChatCircleDots, ajustes: GearSix, telefono: Phone, music: MusicNotes, coffee: Coffee, wifi: WifiHigh, food: Hamburger, card: CreditCard, drop: Drop, llanta: Tire, motor: Engine, caja: Toolbox, key: Key, caret: CaretDown, carro2: CarProfile, fire: Fire, target: Target,
};

export default function Icon({ name, size = 22, color = 'currentColor', weight = 'regular', ...rest }) {
  const C = MAPA[name] || Hexagon;
  return <C size={size} color={color} weight={weight} aria-hidden="true" {...rest} />;
}
