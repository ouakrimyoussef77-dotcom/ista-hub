"use client";

import React from "react";
import { Phone, Mail, Clock, MapPin, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

const socialLinks = [
  { name: "LinkedIn", href: "#", color: "hover:text-[#0A66C2] hover:border-[#0A66C2]", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg> },
  { name: "YouTube", href: "#", color: "hover:text-[#FF0000] hover:border-[#FF0000]", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/></svg> },
  { name: "Facebook", href: "#", color: "hover:text-[#1877F2] hover:border-[#1877F2]", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z"/></svg> },
  { name: "Instagram", href: "#", color: "hover:text-[#E1306C] hover:border-[#E1306C]", icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg> },
];

export function ContactSection() {
  const [formState, setFormState] = React.useState({ name: "", email: "", subject: "", message: "" });
  const [submitting, setSubmitting] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 1000));
    toast.success("Message envoyé avec succès ! Nous vous répondrons dans les plus brefs délais.");
    setFormState({ name: "", email: "", subject: "", message: "" });
    setSubmitting(false);
  };

  return (
    <section id="contact" className="pt-12" aria-label="Contact">
      <div className="text-center space-y-4 mb-12 reveal">
        <Badge className="bg-primary/10 text-primary border-primary/25 px-4 py-1.5 font-bold uppercase tracking-wider text-xs rounded-full">
          Contact
        </Badge>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-foreground tracking-tight">
          Restons en Contact
        </h2>
        <p className="text-text-secondary text-sm sm:text-base max-w-2xl mx-auto font-medium">
          Une question, une suggestion ? Notre équipe est à votre écoute pour vous accompagner dans votre parcours.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12">
        <div className="lg:col-span-2 space-y-8 reveal">
          <div className="space-y-5">
            <h3 className="text-lg sm:text-xl font-bold text-foreground">Nos Coordonnées</h3>

            <div className="flex items-start gap-4 group">
              <div className="p-3 rounded-xl bg-primary/10 text-primary group-hover:scale-110 transition-transform duration-300 shrink-0">
                <MapPin size={18} />
              </div>
              <div>
                <p className="font-semibold text-foreground text-sm">Adresse</p>
                <p className="text-sm text-text-secondary mt-0.5">Avenue Mohammed V, Kasba Tadla, Maroc</p>
              </div>
            </div>

            <div className="flex items-start gap-4 group">
              <div className="p-3 rounded-xl bg-primary/10 text-primary group-hover:scale-110 transition-transform duration-300 shrink-0">
                <Phone size={18} />
              </div>
              <div>
                <p className="font-semibold text-foreground text-sm">Téléphone</p>
                <p className="text-sm text-text-secondary mt-0.5">+212 5 23 48 20 20</p>
              </div>
            </div>

            <div className="flex items-start gap-4 group">
              <div className="p-3 rounded-xl bg-primary/10 text-primary group-hover:scale-110 transition-transform duration-300 shrink-0">
                <Mail size={18} />
              </div>
              <div>
                <p className="font-semibold text-foreground text-sm">Email</p>
                <p className="text-sm text-text-secondary mt-0.5">contact.kasbatadla@ofppt.ma</p>
              </div>
            </div>

            <div className="flex items-start gap-4 group">
              <div className="p-3 rounded-xl bg-primary/10 text-primary group-hover:scale-110 transition-transform duration-300 shrink-0">
                <Clock size={18} />
              </div>
              <div>
                <p className="font-semibold text-foreground text-sm">Horaires</p>
                <p className="text-sm text-text-secondary mt-0.5">Lun - Ven : 08:30 - 16:30</p>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-foreground mb-4">Suivez-nous</h4>
            <div className="flex gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-text-muted transition-all duration-300 hover:scale-110 ${social.color}`}
                  aria-label={social.name}
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden h-48 sm:h-56">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d106257.789447188!2d-6.364429!3d32.600229!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMzLCsDM2JzAwLjgiTiA2wrAyMSc1MS4yIlc!5e0!3m2!1sfr!2sma!4v1"
              width="100%"
              height="100%"
              style={{ border: 0, filter: "grayscale(0.3) sepia(0.1) hue-rotate(190deg) saturate(0.6)" }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="ISTA Kasba Tadla - Google Maps"
              aria-label="Carte interactive ISTA Kasba Tadla"
            />
          </div>
        </div>

        <div className="lg:col-span-3 reveal">
          <div
            className="rounded-2xl p-6 sm:p-8 lg:p-10"
            style={{
              background: "linear-gradient(135deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.02) 100%)",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <h3 className="text-xl sm:text-2xl font-bold text-foreground mb-2">Envoyez-nous un Message</h3>
            <p className="text-sm text-text-secondary mb-6 font-medium">
              Remplissez le formulaire ci-dessous et notre équipe vous répondra dans les plus brefs délais.
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="text-xs font-semibold text-text-secondary">Nom complet *</label>
                  <Input
                    id="contact-name"
                    value={formState.name}
                    onChange={(e) => setFormState((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Votre nom"
                    className="h-11 text-sm rounded-xl bg-white/5 border-white/10 focus-visible:ring-primary"
                    required
                    aria-label="Votre nom complet"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="text-xs font-semibold text-text-secondary">Email *</label>
                  <Input
                    id="contact-email"
                    type="email"
                    value={formState.email}
                    onChange={(e) => setFormState((p) => ({ ...p, email: e.target.value }))}
                    placeholder="votre@email.com"
                    className="h-11 text-sm rounded-xl bg-white/5 border-white/10 focus-visible:ring-primary"
                    required
                    aria-label="Votre adresse email"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-subject" className="text-xs font-semibold text-text-secondary">Sujet</label>
                <Input
                  id="contact-subject"
                  value={formState.subject}
                  onChange={(e) => setFormState((p) => ({ ...p, subject: e.target.value }))}
                  placeholder="Objet de votre message"
                  className="h-11 text-sm rounded-xl bg-white/5 border-white/10 focus-visible:ring-primary"
                  aria-label="Sujet du message"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="text-xs font-semibold text-text-secondary">Message *</label>
                <textarea
                  id="contact-message"
                  value={formState.message}
                  onChange={(e) => setFormState((p) => ({ ...p, message: e.target.value }))}
                  placeholder="Écrivez votre message ici..."
                  required
                  className="w-full min-h-[140px] rounded-xl border border-white/10 bg-white/5 px-4 py-3.5 text-sm text-foreground placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all resize-y"
                  aria-label="Votre message"
                />
              </div>

              <Button
                type="submit"
                disabled={submitting}
                size="lg"
                className="w-full font-bold text-sm py-6 rounded-xl bg-gradient-to-r from-primary to-accent hover:from-primary-hover hover:to-primary text-white shadow-lg shadow-primary/20 transition-all duration-300 hover:scale-[1.01] active:scale-[0.98] disabled:opacity-60"
              >
                {submitting ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Envoi en cours...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <Send size={18} />
                    Envoyer le Message
                  </span>
                )}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
