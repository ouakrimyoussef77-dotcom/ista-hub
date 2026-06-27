"use client";

import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { eventsService, Event } from "@/services/eventsService";
import { registrationsService } from "@/services/registrationsService";
import { toast } from "sonner";
import { logger } from "@/lib/logger";

export function useEvents(initialEvents: Event[], initialRegistrations: number[]) {
  const { profile, user } = useAuth();
  const supabase = createClient();
  const [events, setEvents] = useState<Event[]>(initialEvents);
  const [registrations, setRegistrations] = useState<number[]>(initialRegistrations);
  const [allRegistrations, setAllRegistrations] = useState<any[]>([]);
  const [expandedEventId, setExpandedEventId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "calendar">("grid");
  const [loading, setLoading] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    imageUrl: "",
    eventDate: "",
    category: "",
  });

  const loadEvents = async () => {
    setLoading(true);
    try {
      const data = await eventsService.list(supabase, {
        search: search || undefined,
        category: categoryFilter || undefined,
      });
      setEvents(data);

      let allRegs: any[] = [];
      try {
        allRegs = await registrationsService.list(supabase);
      } catch (e) {
        logger.error("Error loading registrations:", e);
        if (user) {
          const userRegs = await registrationsService.listByUser(supabase, user.id);
          allRegs = userRegs.map(ur => ({
            id: Math.random(),
            event_id: ur.event_id,
            user_id: user.id,
            created_at: new Date().toISOString(),
            status: "registered"
          }));
        }
      }
      setAllRegistrations(allRegs);

      if (user) {
        const userRegs = allRegs.filter(r => r.user_id === user.id);
        setRegistrations(userRegs.map(r => r.event_id));
      }
    } catch (err: unknown) {
      toast.error("Erreur de chargement: " + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Promise.resolve().then(() => loadEvents());
  }, [categoryFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadEvents();
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.eventDate) return;
    try {
      await eventsService.create(supabase, {
        title: form.title,
        description: form.description || null,
        location: form.location || null,
        image_url: form.imageUrl || null,
        event_date: new Date(form.eventDate).toISOString(),
        category: form.category || null,
        created_by: user?.id || null,
      });
      toast.success("Événement créé avec succès !");
      setCreateOpen(false);
      setForm({ title: "", description: "", location: "", imageUrl: "", eventDate: "", category: "" });
      loadEvents();
    } catch (err: unknown) {
      toast.error("Erreur de création: " + (err as Error).message);
    }
  };

  const handleEditClick = (event: Event) => {
    setSelectedEvent(event);
    setForm({
      title: event.title,
      description: event.description || "",
      location: event.location || "",
      imageUrl: event.image_url || "",
      eventDate: event.event_date ? new Date(event.event_date).toISOString().slice(0, 16) : "",
      category: event.category || "",
    });
    setEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent || !form.title.trim() || !form.eventDate) return;
    try {
      await eventsService.update(supabase, selectedEvent.id, {
        title: form.title,
        description: form.description || null,
        location: form.location || null,
        image_url: form.imageUrl || null,
        event_date: new Date(form.eventDate).toISOString(),
        category: form.category || null,
      });
      toast.success("Événement mis à jour !");
      setEditOpen(false);
      setSelectedEvent(null);
      setForm({ title: "", description: "", location: "", imageUrl: "", eventDate: "", category: "" });
      loadEvents();
    } catch (err: unknown) {
      toast.error("Erreur de modification: " + (err as Error).message);
    }
  };

  const handleDeleteClick = async (id: number) => {
    if (!window.confirm("Voulez-vous vraiment supprimer cet événement ?")) return;
    try {
      await eventsService.delete(supabase, id);
      toast.success("Événement supprimé.");
      loadEvents();
    } catch (err: unknown) {
      toast.error("Erreur de suppression: " + (err as Error).message);
    }
  };

  const stats = useMemo(() => {
    const totalEvents = events.length;
    const totalRegs = allRegistrations.length;
    let waitlistCount = 0;
    const registrationsByEvent: Record<number, any[]> = {};
    allRegistrations.forEach(r => {
      if (!registrationsByEvent[r.event_id]) registrationsByEvent[r.event_id] = [];
      registrationsByEvent[r.event_id].push(r);
    });
    let popularEventTitle = "Aucun";
    let maxRegs = 0;
    events.forEach(e => {
      const eventRegs = registrationsByEvent[e.id] || [];
      eventRegs.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
      if (eventRegs.length > 5) waitlistCount += eventRegs.length - 5;
      if (eventRegs.length > maxRegs) {
        maxRegs = eventRegs.length;
        popularEventTitle = e.title;
      }
    });
    return {
      totalEvents,
      totalRegs,
      waitlistCount,
      popularEventTitle: popularEventTitle.length > 20 ? popularEventTitle.slice(0, 20) + "..." : popularEventTitle,
    };
  }, [events, allRegistrations]);

  const registerForEvent = async (eventId: number) => {
    if (!user) {
      toast.error("Vous devez être connecté pour vous inscrire.");
      return;
    }
    const alreadyRegistered = allRegistrations.some(r => r.event_id === eventId && r.user_id === user.id);
    if (alreadyRegistered) {
      toast.info("Vous êtes déjà inscrit à cet événement.");
      return;
    }
    const eventRegs = allRegistrations
      .filter(r => r.event_id === eventId)
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    const willBeWaitlisted = eventRegs.length >= 5;
    try {
      await registrationsService.create(supabase, { event_id: eventId, user_id: user.id, status: "registered" });
      toast.success(willBeWaitlisted ? "Inscription réussie sur la liste d'attente !" : "Inscription enregistrée avec succès !");
      loadEvents();
    } catch (err: unknown) {
      toast.error("Erreur d'inscription: " + (err as Error).message);
    }
  };

  const isAdmin = profile?.role === "admin" || profile?.role === "trainer";

  return {
    events, loading, search, setSearch, categoryFilter, setCategoryFilter,
    viewMode, setViewMode, createOpen, setCreateOpen, editOpen, setEditOpen,
    selectedEvent, setSelectedEvent, form, setForm, expandedEventId, setExpandedEventId,
    allRegistrations, registrations, stats, isAdmin, user,
    handleSearchSubmit, handleCreateSubmit, handleEditClick, handleEditSubmit,
    handleDeleteClick, registerForEvent, loadEvents,
  };
}
