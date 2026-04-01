import { useGetReceptionistDashboard } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, formatCurrency } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/status-badge";
import { Users, Calendar, CreditCard, Banknote } from "lucide-react";

export default function ReceptionistDashboard() {
  const { data, isLoading } = useGetReceptionistDashboard();

  if (isLoading) return <DashboardLayout><div className="p-8 text-center">Loading...</div></DashboardLayout>;
  if (!data) return <DashboardLayout><div className="p-8 text-center text-red-500">Error</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-display font-bold">Receptionist Dashboard</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatCard title="Patients Registered Today" value={data.patientsRegisteredToday} icon={<Users size={24}/>} iconBgColor="bg-blue-100 text-blue-600" />
          <StatCard title="Appointments Today" value={data.appointmentsBookedToday} icon={<Calendar size={24}/>} iconBgColor="bg-green-100 text-green-600" />
          <StatCard title="Pending Bills" value={data.pendingBills} icon={<CreditCard size={24}/>} iconBgColor="bg-orange-100 text-orange-600" />
          <StatCard title="Payments Today" value={formatCurrency(data.paymentsReceivedToday)} icon={<Banknote size={24}/>} iconBgColor="bg-purple-100 text-purple-600" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle>Recent Appointments</CardTitle></CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-muted-foreground text-xs uppercase">
                  <tr><th className="p-4 text-left">Patient</th><th className="p-4 text-left">Doctor</th><th className="p-4 text-right">Status</th></tr>
                </thead>
                <tbody className="divide-y">
                  {data.recentAppointments.slice(0, 5).map(apt => (
                    <tr key={apt.id}>
                      <td className="p-4">{apt.patientName}</td>
                      <td className="p-4">{apt.doctorName}</td>
                      <td className="p-4 text-right"><StatusBadge status={apt.status} /></td>
                    </tr>
                  ))}
                  {data.recentAppointments.length === 0 && <tr><td colSpan={3} className="p-4 text-center">No recent appointments</td></tr>}
                </tbody>
              </table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Recent Bills</CardTitle></CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-muted-foreground text-xs uppercase">
                  <tr><th className="p-4 text-left">Patient</th><th className="p-4 text-left">Amount</th><th className="p-4 text-right">Status</th></tr>
                </thead>
                <tbody className="divide-y">
                  {data.recentBills.slice(0, 5).map(b => (
                    <tr key={b.id}>
                      <td className="p-4">{b.patientName}</td>
                      <td className="p-4 font-medium">{formatCurrency(b.totalAmount)}</td>
                      <td className="p-4 text-right"><StatusBadge status={b.paymentStatus} type="payment" /></td>
                    </tr>
                  ))}
                  {data.recentBills.length === 0 && <tr><td colSpan={3} className="p-4 text-center">No recent bills</td></tr>}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
