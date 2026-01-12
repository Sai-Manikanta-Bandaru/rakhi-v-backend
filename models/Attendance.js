const mongoose = require("mongoose");
const moment = require("moment-timezone");

const IST = "Asia/Kolkata";

const attendanceSchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: true,
      unique: true // one document per day
    },
    isHoliday: {
      type: Boolean,
      default: false
    },
    holidayReason: {
      type: String
    },
    attendance: [
      {
        employeeId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Employee",
          required: true
        },
        startTime: {
          type: Date,
          required: true
        },
        endTime: {
          type: Date,
          required: true
        }
      }
    ]
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual: dateLocal (YYYY-MM-DD in IST)
attendanceSchema.virtual("dateLocal").get(function () {
  if (!this.date) return null;
  return moment(this.date).tz(IST).format("YYYY-MM-DD");
});

module.exports = mongoose.model("Attendance", attendanceSchema);
