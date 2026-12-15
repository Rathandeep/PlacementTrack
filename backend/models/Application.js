
import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, "Company name is required"],
      trim: true
    },

    role: {
      type: String,
      required: [true, "Job role is required"],
      trim: true
    },

    location: {
      type: String,
      default: "Not specified",
      trim: true
    },

    package: {
      type: Number,
      min: [0, "Package cannot be negative"]
    },

    status: {
      type: String,
      enum: [
        "Applied",
        "Assessment",
        "Interview",
        "Selected",
        "Rejected"
      ],
      default: "Applied"
    },

    appliedDate: {
      type: Date,
      default: Date.now
    },

  deadline: {
  type: Date,
  default: null
},
    notes: {
      type: String,
      trim: true,
      maxlength: 500
    }
  },
  {
    timestamps: true
  }
);

const Application = mongoose.model(
  "Application",
  applicationSchema
);

export default Application;
