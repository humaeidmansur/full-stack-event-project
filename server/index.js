// ==========================================
// 1. IMPORTS
// ==========================================

import express from "express";
import cors from "cors";
import { MongoClient, ObjectId } from "mongodb";
import "dotenv/config";

// ==========================================
// 2. EXPRESS CONFIGURATION
// ==========================================

const app = express();
const PORT = process.env.PORT || 8000;

// ==========================================
// 3. MIDDLEWARE
// ==========================================

app.use(cors());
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

    // Collections
    const usersCollection = db.collection("users");

    return { db, usersCollection };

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
    const users = await app.locals.usersCollection
      .find()
      .toArray();

    res.status(200).json(users);

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch users",
      error: error.message,
    });
  }
});

// ==========================================
// 9. USERS API - GET SINGLE USER
// ==========================================

app.get("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    const query = { _id: new ObjectId(id) };

    const result = await app.locals.usersCollection.findOne(query);

    if (!result) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json(result);

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch user",
      error: error.message,
    });
  }
});

// ==========================================
// 10. USERS API - CREATE USER
// ==========================================

app.post("/users", async (req, res) => {
  try {
    const data = req.body;

    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return res.status(400).json({
        message: "Please provide valid user data",
      });
    }

    const result = await app.locals.usersCollection.insertOne(data);

    res.status(201).json({
      message: "User created successfully",
      insertedId: result.insertedId,
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to create user",
      error: error.message,
    });
  }
});

// ==========================================
// 11. USERS API - UPDATE USER
// ==========================================

app.patch("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updatedData = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    if (
      !updatedData ||
      typeof updatedData !== "object" ||
      Array.isArray(updatedData) ||
      Object.keys(updatedData).length === 0 ||
      Object.keys(updatedData).some((key) => key.startsWith("$") || key === "_id")
    ) {
      return res.status(400).json({
        message: "Please provide valid update data",
      });
    }

    const filter = { _id: new ObjectId(id) };

    const updateDoc = {
      $set: updatedData,
    };

    const result = await app.locals.usersCollection.updateOne(
      filter,
      updateDoc
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      message: "User updated successfully",
      modifiedCount: result.modifiedCount,
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to update user",
      error: error.message,
    });
  }
});

// ==========================================
// 12. USERS API - DELETE USER
// ==========================================

app.delete("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    const query = { _id: new ObjectId(id) };

    const result = await app.locals.usersCollection.deleteOne(query);

    if (result.deletedCount === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      message: "User deleted successfully",
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to delete user",
      error: error.message,
    });
  }
});

// ==========================================
// 13. START SERVER
// ==========================================

async function startServer() {
  try {
    const { db, usersCollection } = await connectToMongoDB();

    // Make database and collection accessible in routes
    app.locals.db = db;
    app.locals.usersCollection = usersCollection;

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