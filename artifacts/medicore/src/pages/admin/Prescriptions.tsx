import { useListPrescriptions } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

export default function AdminPrescriptions() {
  const { data, isLoading } = useListPrescriptions();

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold">Prescriptions</h1>
        </div>
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                <tr>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Patient</th>
                  <th className="px-6 py-4">Doctor</th>
                  <th className="px-6 py-4">Diagnosis</th>
                  <th className="px-6 py-4">Medicines</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {isLoading ? <tr><td colSpan={5} className="p-8 text-center">Loading...</td></tr> : 
                  data?.prescriptions.map(p => (
                    <tr key={p.id}>
                      <td className="px-6 py-4">{formatDate(p.prescriptionDate)}</td>
                      <td className="px-6 py-4">{p.patientName}</td>
                      <td className="px-6 py-4">{p.doctorName}</td>
                      <td className="px-6 py-4">{p.diagnosis}</td>
                      <td className="px-6 py-4 text-xs text-muted-foreground">
                        {p.medicines.map((m, i) => <div key={i}>{m.name} ({m.dosage})</div>)}
                      </td>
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
