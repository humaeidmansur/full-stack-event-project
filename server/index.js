// ==========================================
// 1. IMPORTS
// ==========================================

import { toNodeHandler } from "better-auth/node";
import express from "express";
import cors from "cors";
import { MongoClient, ObjectId } from "mongodb";
import "dotenv/config";
import { auth } from "../src/lib/auth.ts";

// ==========================================
// 2. EXPRESS CONFIGURATION
// ==========================================

const app = express();
const PORT = process.env.PORT || 8000;

// ==========================================
// 3. MIDDLEWARE
// ==========================================

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// Better Auth handler
app.all("/api/auth/{*any}", toNodeHandler(auth));

// JSON middleware
app.use(express.json());

// ==========================================
// 4. MONGODB CONFIGURATION
// ==========================================

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("MONGODB_URI is not defined. Check your .env file.");
}

const client = new MongoClient(uri);

// ==========================================
// 5. CONNECT TO MONGODB
// ==========================================

async function connectToMongoDB() {
  try {
    await client.connect();

    console.log("Successfully connected to MongoDB!");

    const db = client.db("travel-events");

    const usersCollection = db.collection("users");
    const eventsCollection = db.collection("events");

    return { db, usersCollection, eventsCollection };
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    throw error;
  }
}

// ==========================================
// 6. HELPER FUNCTION
// ==========================================

function isValidObjectId(id) {
  return ObjectId.isValid(id) && new ObjectId(id).toString() === id;
}

// ==========================================
// 7. BASIC ROUTE
// ==========================================

app.get("/", (req, res) => {
  res.send("Travel Events API is running!");
});

// ==========================================
// 8. USERS API - GET ALL USERS
// ==========================================

app.get("/users", async (req, res) => {
  try {
    const users = await app.locals.usersCollection.find().toArray();

    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch users",
      error: error.message,
    });
  }
});

// ==========================================
// 9. EVENTS API - GET UPCOMING EVENTS
// ==========================================

app.get("/events", async (req, res) => {
  try {
    const limit = Number(req.query.limit) || 0;

    const events = await app.locals.eventsCollection
      .find({
        startDate: { $gte: new Date().toISOString().split("T")[0] },
      })
      .sort({ startDate: 1 })
      .limit(limit)
      .toArray();

    res.status(200).json(events);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch events",
      error: error.message,
    });
  }
});

// ==========================================
// 10. EVENTS API - CREATE EVENT
// ==========================================

app.post("/events", async (req, res) => {
  try {
    const eventData = req.body;

    if (
      !eventData.title ||
      !eventData.country ||
      !eventData.location ||
      !eventData.startDate ||
      !eventData.endDate ||
      !eventData.eventType ||
      !eventData.thumbnail ||
      !eventData.description
    ) {
      return res.status(400).json({
        message: "Please provide all required event information.",
      });
    }

    const result = await app.locals.eventsCollection.insertOne({
      ...eventData,
      createdAt: new Date(),
    });

    res.status(201).json({
      message: "Travel event created successfully!",
      insertedId: result.insertedId,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create travel event",
      error: error.message,
    });
  }
});

// ==========================================
// 11. EVENTS API - UPDATE EVENT
// ==========================================

app.patch("/events/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updatedData = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid event ID",
      });
    }

    if (
      !updatedData ||
      typeof updatedData !== "object" ||
      Array.isArray(updatedData) ||
      Object.keys(updatedData).length === 0 ||
      Object.keys(updatedData).some(
        (key) => key.startsWith("$") || key === "_id",
      )
    ) {
      return res.status(400).json({
        message: "Please provide valid update data",
      });
    }

    const filter = { _id: new ObjectId(id) };

    const updateDoc = {
      $set: updatedData,
    };

    const result = await app.locals.eventsCollection.updateOne(
      filter,
      updateDoc,
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    res.status(200).json({
      message: "Event updated successfully",
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update event",
      error: error.message,
    });
  }
});

// ==========================================
// 12. EVENTS API - DELETE EVENT
// ==========================================

app.delete("/events/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid event ID",
      });
    }

    const query = { _id: new ObjectId(id) };

    const result = await app.locals.eventsCollection.deleteOne(query);

    if (result.deletedCount === 0) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    res.status(200).json({
      message: "Event deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete event",
      error: error.message,
    });
  }
});

// ==========================================
// 13. START SERVER
// ==========================================

async function startServer() {
  try {
    const { db, usersCollection, eventsCollection } =
      await connectToMongoDB();

    app.locals.db = db;
    app.locals.usersCollection = usersCollection;
    app.locals.eventsCollection = eventsCollection;

    app.listen(PORT, () => {
      console.log(`Travel Events Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
}

// ==========================================
// 14. RUN APPLICATION
// ==========================================

startServer();
