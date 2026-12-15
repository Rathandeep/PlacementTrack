
import mongoose from "mongoose";
import Application from "../models/Application.js";

const ALLOWED_FIELDS = [
  "company",
  "role",
  "location",
  "package",
  "status",
  "deadline",
  "notes"
];

const whitelistFields = (body) => {
  const payload = {};
  for (const field of ALLOWED_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      payload[field] = body[field];
    }
  }
  return payload;
};

// Get all applications
export const getApplications = async (req, res, next) => {
  try {
    const applications = await Application.find().sort({
      createdAt: -1
    });

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications
    });
  } catch (error) {
    next(error);
  }
};

// Create an application
export const createApplication = async (req, res, next) => {
  try {
    const application = await Application.create(whitelistFields(req.body));

    res.status(201).json({
      success: true,
      data: application
    });
  } catch (error) {
    next(error);
  }
};

// Update an application
export const updateApplication = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID"
      });
    }

    const application = await Application.findByIdAndUpdate(
      req.params.id,
      whitelistFields(req.body),
      {
        new: true,
        runValidators: true
      }
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found"
      });
    }

    res.status(200).json({
      success: true,
      data: application
    });
  } catch (error) {
    next(error);
  }
};

// Delete an application
export const deleteApplication = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID"
      });
    }

    const application = await Application.findByIdAndDelete(
      req.params.id
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Application deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};
