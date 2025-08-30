import {
  checkInService,
  checkOutService,
  workedHoursService
} from '../services/attendance.service.js';

export const checkIn = async (req, res) => {
  try {
    const userId = req.user.id;
    const record = await checkInService(userId);
    res.status(201).json({ message: 'Checked in', record });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const checkOut = async (req, res) => {
  try {
    const userId = req.user.id;
    const record = await checkOutService(userId);
    res.json({ message: 'Checked out', record });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const getWorkedHours = async (req, res) => {
  try {
    const userId = req.user.id;
    const { period } = req.query;
    const summary = await workedHoursService(userId, period);
    res.json({ summary });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
