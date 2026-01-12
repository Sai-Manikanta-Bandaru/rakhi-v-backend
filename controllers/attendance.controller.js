const Attendance = require("../models/Attendance");
const Employee = require("../models/Employee");
const {
  getISTStartOfDay,
  format12Hour,
  calculateHours
} = require("../utils/dateUtils");

// Shared validation for attendance array payloads
const validateAttendanceEntries = (attendance) => {
  if (!attendance || !Array.isArray(attendance)) {
    return "Attendance must be an array";
  }

  for (let i = 0; i < attendance.length; i++) {
    const a = attendance[i];

    if (!a.employeeId) {
      return `Attendance[${i}]: employeeId is required`;
    }

    if (!a.startTime || !a.endTime) {
      return `Attendance[${i}]: startTime and endTime are required`;
    }

    const startTime = new Date(a.startTime);
    const endTime = new Date(a.endTime);

    if (isNaN(startTime.getTime())) {
      return `Attendance[${i}]: Invalid startTime format - ${a.startTime}`;
    }

    if (isNaN(endTime.getTime())) {
      return `Attendance[${i}]: Invalid endTime format - ${a.endTime}`;
    }

    if (endTime <= startTime) {
      return `Attendance[${i}]: End time must be after start time`;
    }
  }

  return null;
};

exports.createOrUpdateAttendance = async (req, res) => {
  try {
    const { date, isHoliday, holidayReason, attendance } = req.body;

    const day = getISTStartOfDay(date);

    if (isHoliday) {
      const record = await Attendance.findOneAndUpdate(
        { date: day },
        {
          date: day,
          isHoliday: true,
          holidayReason,
          attendance: []
        },
        { upsert: true, new: true }
      );
      return res.json(record);
    }

    const validationError = validateAttendanceEntries(attendance);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const record = await Attendance.findOneAndUpdate(
      { date: day },
      {
        $set: {
          date: day,
          isHoliday: false,
          holidayReason: null,
          attendance: attendance
        }
      },
      { upsert: true, new: true }
    );

    res.json(record);
  } catch (error) {
    console.error("Error in createOrUpdateAttendance:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.updateAttendanceByDate = async (req, res) => {
  try {
    const { date, isHoliday, holidayReason, attendance } = req.body;

    if (!date) {
      return res.status(400).json({ error: "date is required in body (YYYY-MM-DD)" });
    }

    const day = getISTStartOfDay(date);

    if (isHoliday) {
      const record = await Attendance.findOneAndUpdate(
        { date: day },
        {
          date: day,
          isHoliday: true,
          holidayReason,
          attendance: []
        },
        { upsert: true, new: true }
      );
      return res.json(record);
    }

    const validationError = validateAttendanceEntries(attendance);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const record = await Attendance.findOneAndUpdate(
      { date: day },
      {
        $set: {
          date: day,
          isHoliday: false,
          holidayReason: null,
          attendance
        }
      },
      { upsert: true, new: true }
    );

    res.json(record);
  } catch (error) {
    console.error("Error in updateAttendanceByDate:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.getMonthlyReport = async (req, res) => {
  try {
    const { month, year } = req.query;

    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59);

    const employees = await Employee.find({ isActive: true });
    const records = await Attendance.find({
      date: { $gte: start, $lte: end }
    }).populate("attendance.employeeId");

    const employeeSummary = {};
    employees.forEach(e => {
      const key = e._id.toString();
      employeeSummary[key] = {
        employeeId: e._id,
        name: e.name,
        workedDays: 0,
        totalHours: 0
      };
    });

    const dayWise = records.map(record => {
      const presentEntries = record.attendance
        .map(a => {
          const emp = a.employeeId;
          if (!emp || !emp._id || emp.isActive === false) return null;

          const key = emp._id.toString();
          const hours = calculateHours(a.startTime, a.endTime);
          if (employeeSummary[key]) {
            employeeSummary[key].workedDays += 1;
            employeeSummary[key].totalHours += hours;
          }

          return {
            employeeId: key,
            employee: emp.name,
            startTime: format12Hour(a.startTime),
            endTime: format12Hour(a.endTime),
            hours
          };
        })
        .filter(Boolean);

      const presentIds = new Set(presentEntries.map(p => p.employeeId));

      const absent = employees
        .filter(e => !presentIds.has(e._id.toString()))
        .map(e => e.name);

      return {
        date: record.date,
        isHoliday: record.isHoliday,
        holidayReason: record.holidayReason,
        present: presentEntries.map(({ employee, startTime, endTime, hours }) => ({
          employee,
          startTime,
          endTime,
          hours
        })),
        absent
      };
    });

    res.json({
      month,
      year,
      dayWise,
      employeeSummary: Object.values(employeeSummary)
    });
  } catch (error) {
    console.error("Error in getMonthlyReport:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.getAttendanceByDate = async (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ error: "date query parameter is required (YYYY-MM-DD)" });
    }

    const day = getISTStartOfDay(date);

    const record = await Attendance.findOne({ date: day }).populate("attendance.employeeId");
    if (!record) {
      return res.status(404).json({ error: "Attendance not found for the given date" });
    }

    res.json(record);
  } catch (error) {
    console.error("Error in getAttendanceByDate:", error);
    res.status(500).json({ error: error.message });
  }
};
