import { incidents, resources, satelliteEvents, systemConfigs, type Incident, type InsertIncident, type Resource, type InsertResource, type SatelliteEvent, type InsertSatelliteEvent, type SystemConfig, type InsertSystemConfig } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  getIncidents(): Promise<Incident[]>;
  getIncident(id: number): Promise<Incident | undefined>;
  createIncident(incident: InsertIncident): Promise<Incident>;
  updateIncident(id: number, incident: Partial<InsertIncident>): Promise<Incident | undefined>;
  
  getResources(): Promise<Resource[]>;
  createResource(resource: InsertResource): Promise<Resource>;
  updateResource(id: number, resource: Partial<InsertResource>): Promise<Resource | undefined>;

  getSatelliteEvents(): Promise<SatelliteEvent[]>;
  upsertSatelliteEvent(event: InsertSatelliteEvent): Promise<SatelliteEvent>;

  getSystemConfigs(): Promise<SystemConfig[]>;
  getSystemConfig(key: string): Promise<SystemConfig | undefined>;
  upsertSystemConfig(config: InsertSystemConfig): Promise<SystemConfig>;
  clearSatelliteEvents(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getIncidents(): Promise<Incident[]> {
    return await db.select().from(incidents);
  }

  async getIncident(id: number): Promise<Incident | undefined> {
    const [incident] = await db.select().from(incidents).where(eq(incidents.id, id));
    return incident;
  }

  async createIncident(insertIncident: InsertIncident): Promise<Incident> {
    const [incident] = await db.insert(incidents).values(insertIncident).returning();
    return incident;
  }

  async updateIncident(id: number, updateData: Partial<InsertIncident>): Promise<Incident | undefined> {
    const [updated] = await db.update(incidents).set(updateData).where(eq(incidents.id, id)).returning();
    return updated;
  }

  async getResources(): Promise<Resource[]> {
    return await db.select().from(resources);
  }

  async createResource(insertResource: InsertResource): Promise<Resource> {
    const [resource] = await db.insert(resources).values(insertResource).returning();
    return resource;
  }

  async updateResource(id: number, updateData: Partial<InsertResource>): Promise<Resource | undefined> {
    const [updated] = await db.update(resources).set(updateData).where(eq(resources.id, id)).returning();
    return updated;
  }

  async getSatelliteEvents(): Promise<SatelliteEvent[]> {
    return await db.select().from(satelliteEvents);
  }

  async upsertSatelliteEvent(event: InsertSatelliteEvent): Promise<SatelliteEvent> {
    const [inserted] = await db.insert(satelliteEvents).values(event).returning();
    return inserted;
  }

  async getSystemConfigs(): Promise<SystemConfig[]> {
    return await db.select().from(systemConfigs);
  }

  async getSystemConfig(key: string): Promise<SystemConfig | undefined> {
    try {
      const [config] = await db.select().from(systemConfigs).where(eq(systemConfigs.key, key));
      return config;
    } catch (e) {
      // Fallback for initial setup if table is not yet fully ready or key missing
      return undefined;
    }
  }

  async upsertSystemConfig(config: InsertSystemConfig): Promise<SystemConfig> {
    const existing = await this.getSystemConfig(config.key);
    if (existing) {
      const [updated] = await db.update(systemConfigs).set({ value: config.value }).where(eq(systemConfigs.key, config.key)).returning();
      return updated;
    }
    const [inserted] = await db.insert(systemConfigs).values(config).returning();
    return inserted;
  }

  async clearSatelliteEvents(): Promise<void> {
    await db.delete(satelliteEvents);
  }
}

export const storage = new DatabaseStorage();
