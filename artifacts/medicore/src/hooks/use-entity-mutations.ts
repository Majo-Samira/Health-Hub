import { useQueryClient } from "@tanstack/react-query";
import { 
  useCreateDoctor, useUpdateDoctor, useDeleteDoctor, getListDoctorsQueryKey,
  useCreatePatient, useUpdatePatient, useDeletePatient, getListPatientsQueryKey,
  useCreateAppointment, useUpdateAppointment, useDeleteAppointment, getListAppointmentsQueryKey,
  useUpdateBill, useCreateBill, getListBillsQueryKey,
  useUpdateUser, getListUsersQueryKey
} from "@workspace/api-client-react";
import { useToast } from "./use-toast";

// Wrapper hooks to handle standard cache invalidation and toast notifications
export function useDoctorMutations() {
  const qc = useQueryClient();
  const { toast } = useToast();

  const create = useCreateDoctor({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListDoctorsQueryKey() });
        toast({ title: "Success", description: "Doctor created successfully." });
      },
      onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" })
    }
  });

  const update = useUpdateDoctor({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListDoctorsQueryKey() });
        toast({ title: "Success", description: "Doctor updated successfully." });
      },
      onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" })
    }
  });

  const remove = useDeleteDoctor({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListDoctorsQueryKey() });
        toast({ title: "Success", description: "Doctor removed." });
      },
      onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" })
    }
  });

  return { create, update, remove };
}

export function usePatientMutations() {
  const qc = useQueryClient();
  const { toast } = useToast();

  const create = useCreatePatient({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListPatientsQueryKey() });
        toast({ title: "Success", description: "Patient registered successfully." });
      },
      onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" })
    }
  });

  const update = useUpdatePatient({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListPatientsQueryKey() });
        toast({ title: "Success", description: "Patient updated successfully." });
      },
      onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" })
    }
  });

  return { create, update };
}

export function useAppointmentMutations() {
  const qc = useQueryClient();
  const { toast } = useToast();

  const create = useCreateAppointment({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListAppointmentsQueryKey() });
        toast({ title: "Success", description: "Appointment booked successfully." });
      },
      onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" })
    }
  });

  const update = useUpdateAppointment({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListAppointmentsQueryKey() });
        toast({ title: "Success", description: "Appointment updated successfully." });
      },
      onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" })
    }
  });

  return { create, update };
}

export function useBillMutations() {
  const qc = useQueryClient();
  const { toast } = useToast();

  const create = useCreateBill({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListBillsQueryKey() });
        toast({ title: "Success", description: "Bill created successfully." });
      },
      onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" })
    }
  });

  const update = useUpdateBill({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListBillsQueryKey() });
        toast({ title: "Success", description: "Payment recorded successfully." });
      },
      onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" })
    }
  });

  return { create, update };
}
