import * as icons from 'lucide-react';
import type { LucideProps } from 'lucide-react';

interface LucideIconProps extends LucideProps {
  name: string;
}

const iconMap: Record<string, icons.LucideIcon> = {
  'banknote': icons.Banknote,
  'landmark': icons.Landmark,
  'piggy-bank': icons.PiggyBank,
  'credit-card': icons.CreditCard,
  'wallet': icons.Wallet,
  'utensils': icons.Utensils,
  'car': icons.Car,
  'home': icons.Home,
  'gamepad-2': icons.Gamepad2,
  'shopping-bag': icons.ShoppingBag,
  'heart-pulse': icons.HeartPulse,
  'graduation-cap': icons.GraduationCap,
  'zap': icons.Zap,
  'laptop': icons.Laptop,
  'trending-up': icons.TrendingUp,
  'plus-circle': icons.PlusCircle,
  'tag': icons.Tag,
  'gift': icons.Gift,
  'plane': icons.Plane,
  'music': icons.Music,
  'book': icons.Book,
  'coffee': icons.Coffee,
  'scissors': icons.Scissors,
  'briefcase': icons.Briefcase,
  'phone': icons.Phone,
  'shield': icons.Shield,
  'star': icons.Star,
  'building': icons.Building,
  'dollar-sign': icons.DollarSign,
  'percent': icons.Percent,
};

export const AVAILABLE_ICONS = Object.keys(iconMap);

export default function LucideIcon({ name, ...props }: LucideIconProps) {
  const Icon = iconMap[name] || icons.Circle;
  return <Icon {...props} />;
}
