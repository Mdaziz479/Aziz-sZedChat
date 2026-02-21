import mongoose from "mongoose";

const userDataSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    metadata: {
      type: Object,
      default: {},
    },
    ip: {
      type: String,
      default: "",
    },
    route: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

const UserData = mongoose.model("UserData", userDataSchema);

export default UserData;
