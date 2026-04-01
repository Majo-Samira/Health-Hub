import { useListBills } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatusBadge } from "@/components/ui/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate, formatCurrency } from "@/lib/utils";

export default function PatientBilling() {
  const { user } = useAuth();
  const { data, isLoading } = useListBills({ patientId: user?.patientId || undefined });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-display font-bold">My Bills</h1>
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                <tr><th className="px-6 py-4">Receipt</th><th className="px-6 py-4">Date</th><th className="px-6 py-4">Total</th><th className="px-6 py-4">Paid</th><th className="px-6 py-4">Balance</th><th className="px-6 py-4">Status</th></tr>
              </thead>
              <tbody className="divide-y">
                {isLoading ? <tr><td colSpan={6} className="p-8 text-center">Loading...</td></tr> : 
                 data?.bills.map(b => (
                   <tr key={b.id}>
                     <td className="px-6 py-4 font-mono">{b.receiptNumber}</td>
                     <td className="px-6 py-4">{formatDate(b.createdAt)}</td>
                     <td className="px-6 py-4 font-medium">{formatCurrency(b.totalAmount)}</td>
                     <td className="px-6 py-4 text-green-600">{formatCurrency(b.amountPaid)}</td>
                     <td className="px-6 py-4 text-red-500 font-medium">{formatCurrency(b.balance)}</td>
                     <td className="px-6 py-4"><StatusBadge status={b.paymentStatus} type="payment" /></td>
                   </tr>
                 ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
