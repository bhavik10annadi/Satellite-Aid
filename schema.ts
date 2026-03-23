import { pgTable, text, serial, integer, boolean, timestamp, doublePrecision, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const incidents = pgTable("incidents", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  type: text("type").notNull(), // 'fire', 'flood', 'earthquake', 'storm'
  severity: text("severity").notNull(), // 'low', 'medium', 'high', 'critical'
  latitude: doublePrecision("latitude").notNull(),
  longitude: doublePrecision("longitude").notNull(),
  status: text("status").notNull().default("active"), // 'active', 'resolved', 'monitoring'
  createdAt: timestamp("created_at").defaultNow(),
});

export const resources = pgTable("resources", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // 'vehicle', 'personnel', 'supplies', 'satellite_feed'
  status: text("status").notNull().default("available"), // 'available', 'deployed', 'maintenance'
  latitude: doublePrecision("latitude").notNull(),
  longitude: doublePrecision("longitude").notNull(),
  assignedIncidentId: integer("assigned_incident_id"),
});

export const insertIncidentSchema = createInsertSchema(incidents).omit({ id: true, createdAt: true });
export const insertResourceSchema = createInsertSchema(resources).omit({ id: true });

export type Incident = typeof incidents.$inferSelect;
export type InsertIncident = z.infer<typeof insertIncidentSchema>;
export const satelliteEvents = pgTable("satellite_events", {
  id: serial("id").primaryKey(),
  nasaId: text("nasa_id").notNull(),
  title: text("title").notNull(),
  type: text("type").notNull(),
  latitude: doublePrecision("latitude").notNull(),
  longitude: doublePrecision("longitude").notNull(),
  date: timestamp("date").notNull(),
  description: text("description"),
});

export const insertSatelliteEventSchema = createInsertSchema(satelliteEvents).omit({ id: true });

export const systemConfigs = pgTable("system_configs", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
});

export const insertSystemConfigSchema = createInsertSchema(systemConfigs).omit({ id: true });

export type SystemConfig = typeof systemConfigs.$inferSelect;
export type InsertSystemConfig = z.infer<typeof insertSystemConfigSchema>;
