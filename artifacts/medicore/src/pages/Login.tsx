import { useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { HeartPulse, ArrowLeft, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState("admin@medicore.com"); // Pre-filled for demo
  const [password, setPassword] = useState("admin123");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await login({ email, password });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/10 rounded-full blur-3xl" />
      
      <Link href="/">
        <span className="absolute top-8 left-8 flex items-center gap-2 text-muted-foreground hover:text-foreground cursor-pointer transition-colors font-medium">
          <ArrowLeft size={20} /> Back to Home
        </span>
      </Link>

      <div className="mb-8 flex items-center gap-3 text-primary">
        <div className="bg-white p-3 rounded-2xl shadow-sm border border-border">
          <HeartPulse size={40} strokeWidth={2.5} />
        </div>
        <span className="font-display font-bold text-4xl tracking-tight text-foreground">MediCore</span>
      </div>

      <Card className="w-full max-w-md shadow-2xl border-border/50 bg-white/80 backdrop-blur-xl">
        <CardHeader className="space-y-1 pb-8 pt-8">
          <CardTitle className="text-2xl font-display font-bold text-center">Welcome Back</CardTitle>
          <CardDescription className="text-center text-base">
            Enter your credentials to access your portal
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Email Address</label>
              <Input 
                type="email" 
                placeholder="name@example.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-12 bg-white"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-foreground">Password</label>
              </div>
              <Input 
                type="password" 
                placeholder="••••••••" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-12 bg-white"
              />
            </div>
            <Button 
              type="submit" 
              className="w-full h-12 text-base font-semibold shadow-lg shadow-primary/25 rounded-xl"
              disabled={isLoading}
            >
              {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Sign In"}
            </Button>
          </form>

          <div className="mt-8 text-center text-sm">
            <p className="text-muted-foreground">
              New patient? {" "}
              <Link href="/register">
                <span className="text-primary font-semibold hover:underline cursor-pointer">Register here</span>
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
      
      {/* Demo Credentials Helper */}
      <div className="mt-8 text-center text-xs text-muted-foreground max-w-sm">
        <p className="font-semibold mb-2">Demo Accounts</p>
        <div className="flex justify-center gap-4">
          <span onClick={() => { setEmail("admin@medicore.com"); setPassword("admin123"); }} className="cursor-pointer hover:text-primary underline">Admin</span>
          <span onClick={() => { setEmail("dr.wilson@medicore.com"); setPassword("doctor123"); }} className="cursor-pointer hover:text-primary underline">Doctor</span>
          <span onClick={() => { setEmail("john.doe@email.com"); setPassword("patient123"); }} className="cursor-pointer hover:text-primary underline">Patient</span>
        </div>
      </div>
    </div>
  );
}
