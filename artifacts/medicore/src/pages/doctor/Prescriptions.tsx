import { useListPrescriptions, useCreatePrescription } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { useQueryClient } from "@tanstack/react-query";
import { getListPrescriptionsQueryKey } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function DoctorPrescriptions() {
  const { user } = useAuth();
  const { data, isLoading } = useListPrescriptions({ doctorId: user?.doctorId || undefined });
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);

  const [formData, setFormData] = useState({
    appointmentId: "", diagnosis: "", symptoms: "", additionalNotes: "",
    medicines: [{ name: "", dosage: "", frequency: "", duration: "" }]
  });

  const createMutation = useCreatePrescription({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListPrescriptionsQueryKey() });
        toast({ title: "Success", description: "Prescription created." });
        setIsOpen(false);
      }
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ data: {
      appointmentId: Number(formData.appointmentId),
      diagnosis: formData.diagnosis,
      symptoms: formData.symptoms,
      additionalNotes: formData.additionalNotes,
      medicines: formData.medicines
    }});
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-display font-bold">My Prescriptions</h1>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild><Button>Write Prescription</Button></DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>New Prescription</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2"><Label>Appointment ID</Label><Input type="number" required value={formData.appointmentId} onChange={e => setFormData({...formData, appointmentId: e.target.value})} /></div>
                <div className="space-y-2"><Label>Diagnosis</Label><Input required value={formData.diagnosis} onChange={e => setFormData({...formData, diagnosis: e.target.value})} /></div>
                <div className="space-y-2"><Label>Symptoms</Label><Textarea value={formData.symptoms} onChange={e => setFormData({...formData, symptoms: e.target.value})} /></div>
                
                <div>
                  <Label className="mb-2 block">Medicines</Label>
                  {formData.medicines.map((m, i) => (
                    <div key={i} className="flex gap-2 mb-2">
                      <Input placeholder="Name" required value={m.name} onChange={e => { const nm = [...formData.medicines]; nm[i].name = e.target.value; setFormData({...formData, medicines: nm}) }} />
                      <Input placeholder="Dosage" required value={m.dosage} onChange={e => { const nm = [...formData.medicines]; nm[i].dosage = e.target.value; setFormData({...formData, medicines: nm}) }} />
                      <Input placeholder="Freq" required value={m.frequency} onChange={e => { const nm = [...formData.medicines]; nm[i].frequency = e.target.value; setFormData({...formData, medicines: nm}) }} />
                      <Input placeholder="Duration" required value={m.duration} onChange={e => { const nm = [...formData.medicines]; nm[i].duration = e.target.value; setFormData({...formData, medicines: nm}) }} />
                    </div>
                  ))}
                  <Button type="button" variant="outline" size="sm" onClick={() => setFormData({...formData, medicines: [...formData.medicines, {name:"", dosage:"", frequency:"", duration:""}]})}>Add Medicine</Button>
                </div>

                <div className="space-y-2"><Label>Additional Notes</Label><Textarea value={formData.additionalNotes} onChange={e => setFormData({...formData, additionalNotes: e.target.value})} /></div>
                <Button type="submit" className="w-full" disabled={createMutation.isPending}>Save</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                <tr><th className="px-6 py-4">Date</th><th className="px-6 py-4">Patient</th><th className="px-6 py-4">Diagnosis</th><th className="px-6 py-4">Medicines</th></tr>
              </thead>
              <tbody className="divide-y">
                {isLoading ? <tr><td colSpan={4} className="p-8 text-center">Loading...</td></tr> : 
                  data?.prescriptions.map(p => (
                    <tr key={p.id}>
                      <td className="px-6 py-4">{formatDate(p.prescriptionDate)}</td>
                      <td className="px-6 py-4">{p.patientName}</td>
                      <td className="px-6 py-4">{p.diagnosis}</td>
                      <td className="px-6 py-4 text-xs">
                        {p.medicines.map((m, i) => <div key={i}>{m.name} - {m.dosage}</div>)}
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
