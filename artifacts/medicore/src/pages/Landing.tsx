import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { HeartPulse, CalendarCheck, ShieldCheck, Clock, Users, ArrowRight } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      {/* Navbar */}
      <header className="sticky top-0 z-50 glass-panel border-b-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary">
            <HeartPulse size={32} strokeWidth={2.5} />
            <span className="font-display font-bold text-2xl tracking-tight">MediCore</span>
          </div>
          <nav className="hidden md:flex items-center gap-8 font-medium text-muted-foreground">
            <a href="#services" className="hover:text-primary transition-colors">Services</a>
            <a href="#about" className="hover:text-primary transition-colors">About Us</a>
            <a href="#contact" className="hover:text-primary transition-colors">Contact</a>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-primary font-semibold hover:text-primary/80 transition-colors">
              Log In
            </Link>
            <Link href="/register">
              <Button className="rounded-full px-6 bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20">
                Book Appointment
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative pt-20 pb-32 lg:pt-32 lg:pb-48 overflow-hidden">
          <div className="absolute inset-0 -z-10">
            <img 
              src={`${import.meta.env.BASE_URL}images/abstract-bg.png`} 
              alt="Background" 
              className="w-full h-full object-cover opacity-60"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background"></div>
          </div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 text-secondary font-semibold mb-6">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-secondary"></span>
                  </span>
                  Accepting New Patients
                </div>
                <h1 className="text-5xl lg:text-7xl font-display font-extrabold text-foreground leading-tight mb-6">
                  Your Health, Our <span className="text-gradient">Absolute Priority.</span>
                </h1>
                <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                  Experience world-class healthcare with our expert specialists, state-of-the-art facilities, and compassionate care designed around you.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link href="/register">
                    <Button size="lg" className="rounded-full w-full sm:w-auto text-lg h-14 px-8 shadow-xl shadow-primary/20">
                      Get Started Today <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                  <Link href="/login">
                    <Button size="lg" variant="outline" className="rounded-full w-full sm:w-auto text-lg h-14 px-8 border-2">
                      Patient Portal
                    </Button>
                  </Link>
                </div>
              </div>
              
              <div className="relative lg:h-[600px] hidden md:block">
                <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-secondary/20 rounded-3xl transform rotate-3 scale-105"></div>
                <img 
                  src={`${import.meta.env.BASE_URL}images/hero-medical.png`} 
                  alt="Medical professionals" 
                  className="relative z-10 w-full h-full object-cover rounded-3xl shadow-2xl"
                />
                
                {/* Floating Badge */}
                <div className="absolute -bottom-6 -left-6 z-20 bg-white p-6 rounded-2xl shadow-xl flex items-center gap-4 animate-in slide-in-from-bottom-8 duration-700">
                  <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                    <Users size={28} />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground font-medium">Active Patients</p>
                    <p className="text-2xl font-bold font-display">10,000+</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="services" className="py-24 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-3xl lg:text-4xl font-display font-bold mb-4">Why Choose MediCore?</h2>
              <p className="text-muted-foreground text-lg">We combine medical excellence with modern technology to provide you with a seamless healthcare experience.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                { icon: <CalendarCheck size={32} />, title: "Easy Scheduling", desc: "Book, reschedule, or cancel appointments online 24/7 without waiting on hold." },
                { icon: <ShieldCheck size={32} />, title: "Secure Records", desc: "Access your lab results, prescriptions, and medical history securely from anywhere." },
                { icon: <Clock size={32} />, title: "No Wait Times", desc: "Our streamlined process ensures you spend less time in the waiting room and more time with your doctor." }
              ].map((feature, i) => (
                <div key={i} className="p-8 rounded-3xl bg-muted/50 border border-border/50 hover:bg-white hover:shadow-xl hover:shadow-black/5 transition-all duration-300 group">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all duration-300">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-3 font-display">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-slate-900 text-slate-300 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 text-white">
            <HeartPulse size={28} />
            <span className="font-display font-bold text-xl tracking-tight">MediCore</span>
          </div>
          <p>© {new Date().getFullYear()} MediCore Hospital Management. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
