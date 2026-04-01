import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useRegisterPatient } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

export default function Register() {
  const [formData, setFormData] = useState({
    firstName: "", lastName: "", email: "", password: "", confirmPassword: "",
    phone: "", gender: "other" as any, dateOfBirth: "", address: "", bloodGroup: "", emergencyContact: ""
  });
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const registerMutation = useRegisterPatient({
    mutation: {
      onSuccess: () => {
        toast({ title: "Success", description: "Registration successful. Please login." });
        setLocation("/login");
      },
      onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" })
    }
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      toast({ title: "Error", description: "Passwords do not match.", variant: "destructive" });
      return;
    }
    const { confirmPassword, ...dataToSubmit } = formData;
    registerMutation.mutate({ data: dataToSubmit });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-2xl shadow-xl">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-display font-bold text-primary">Patient Registration</CardTitle>
          <CardDescription>Create your MediCore account</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2"><Label>First Name</Label><Input required name="firstName" value={formData.firstName} onChange={handleChange} /></div>
            <div className="space-y-2"><Label>Last Name</Label><Input required name="lastName" value={formData.lastName} onChange={handleChange} /></div>
            <div className="space-y-2"><Label>Email</Label><Input required type="email" name="email" value={formData.email} onChange={handleChange} /></div>
            <div className="space-y-2"><Label>Phone</Label><Input required type="tel" name="phone" value={formData.phone} onChange={handleChange} /></div>
            <div className="space-y-2"><Label>Password</Label><Input required type="password" name="password" value={formData.password} onChange={handleChange} /></div>
            <div className="space-y-2"><Label>Confirm Password</Label><Input required type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} /></div>
            <div className="space-y-2">
              <Label>Gender</Label>
              <Select value={formData.gender} onValueChange={(val) => setFormData({...formData, gender: val as any})}>
                <SelectTrigger><SelectValue placeholder="Select Gender" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Date of Birth</Label><Input required type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleChange} /></div>
            <div className="space-y-2 md:col-span-2"><Label>Address</Label><Input name="address" value={formData.address} onChange={handleChange} /></div>
            <div className="space-y-2"><Label>Blood Group (Optional)</Label><Input name="bloodGroup" value={formData.bloodGroup} onChange={handleChange} /></div>
            <div className="space-y-2"><Label>Emergency Contact (Optional)</Label><Input name="emergencyContact" value={formData.emergencyContact} onChange={handleChange} /></div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
              {registerMutation.isPending ? "Registering..." : "Register"}
            </Button>
            <p className="text-sm text-center text-muted-foreground">
              Already have an account? <Link href="/login" className="text-primary font-medium hover:underline">Login</Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
