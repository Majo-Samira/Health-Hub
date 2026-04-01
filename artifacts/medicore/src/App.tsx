import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import NotFound from "@/pages/not-found";

// Pages
import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import Register from "@/pages/Register";

// Admin
import AdminDashboard from "@/pages/admin/Dashboard";
import AdminDoctors from "@/pages/admin/Doctors";
import AdminPatients from "@/pages/admin/Patients";
import AdminAppointments from "@/pages/admin/Appointments";
import AdminPrescriptions from "@/pages/admin/Prescriptions";
import AdminBilling from "@/pages/admin/Billing";
import AdminReports from "@/pages/admin/Reports";
import AdminContactMessages from "@/pages/admin/ContactMessages";
import AdminReceptionists from "@/pages/admin/Receptionists";

// Doctor
import DoctorDashboard from "@/pages/doctor/Dashboard";
import DoctorAppointments from "@/pages/doctor/Appointments";
import DoctorPrescriptions from "@/pages/doctor/Prescriptions";
import DoctorBilling from "@/pages/doctor/Billing";
import DoctorProfile from "@/pages/doctor/Profile";

// Receptionist
import ReceptionistDashboard from "@/pages/receptionist/Dashboard";
import ReceptionistPatients from "@/pages/receptionist/Patients";
import ReceptionistAppointments from "@/pages/receptionist/Appointments";
import ReceptionistBilling from "@/pages/receptionist/Billing";

// Patient
import PatientDashboard from "@/pages/patient/Dashboard";
import PatientAppointments from "@/pages/patient/Appointments";
import PatientBookAppointment from "@/pages/patient/BookAppointment";
import PatientPrescriptions from "@/pages/patient/Prescriptions";
import PatientBilling from "@/pages/patient/Billing";
import PatientProfile from "@/pages/patient/Profile";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      
      {/* Admin Routes */}
      <Route path="/admin/dashboard" component={AdminDashboard} />
      <Route path="/admin/receptionists" component={AdminReceptionists} />
      <Route path="/admin/doctors" component={AdminDoctors} />
      <Route path="/admin/patients" component={AdminPatients} />
      <Route path="/admin/appointments" component={AdminAppointments} />
      <Route path="/admin/prescriptions" component={AdminPrescriptions} />
      <Route path="/admin/billing" component={AdminBilling} />
      <Route path="/admin/reports" component={AdminReports} />
      <Route path="/admin/contact" component={AdminContactMessages} />

      {/* Doctor Routes */}
      <Route path="/doctor/dashboard" component={DoctorDashboard} />
      <Route path="/doctor/appointments" component={DoctorAppointments} />
      <Route path="/doctor/prescriptions" component={DoctorPrescriptions} />
      <Route path="/doctor/billing" component={DoctorBilling} />
      <Route path="/doctor/profile" component={DoctorProfile} />

      {/* Receptionist Routes */}
      <Route path="/receptionist/dashboard" component={ReceptionistDashboard} />
      <Route path="/receptionist/patients" component={ReceptionistPatients} />
      <Route path="/receptionist/appointments" component={ReceptionistAppointments} />
      <Route path="/receptionist/billing" component={ReceptionistBilling} />

      {/* Patient Routes */}
      <Route path="/patient/dashboard" component={PatientDashboard} />
      <Route path="/patient/appointments/new" component={PatientBookAppointment} />
      <Route path="/patient/appointments" component={PatientAppointments} />
      <Route path="/patient/prescriptions" component={PatientPrescriptions} />
      <Route path="/patient/billing" component={PatientBilling} />
      <Route path="/patient/profile" component={PatientProfile} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
