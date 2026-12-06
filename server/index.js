// ==========================================
// 1. IMPORTS
// ==========================================

import { toNodeHandler } from "better-auth/node";
import { createRemoteJWKSet, jwtVerify } from "jose";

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
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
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
// 6. HELPER FUNCTIONS
// ==========================================

function isValidObjectId(id) {
  return ObjectId.isValid(id) && new ObjectId(id).toString() === id;
}

// JWT Authentication middleware
const AUTH_URL = process.env.BETTER_AUTH_URL || "http://localhost:8000";

const JWKS = createRemoteJWKSet(new URL(`${AUTH_URL}/api/auth/jwks`));

async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Authentication token is required.",
      });
    }

    const token = authHeader.split(" ")[1];

    const { payload } = await jwtVerify(token, JWKS, {
      issuer: AUTH_URL,
      audience: AUTH_URL,
    });

    if (!payload.sub) {
      return res.status(401).json({
        message: "Invalid authentication token.",
      });
    }

    req.user = {
      id: payload.sub,
      email: payload.email,
    };

    next();
  } catch (error) {
    console.error("JWT authentication failed:", error);

    return res.status(401).json({
      message: "Invalid or expired authentication token.",
    });
  }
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

app.post("/events", requireAuth, async (req, res) => {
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
      !eventData.description ||
      !eventData.maxParticipants
    ) {
      return res.status(400).json({
        message: "Please provide all required event information.",
      });
    }

    const today = new Date().toISOString().split("T")[0];

    if (eventData.startDate < today) {
      return res.status(400).json({
        message: "Events must have a future start date.",
      });
    }

    if (eventData.endDate < eventData.startDate) {
      return res.status(400).json({
        message: "End date cannot be before start date.",
      });
    }

    const maxParticipants = Number(eventData.maxParticipants);

    if (!Number.isInteger(maxParticipants) || maxParticipants < 1) {
      return res.status(400).json({
        message: "Maximum participants must be a positive number.",
      });
    }

    const newEvent = {
      title: eventData.title,
      country: eventData.country,
      location: eventData.location,
      startDate: eventData.startDate,
      endDate: eventData.endDate,
      eventType: eventData.eventType,
      thumbnail: eventData.thumbnail,
      description: eventData.description,
      maxParticipants,

      // Automatically identify the creator
      createdBy: req.user.id,
      creatorEmail: req.user.email,

      // Store joined user IDs
      participants: [],

      createdAt: new Date(),
    };

    const result = await app.locals.eventsCollection.insertOne(newEvent);

    res.status(201).json({
      message: "Travel event created successfully!",
      insertedId: result.insertedId,
    });
  } catch (error) {
    console.error("Create event error:", error);

    res.status(500).json({
      message: "Failed to create travel event",
      error: error.message,
    });
  }
});

// ==========================================
// 11. GET MY CREATED EVENTS
// ==========================================

app.get("/my-events", requireAuth, async (req, res) => {
  try {
    const events = await app.locals.eventsCollection
      .find({
        createdBy: req.user.id,
      })
      .sort({ createdAt: -1 })
      .toArray();

    res.status(200).json(events);
  } catch (error) {
    console.error("Fetch my events error:", error);

    res.status(500).json({
      message: "Failed to fetch your events.",
    });
  }
});

// ==========================================
// 12. JOIN EVENT
// ==========================================

app.post("/events/:id/join", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid event ID.",
      });
    }

    const today = new Date().toISOString().split("T")[0];

    const result = await app.locals.eventsCollection.updateOne(
      {
        _id: new ObjectId(id),
        startDate: { $gte: today },
        participants: { $ne: userId },
        $expr: {
          $lt: [
            { $size: { $ifNull: ["$participants", []] } },
            "$maxParticipants",
          ],
        },
      },
      {
        $addToSet: {
          participants: userId,
        },
      },
    );

    if (result.modifiedCount === 1) {
      return res.status(200).json({
        message: "You successfully joined this travel event!",
      });
    }

    const event = await app.locals.eventsCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!event) {
      return res.status(404).json({
        message: "Travel event not found.",
      });
    }

    if (event.startDate < today) {
      return res.status(400).json({
        message: "This event has already started.",
      });
    }

    if (event.participants?.includes(userId)) {
      return res.status(409).json({
        message: "You have already joined this event.",
      });
    }

    const participantCount = event.participants?.length ?? 0;

    if (participantCount >= event.maxParticipants) {
      return res.status(400).json({
        message: "Sorry, this event is already full.",
      });
    }

    return res.status(400).json({
      message: "Unable to join this event.",
    });
  } catch (error) {
    console.error("Join event error:", error);

    res.status(500).json({
      message: "Failed to join event.",
    });
  }
});

// ==========================================
// 13. GET JOINED EVENTS
// ==========================================

app.get("/joined-events", requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;

    const joinedEvents = await app.locals.eventsCollection
      .find({
        participants: userId,
      })
      .sort({ startDate: 1 })
      .toArray();

    res.status(200).json(joinedEvents);
  } catch (error) {
    console.error("Fetch joined events error:", error);

    res.status(500).json({
      message: "Failed to fetch joined events.",
    });
  }
});

// ==========================================
// 14. LEAVE EVENT
// ==========================================

app.delete("/events/:id/leave", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid event ID.",
      });
    }

    const result = await app.locals.eventsCollection.updateOne(
      {
        _id: new ObjectId(id),
        participants: req.user.id,
      },
      {
        $pull: {
          participants: req.user.id,
        },
      },
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        message: "You have not joined this event or it does not exist.",
      });
    }

    res.status(200).json({
      message: "You successfully left this event.",
    });
  } catch (error) {
    console.error("Leave event error:", error);

    res.status(500).json({
      message: "Failed to leave event.",
    });
  }
});

// ==========================================
// 15. UPDATE EVENT
// ==========================================

app.patch("/events/:id", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const updatedData = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid event ID.",
      });
    }

    if (
      !updatedData ||
      typeof updatedData !== "object" ||
      Array.isArray(updatedData) ||
      Object.keys(updatedData).length === 0 ||
      Object.keys(updatedData).some(
        (key) =>
          key.startsWith("$") ||
          [
            "_id",
            "createdBy",
            "creatorEmail",
            "participants",
            "createdAt",
          ].includes(key),
      )
    ) {
      return res.status(400).json({
        message: "Please provide valid update data.",
      });
    }

    const allowedFields = [
      "title",
      "country",
      "location",
      "startDate",
      "endDate",
      "eventType",
      "thumbnail",
      "description",
      "maxParticipants",
    ];

    const hasInvalidField = Object.keys(updatedData).some(
      (key) => !allowedFields.includes(key),
    );

    if (hasInvalidField) {
      return res.status(400).json({
        message: "One or more fields cannot be updated.",
      });
    }

    if (
      updatedData.maxParticipants !== undefined &&
      (!Number.isInteger(Number(updatedData.maxParticipants)) ||
        Number(updatedData.maxParticipants) < 1)
    ) {
      return res.status(400).json({
        message: "Maximum participants must be a positive number.",
      });
    }

    if (updatedData.maxParticipants !== undefined) {
      updatedData.maxParticipants = Number(updatedData.maxParticipants);
    }

    const result = await app.locals.eventsCollection.updateOne(
      {
        _id: new ObjectId(id),
        createdBy: req.user.id,
      },
      {
        $set: updatedData,
      },
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        message: "Event not found or you are not allowed to update it.",
      });
    }

    res.status(200).json({
      message: "Event updated successfully.",
    });
  } catch (error) {
    console.error("Update event error:", error);

    res.status(500).json({
      message: "Failed to update event.",
    });
  }
});

// ==========================================
// 16. DELETE EVENT
// ==========================================

app.delete("/events/:id", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid event ID.",
      });
    }

    const result = await app.locals.eventsCollection.deleteOne({
      _id: new ObjectId(id),
      createdBy: req.user.id,
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        message: "Event not found or you are not allowed to delete it.",
      });
    }

    res.status(200).json({
      message: "Event deleted successfully.",
    });
  } catch (error) {
    console.error("Delete event error:", error);

    res.status(500).json({
      message: "Failed to delete event.",
    });
  }
});

// ==========================================
// 17. START SERVER
// ==========================================

async function startServer() {
  try {
    const { db, usersCollection, eventsCollection } = await connectToMongoDB();

    app.locals.db = db;
    app.locals.usersCollection = usersCollection;
    app.locals.eventsCollection = eventsCollection;

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
}

// ==========================================
// 18. RUN APPLICATION
// ==========================================

startServer();
