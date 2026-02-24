import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import fs from "fs";
import path from "path";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // GET /api/analytics - serve parsed CSV data
  app.get("/api/analytics", (_req, res) => {
    try {
      const csvPath = path.resolve(process.cwd(), "analytics_data.csv");
      const csvContent = fs.readFileSync(csvPath, "utf-8");
      const lines = csvContent.trim().split("\n");
      const headers = lines[0].split(",");

      const data = lines.slice(1).map((line) => {
        const values = line.split(",");
        const row: Record<string, string | number> = {};
        headers.forEach((header, i) => {
          const val = values[i];
          if (
            header === "is_new_user" ||
            header === "conversions" ||
            header === "engagement_time"
          ) {
            row[header] = parseInt(val, 10);
          } else {
            row[header] = val;
          }
        });
        return row;
      });

      res.json(data);
    } catch (error) {
      console.error("Error reading analytics data:", error);
      res.status(500).json({ message: "Failed to load analytics data" });
    }
  });

  return httpServer;
}
