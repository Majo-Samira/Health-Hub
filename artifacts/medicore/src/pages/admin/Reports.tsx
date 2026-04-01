import { useGetAppointmentsReport, useGetRevenueReport } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatCard } from "@/components/ui/stat-card";
import { formatCurrency } from "@/lib/utils";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function AdminReports() {
  const aptReport = useGetAppointmentsReport({});
  const revReport = useGetRevenueReport({});

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-display font-bold">Reports</h1>
        
        <Tabs defaultValue="revenue" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="revenue">Revenue Report</TabsTrigger>
            <TabsTrigger value="appointments">Appointments Report</TabsTrigger>
          </TabsList>
          
          <TabsContent value="revenue" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <StatCard title="Total Revenue" value={formatCurrency(revReport.data?.totalRevenue || 0)} icon={<div/>} />
              <StatCard title="Fully Paid Bills" value={revReport.data?.paidCount || 0} icon={<div/>} />
              <StatCard title="Unpaid Bills" value={revReport.data?.unpaidCount || 0} icon={<div/>} />
              <StatCard title="Partial Bills" value={revReport.data?.partialCount || 0} icon={<div/>} />
            </div>
            <Card>
              <CardHeader><CardTitle>Monthly Revenue</CardTitle></CardHeader>
              <CardContent className="h-[400px]">
                {revReport.data && (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={revReport.data.byMonth}>
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip formatter={(v: number) => formatCurrency(v)} />
                      <Bar dataKey="revenue" fill="#3b82f6" />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="appointments">
            <Card>
              <CardHeader><CardTitle>Appointments Data</CardTitle></CardHeader>
              <CardContent>
                <div className="p-4 bg-muted rounded-md mb-4 flex gap-4">
                  {Object.entries(aptReport.data?.summary || {}).map(([k, v]) => (
                    <div key={k} className="text-sm">
                      <span className="font-semibold capitalize">{k}:</span> {String(v)}
                    </div>
                  ))}
                </div>
                <div className="text-sm text-muted-foreground">Showing {aptReport.data?.total || 0} appointments in period.</div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
