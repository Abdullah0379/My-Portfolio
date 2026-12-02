
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const fs = require("node:fs/promises");
const path = require("node:path");
const { rateLimit } = require("express-rate-limit");

const app = express();
const port = Number(process.env.PORT) || 3000;

const publicDir = path.join(__dirname, "public");
const localInquiriesFile = path.join(__dirname, "data", "inquiries.json");

async function saveInquiryLocally(entry) {
  await fs.mkdir(path.dirname(localInquiriesFile), { recursive: true });

  let existing = [];

  try {
    const raw = await fs.readFile(localInquiriesFile, "utf8");
    const parsed = JSON.parse(raw);

    if (Array.isArray(parsed)) {
      existing = parsed;
    }
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }

  existing.push({
    ...entry,
    createdAt: new Date().toISOString(),
  });

  await fs.writeFile(
    localInquiriesFile,
    JSON.stringify(existing, null, 2),
    "utf8"
  );
}

const inquirySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    subject: {
      type: String,
      trim: true,
      maxlength: 120,
      default: "",
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },
  },
  { timestamps: true }
);

const Inquiry = mongoose.model("Inquiry", inquirySchema);

app.disable("x-powered-by");

app.use(express.json({ limit: "10kb" }));

app.use(
  express.static(publicDir, {
    maxAge: process.env.NODE_ENV === "production" ? "1d" : 0,
  })
);

app.get("/api/health", (request, response) => {
  const dbConnected = mongoose.connection.readyState === 1;

  response.json({
    status: "ok",
    database: dbConnected ? "connected" : "disconnected",
    storage: dbConnected ? "mongodb" : "local-file",
  });
});

app.post(
  "/api/contact",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      message: "Too many messages. Please try again in a little while.",
    },
  }),
  async (request, response, next) => {
    try {
      const body = request.body;

      if (!body || typeof body !== "object" || Array.isArray(body)) {
        response.status(422).json({
          message: "Please submit a valid contact form.",
        });
        return;
      }

      const name = typeof body.name === "string" ? body.name.trim() : "";
      const email = typeof body.email === "string" ? body.email.trim() : "";
      const subject =
        typeof body.subject === "string" ? body.subject.trim() : "";
      const message =
        typeof body.message === "string" ? body.message.trim() : "";

      const errors = {};

      if (name.length < 2 || name.length > 80) {
        errors.name = "Name must be between 2 and 80 characters.";
      }

      if (
        email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      ) {
        errors.email = "Enter a valid email address.";
      }

      if (subject.length > 120) {
        errors.subject = "Subject must be 120 characters or fewer.";
      }

      if (message.length < 3 || message.length > 3000) {
        errors.message = "Message must be between 3 and 3,000 characters.";
      }

      if (Object.keys(errors).length > 0) {
        response.status(422).json({
          message: "Please check the form fields.",
          errors,
        });
        return;
      }

      if (mongoose.connection.readyState === 1) {
        await Inquiry.create({
          name,
          email,
          subject,
          message,
        });
      } else {
        await saveInquiryLocally({
          name,
          email,
          subject,
          message,
        });
      }

      response.status(201).json({
        message: "Thanks — your message has been received.",
      });
    } catch (error) {
      next(error);
    }
  }
);

app.use("/api", (request, response) => {
  response.status(404).json({
    message: "API route not found.",
  });
});

app.use((request, response) => {
  response.status(404).sendFile(
    path.join(publicDir, "404.html"),
    (error) => {
      if (error && !response.headersSent) {
        response.status(404).send("Page not found.");
      }
    }
  );
});

app.use((error, request, response, next) => {
  if (response.headersSent) {
    next(error);
    return;
  }

  if (error.type === "entity.too.large") {
    response.status(413).json({
      message: "Request body is too large.",
    });
    return;
  }

  if (
    error instanceof SyntaxError &&
    Object.prototype.hasOwnProperty.call(error, "body")
  ) {
    response.status(400).json({
      message: "Please send valid JSON.",
    });
    return;
  }

  console.error("Request failed:", error);

  response.status(500).json({
    message: "Something went wrong. Please try again.",
  });
});

if (process.env.MONGODB_URI) {
  mongoose
    .connect(process.env.MONGODB_URI)
    .then(() => console.log("Connected to MongoDB."))
    .catch((error) =>
      console.error("MongoDB connection failed:", error.message)
    );
} else {
  console.warn(
    "MONGODB_URI is not configured; contact submissions will use local storage."
  );
}

app.listen(port, () => {
  console.log(`Portfolio is running at http://localhost:${port}`);
});
