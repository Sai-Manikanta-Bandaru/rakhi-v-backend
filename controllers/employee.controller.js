const Employee = require("../models/Employee");

exports.createEmployee = async (req, res) => {
  const employee = await Employee.create(req.body);
  res.status(201).json(employee);
};

exports.getEmployees = async (req, res) => {
  const employees = await Employee.find();
  res.json(employees);
};

exports.getEmployeeById = async (req, res) => {
  const employee = await Employee.findById(req.params.id);
  if (!employee) {
    return res.status(404).json({ message: "Employee not found" });
  }
  res.json(employee);
};

exports.deleteEmployee = async (req, res) => {
  const employee = await Employee.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true }
  );
  if (!employee) {
    return res.status(404).json({ message: "Employee not found" });
  }
  res.json({ message: "Employee deleted successfully", employee });
};

exports.toggleEmployeeStatus = async (req, res) => {
  const employee = await Employee.findById(req.params.id);
  if (!employee) {
    return res.status(404).json({ message: "Employee not found" });
  }
  
  employee.isActive = !employee.isActive;
  await employee.save();
  
  res.json({ 
    message: `Employee status toggled to ${employee.isActive ? 'active' : 'inactive'}`, 
    employee 
  });
};
