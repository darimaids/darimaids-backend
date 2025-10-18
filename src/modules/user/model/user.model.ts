import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      validate: {
        validator: function (v: string) {
          return /^[a-zA-Z\s]{3,}$/.test(v);
        },
        message: "Please enter a valid full name without numbers or special characters",
      }
    },
    email: {
      type: String,
      required: true,
      unique: true,
      validate: {
        validator: function (v: string) {
          return /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(v);
        },
        message: "Please enter a valid email address",
      },
    },
    password: {
      type: String,
      required: true,
      validator: {
        validator: function (v: string) {
          return /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[a-zA-Z])(?=.*[^\w\d\s:])([^\s]){8,}$/.test(v);
        },
        message: "Please enter a valid password, at least 8 characters, 1 uppercase, 1 lowercase, 1 number, 1 special character",
      }
    },
    phoneNumber: {
      type: String,
      required: true,
      validate: {
        validator: function (v: string) {
          return /^\d{11}$/.test(v);
        },
        message: "Please enter a valid phone number",
      }
    },
    address: {
      type: String,
      required: true,
      validate: {
        validator: function (v: string) {
          return /^[a-zA-Z0-9\s,.'-]{3,}$/.test(v);
        },
        message: "Please enter a valid address",
      }
    },
    state: {
      type: String,
      validate: {
        validator: function (v: string) {
          return /^[a-zA-Z\s]{3,}$/.test(v);
        },
        message: "Please enter a valid state",
      }
    },
    province: {
      type: String,
      validate: {
        validator: function (v: string) {
          return /^[a-zA-Z\s]{3,}$/.test(v);
        },
        message: "Please enter a valid province",
      }
    },
    zipCode: {
      type: String,
      validate: {
        validator: function (v: string) {
          return /^\d{6}$/.test(v);
        },
        message: "Please enter a valid zip code",
      }
    },
    wallet: {
      type: Number,
      default: 0,
    },
    gender: {
      type: String
    },
    dateOfBirth: {
      type: String
    },
    workExperience: {
      type: Array,
    },
    image: {
      type: String,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    role: {
      type: String,
      enum: ["admin", "customer", "worker"],
      default: "customer",
    }
  },
{
  timestamps: true,
});

export default mongoose.model("User", UserSchema);