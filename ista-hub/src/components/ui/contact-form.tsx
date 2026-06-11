"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function ContactForm() {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Votre message a été envoyé avec succès !");
  };

  return (
    <form className="space-y-3" onSubmit={handleSubmit}>
      <div className="space-y-1">
        <Input 
          placeholder="Votre nom complet..." 
          className="text-xs h-9 rounded-lg focus-visible:ring-2 focus-visible:ring-sky-500" 
          aria-label="Votre nom complet" 
          required 
        />
      </div>
      <div className="space-y-1">
        <Input 
          placeholder="Votre adresse email..." 
          type="email" 
          className="text-xs h-9 rounded-lg focus-visible:ring-2 focus-visible:ring-sky-500" 
          aria-label="Votre adresse email" 
          required 
        />
      </div>
      <div className="space-y-1">
        <textarea 
          placeholder="Votre message..." 
          className="w-full border border-slate-250 bg-white/80 px-3.5 py-2.5 text-xs transition-all placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-800 dark:bg-slate-950/60 dark:placeholder:text-slate-500 dark:text-slate-50 shadow-sm rounded-lg min-h-[90px]" 
          aria-label="Votre message" 
          required 
        />
      </div>
      <Button 
        type="submit" 
        className="w-full text-xs font-bold h-9 rounded-lg mt-2 cursor-pointer select-none focus-visible:ring-2 focus-visible:ring-sky-500"
      >
        Envoyer
      </Button>
    </form>
  );
}
