import { IngredientId } from '../types/game';

interface IngredientIconProps {
  id: IngredientId;
  className?: string;
}

export function IngredientIcon({ id, className = 'w-11 h-11' }: IngredientIconProps) {
  switch (id) {
    case 'cili_padi':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M32 10C34 7 37 7 39 9"
            stroke="#15803D"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M31 11C24 14 14 23 11 35C10.5 37 12.5 38.5 14.5 37.5C23 33 31 23 34 14C34.6 12.2 33 10.2 31 11Z"
            fill="#DC2626"
            stroke="#7F1D1D"
            strokeWidth="2"
          />
          <path
            d="M27 16C22 20 18 25 16 31"
            stroke="#FCA5A5"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'gula_melaka':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect
            x="10"
            y="14"
            width="28"
            height="22"
            rx="4"
            fill="#92400E"
            stroke="#451A03"
            strokeWidth="2"
          />
          <ellipse cx="24" cy="14" rx="14" ry="4.5" fill="#B45309" stroke="#451A03" strokeWidth="2" />
          <path d="M16 24H32" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'limau_nipis':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="25" r="14" fill="#16A34A" stroke="#14532D" strokeWidth="2" />
          <circle cx="24" cy="25" r="10.5" fill="#BEF264" stroke="#15803D" strokeWidth="1.5" />
          <path d="M24 15V35M14 25H34M17 18L31 32M31 18L17 32" stroke="#16A34A" strokeWidth="1.5" />
          <circle cx="24" cy="25" r="2.2" fill="#ECFCCB" />
        </svg>
      );
    case 'peria_katak':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M15 35C11 31 12 23 19 16C26 9 33 9 36 12C39 15 38 22 31 29C24 36 18 38 15 35Z"
            fill="#15803D"
            stroke="#052E16"
            strokeWidth="2"
          />
          <circle cx="21" cy="21" r="2" fill="#86EFAC" />
          <circle cx="27" cy="24" r="2" fill="#86EFAC" />
          <circle cx="22" cy="29" r="1.8" fill="#86EFAC" />
          <circle cx="29" cy="17" r="1.8" fill="#86EFAC" />
        </svg>
      );
    case 'garam_bukit':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M10 28C10 34.6 16.3 39 24 39C31.7 39 38 34.6 38 28H10Z"
            fill="#CBD5E1"
            stroke="#334155"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M13 28C15 21 19.5 16 24 16C28.5 16 33 21 35 28H13Z"
            fill="#FFFFFF"
            stroke="#475569"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="21" cy="23" r="1.2" fill="#94A3B8" />
          <circle cx="27" cy="24" r="1.2" fill="#94A3B8" />
        </svg>
      );
    case 'daun_pandan':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 37C12 24 18 14 27 9C27 21 23 31 12 37Z"
            fill="#10B981"
            stroke="#064E3B"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M18 38C22 28 29 20 37 16C34 27 27 35 18 38Z"
            fill="#059669"
            stroke="#064E3B"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'keropok_lekor':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect
            x="9"
            y="24"
            width="24"
            height="9"
            rx="4.5"
            transform="rotate(-24 9 24)"
            fill="#D97706"
            stroke="#78350F"
            strokeWidth="2"
          />
          <rect
            x="16"
            y="30"
            width="24"
            height="9"
            rx="4.5"
            transform="rotate(-24 16 30)"
            fill="#F59E0B"
            stroke="#78350F"
            strokeWidth="2"
          />
        </svg>
      );
    case 'sup_ayam':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M18 11C18 13 20 14 20 16" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
          <path d="M24 9C24 11 26 12 26 14" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
          <path d="M30 11C30 13 32 14 32 16" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
          <path
            d="M9 24C9 32.5 15.7 38 24 38C32.3 38 39 32.5 39 24H9Z"
            fill="#F8FAFC"
            stroke="#334155"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <ellipse cx="24" cy="24" rx="15" ry="3.5" fill="#FBBF24" stroke="#334155" strokeWidth="2" />
          <circle cx="20" cy="24" r="1.8" fill="#16A34A" />
          <circle cx="28" cy="24.2" r="2" fill="#EA580C" />
        </svg>
      );
  }
}
