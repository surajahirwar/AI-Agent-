import mongoose, { Schema, models, model } from "mongoose";

export type TodoDocument = {
  _id: mongoose.Types.ObjectId;
  title: string;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
};

const TodoSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Lets MongoDB search titles without scanning 10M documents
TodoSchema.index({ title: "text" });

export const Todo = models.Todo || model("Todo", TodoSchema);
