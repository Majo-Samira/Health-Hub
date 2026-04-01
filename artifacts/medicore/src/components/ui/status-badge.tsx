import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  type?: 'appointment' | 'payment' | 'user';
}

export function StatusBadge({ status, type = 'appointment' }: StatusBadgeProps) {
  const normalized = status.toLowerCase();
  
  let colorClass = "bg-gray-100 text-gray-800 border-gray-200";

  if (type === 'appointment') {
    switch (normalized) {
      case 'pending': colorClass = "bg-yellow-100 text-yellow-800 border-yellow-200"; break;
      case 'approved': colorClass = "bg-blue-100 text-blue-800 border-blue-200"; break;
      case 'completed': colorClass = "bg-green-100 text-green-800 border-green-200"; break;
      case 'cancelled': case 'rejected': colorClass = "bg-red-100 text-red-800 border-red-200"; break;
    }
  } else if (type === 'payment') {
    switch (normalized) {
      case 'paid': colorClass = "bg-green-100 text-green-800 border-green-200"; break;
      case 'partially_paid': colorClass = "bg-yellow-100 text-yellow-800 border-yellow-200"; break;
      case 'unpaid': colorClass = "bg-red-100 text-red-800 border-red-200"; break;
    }
  } else if (type === 'user') {
    switch (normalized) {
      case 'active': colorClass = "bg-green-100 text-green-800 border-green-200"; break;
      case 'inactive': colorClass = "bg-gray-100 text-gray-800 border-gray-200"; break;
    }
  }

  return (
    <span className={cn(
      "px-2.5 py-1 text-xs font-semibold rounded-full border capitalize whitespace-nowrap",
      colorClass
    )}>
      {status.replace('_', ' ')}
    </span>
  );
}
