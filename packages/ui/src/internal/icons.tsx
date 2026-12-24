import {
  ArrowDown,
  ArrowUp,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  ChevronUp,
  Clock,
  ListFilter,
  Ellipsis,
  Minus,
  Plus,
  Search,
  X,
  type LucideProps,
} from 'lucide-react';

/**
 * Internal icon set. Icons come from `lucide-react`, which ships as a regular
 * dependency of `@digvation/ui`, so consumers never install an icon pack.
 * Components must import icons from here instead of defining inline SVGs.
 */
export type IconProps = LucideProps;

export function FilterIcon({ size = 16, ...props }: IconProps) {
  return <ListFilter size={size} aria-hidden {...props} />;
}
export function ChevronDownIcon({ size = 16, ...props }: IconProps) {
  return <ChevronDown size={size} aria-hidden {...props} />;
}
export function ChevronUpIcon({ size = 16, ...props }: IconProps) {
  return <ChevronUp size={size} aria-hidden {...props} />;
}
export function ChevronLeftIcon({ size = 16, ...props }: IconProps) {
  return <ChevronLeft size={size} aria-hidden {...props} />;
}
export function ChevronRightIcon({ size = 16, ...props }: IconProps) {
  return <ChevronRight size={size} aria-hidden {...props} />;
}
export function ChevronsUpDownIcon({ size = 16, ...props }: IconProps) {
  return <ChevronsUpDown size={size} aria-hidden {...props} />;
}
export function ArrowUpIcon({ size = 14, ...props }: IconProps) {
  return <ArrowUp size={size} aria-hidden {...props} />;
}
export function ArrowDownIcon({ size = 14, ...props }: IconProps) {
  return <ArrowDown size={size} aria-hidden {...props} />;
}
export function MoreHorizontalIcon({ size = 18, ...props }: IconProps) {
  return <Ellipsis size={size} aria-hidden {...props} />;
}
export function XIcon({ size = 18, ...props }: IconProps) {
  return <X size={size} aria-hidden {...props} />;
}
export function PlusIcon({ size = 16, ...props }: IconProps) {
  return <Plus size={size} aria-hidden {...props} />;
}
export function MinusIcon({ size = 16, ...props }: IconProps) {
  return <Minus size={size} aria-hidden {...props} />;
}
export function CheckIcon({ size = 16, ...props }: IconProps) {
  return <Check size={size} aria-hidden {...props} />;
}
export function SearchIcon({ size = 16, ...props }: IconProps) {
  return <Search size={size} aria-hidden {...props} />;
}
export function CalendarIcon({ size = 16, ...props }: IconProps) {
  return <Calendar size={size} aria-hidden {...props} />;
}
export function ClockIcon({ size = 16, ...props }: IconProps) {
  return <Clock size={size} aria-hidden {...props} />;
}
