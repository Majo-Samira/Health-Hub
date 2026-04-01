import { useGetPatientDashboard } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatCard } from "@/components/ui/stat-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDate, formatTime, formatCurrency } from "@/lib/utils";
import { Calendar, FileText, CreditCard, Activity, Clock } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function PatientDashboard() {
  const { data, isLoading } = useGetPatientDashboard();

  if (isLoading) return <DashboardLayout><div className="flex h-64 items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div></div></DashboardLayout>;
  if (!data) return <DashboardLayout><div className="text-red-500">Failed to load dashboard data.</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">My Health Portal</h1>
            <p className="text-muted-foreground mt-1">Manage your appointments, records, and billing</p>
          </div>
          <Link href="/patient/appointments/new">
            <Button className="bg-primary shadow-lg shadow-primary/20 rounded-xl px-6 h-11">
              <Calendar className="mr-2 h-4 w-4" /> Book Appointment
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard 
            title="Outstanding Balance" 
            value={formatCurrency(data.outstandingBalance)} 
            icon={<CreditCard size={24} />} 
            iconBgColor={data.outstandingBalance > 0 ? "bg-red-100 text-red-600" : "bg-green-100 text-green-600"}
          />
          <StatCard 
            title="Total Appointments" 
            value={data.appointmentHistory.length + data.upcomingAppointments.length} 
            icon={<Activity size={24} />} 
            iconBgColor="bg-blue-100 text-blue-600"
          />
          <StatCard 
            title="Total Bills" 
            value={data.totalBills} 
            icon={<FileText size={24} />} 
            iconBgColor="bg-indigo-100 text-indigo-600"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upcoming Appointments */}
          <Card className="shadow-sm border-border/50 flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-border/50">
              <CardTitle>Upcoming Appointments</CardTitle>
              <Link href="/patient/appointments"><span className="text-sm text-primary hover:underline cursor-pointer">View all</span></Link>
            </CardHeader>
            <CardContent className="flex-1 p-0">
              {data.upcomingAppointments.length === 0 ? (
                <div className="p-8 text-center flex flex-col items-center">
                  <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4 text-muted-foreground">
                    <Calendar size={32} />
                  </div>
                  <p className="text-muted-foreground">No upcoming appointments.</p>
                </div>
              ) : (
                <div className="divide-y divide-border/50">
                  {data.upcomingAppointments.map(apt => (
                    <div key={apt.id} className="p-6 hover:bg-muted/20 transition-colors flex gap-4">
                      <div className="bg-primary/10 text-primary rounded-xl p-4 flex flex-col items-center justify-center min-w-[80px]">
                        <span className="text-sm font-bold uppercase">{new Date(apt.appointmentDate).toLocaleDateString('en-US', { month: 'short' })}</span>
                        <span className="text-2xl font-display font-bold">{new Date(apt.appointmentDate).getDate()}</span>
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <h4 className="font-semibold text-lg text-foreground">Dr. {apt.doctorName}</h4>
                          <StatusBadge status={apt.status} />
                        </div>
                        <p className="text-muted-foreground text-sm">{apt.specialization}</p>
                        <div className="mt-3 flex items-center gap-4 text-sm text-foreground/80 font-medium">
                          <span className="flex items-center gap-1.5"><Clock size={16} className="text-primary"/> {formatTime(apt.appointmentTime)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Latest Prescription */}
          <div className="flex flex-col gap-6">
            <Card className="shadow-sm border-border/50 bg-gradient-to-br from-white to-muted/30">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="text-primary" size={20} /> Latest Prescription
                </CardTitle>
              </CardHeader>
              <CardContent>
                {data.latestPrescription ? (
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <p className="font-semibold">Dr. {data.latestPrescription.doctorName}</p>
                        <p className="text-sm text-muted-foreground">{formatDate(data.latestPrescription.prescriptionDate)}</p>
                      </div>
                      <div className="bg-primary/10 text-primary px-3 py-1 rounded-md text-sm font-medium">
                        {data.latestPrescription.diagnosis}
                      </div>
                    </div>
                    <div className="space-y-3 mt-4">
                      <p className="text-xs uppercase font-bold text-muted-foreground tracking-wider">Medicines</p>
                      {data.latestPrescription.medicines.slice(0, 3).map((med, i) => (
                        <div key={i} className="flex justify-between items-center text-sm border-b border-border/50 pb-2 last:border-0">
                          <span className="font-medium">{med.name}</span>
                          <span className="text-muted-foreground">{med.dosage} - {med.frequency}</span>
                        </div>
                      ))}
                      {data.latestPrescription.medicines.length > 3 && (
                        <p className="text-sm text-primary font-medium text-center pt-2">+{data.latestPrescription.medicines.length - 3} more</p>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-6">No prescriptions found.</p>
                )}
              </CardContent>
            </Card>

            {/* Recent Bills */}
            <Card className="shadow-sm border-border/50 flex-1">
              <CardHeader className="pb-2">
                <CardTitle>Recent Bills</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-border/50">
                  {data.recentBills.length === 0 ? (
                    <p className="text-muted-foreground text-center py-6">No recent bills.</p>
                  ) : (
                    data.recentBills.slice(0, 3).map(bill => (
                      <div key={bill.id} className="p-4 flex items-center justify-between hover:bg-muted/20">
                        <div>
                          <p className="font-medium text-sm">Consultation - Dr. {bill.doctorName}</p>
                          <p className="text-xs text-muted-foreground">{formatDate(bill.createdAt)}</p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <span className="font-bold">{formatCurrency(bill.totalAmount)}</span>
                          <StatusBadge status={bill.paymentStatus} type="payment" />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
