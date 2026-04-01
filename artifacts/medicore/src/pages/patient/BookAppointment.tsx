import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useListDoctors, useCreateAppointment } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function PatientBookAppointment() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { data: doctorsData } = useListDoctors({ limit: 100 });
  
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [reason, setReason] = useState("");

  const createMutation = useCreateAppointment({
    mutation: {
      onSuccess: () => {
        toast({ title: "Success", description: "Appointment booked successfully!" });
        setLocation("/patient/appointments");
      }
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.patientId) {
      toast({ title: "Error", description: "Not a valid patient account", variant: "destructive" });
      return;
    }
    createMutation.mutate({ data: {
      patientId: user.patientId,
      doctorId: Number(doctorId),
      appointmentDate: date,
      appointmentTime: time,
      reason
    }});
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-3xl font-display font-bold">Book Appointment</h1>
        <Card>
          <CardHeader><CardTitle>Select Details</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Select Doctor</Label>
                <select required className="w-full h-10 px-3 py-2 rounded-md border border-input bg-background" value={doctorId} onChange={e => setDoctorId(e.target.value)}>
                  <option value="">-- Choose a Doctor --</option>
                  {doctorsData?.doctors.map(d => (
                    <option key={d.id} value={d.id}>Dr. {d.firstName} {d.lastName} ({d.specialization})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Date</Label>
                  <Input type="date" required value={date} onChange={e => setDate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Time</Label>
                  <Input type="time" required value={time} onChange={e => setTime(e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Reason for Visit</Label>
                <Input value={reason} onChange={e => setReason(e.target.value)} placeholder="E.g., Checkup, fever, etc." />
              </div>
              <Button type="submit" className="w-full" disabled={createMutation.isPending}>Book Appointment</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
