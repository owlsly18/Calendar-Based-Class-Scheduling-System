import 'dotenv/config';
import mongoose from 'mongoose';
import { Instructor } from '../models/Instructor.model';
import { Room } from '../models/Room.model';
import { ClassSchedule } from '../models/ClassSchedule.model';
import { logger } from '../config/logger';

const MONGODB_URI = process.env.MONGODB_URI as string;

const seedInstructors = [
  { name: 'Dr. Sarah Johnson', email: 'sarah.johnson@school.com', phone: '+1-555-0101', specialization: 'Mathematics', bio: 'PhD in Mathematics with 10 years of teaching experience.', isActive: true },
  { name: 'Prof. Michael Chen', email: 'michael.chen@school.com', phone: '+1-555-0102', specialization: 'Physics', bio: 'Expert in quantum mechanics and applied physics.', isActive: true },
  { name: 'Ms. Emily Rodriguez', email: 'emily.rodriguez@school.com', phone: '+1-555-0103', specialization: 'English Literature', bio: 'Published author and experienced writing coach.', isActive: true },
  { name: 'Mr. David Kim', email: 'david.kim@school.com', phone: '+1-555-0104', specialization: 'Computer Science', bio: 'Software engineer turned educator with industry experience.', isActive: true },
  { name: 'Dr. Priya Patel', email: 'priya.patel@school.com', phone: '+1-555-0105', specialization: 'Chemistry', bio: 'Research chemist with passion for teaching.', isActive: true },
];

const seedRooms = [
  { name: 'Room A101', capacity: 30, location: 'Block A, Floor 1', facilities: ['Projector', 'Whiteboard', 'AC'], isActive: true },
  { name: 'Room B202', capacity: 25, location: 'Block B, Floor 2', facilities: ['Smart Board', 'AC', 'Computer Lab'], isActive: true },
  { name: 'Lab C301', capacity: 20, location: 'Block C, Floor 3', facilities: ['Lab Equipment', 'Safety Gear', 'Projector'], isActive: true },
  { name: 'Auditorium D', capacity: 100, location: 'Block D, Ground Floor', facilities: ['Stage', 'Mic', 'Projector', 'AC'], isActive: true },
  { name: 'Room E105', capacity: 35, location: 'Block E, Floor 1', facilities: ['Whiteboard', 'AC'], isActive: true },
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    logger.info('Connected to MongoDB for seeding');
    await Promise.all([Instructor.deleteMany({}), Room.deleteMany({}), ClassSchedule.deleteMany({})]);
    logger.info('Cleared existing data');
    const instructors = await Instructor.insertMany(seedInstructors);
    const rooms = await Room.insertMany(seedRooms);
    logger.info('Created ' + instructors.length + ' instructors and ' + rooms.length + ' rooms');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const getDate = (daysOffset: number) => { const d = new Date(today); d.setDate(d.getDate() + daysOffset); return d; };
    const schedules = [
      { title: 'Advanced Mathematics', description: 'Calculus and linear algebra for advanced students', instructor: instructors[0]._id, room: rooms[0]._id, recurrenceRule: { type: 'weekly', weekDays: ['monday', 'wednesday', 'friday'], timeSlots: [{ startTime: '09:00', endTime: '10:30' }], startDate: getDate(0), endDate: getDate(90) }, color: '#3b82f6', isActive: true },
      { title: 'Physics Lab', description: 'Hands-on physics experiments', instructor: instructors[1]._id, room: rooms[2]._id, recurrenceRule: { type: 'weekly', weekDays: ['tuesday', 'thursday'], timeSlots: [{ startTime: '14:00', endTime: '16:00' }], startDate: getDate(0), endDate: getDate(90) }, color: '#8b5cf6', isActive: true },
      { title: 'English Writing Workshop', description: 'Improve academic and creative writing skills', instructor: instructors[2]._id, room: rooms[1]._id, recurrenceRule: { type: 'daily', interval: 1, timeSlots: [{ startTime: '10:00', endTime: '11:00' }, { startTime: '15:00', endTime: '16:00' }], startDate: getDate(0), endDate: getDate(30) }, color: '#10b981', isActive: true },
      { title: 'Introduction to Programming', description: 'Learn Python and basic algorithms', instructor: instructors[3]._id, room: rooms[1]._id, recurrenceRule: { type: 'monthly', monthDays: [5, 15, 25], timeSlots: [{ startTime: '11:00', endTime: '13:00' }], startDate: getDate(0), endDate: getDate(180) }, color: '#f59e0b', isActive: true },
      { title: 'Chemistry Seminar', description: 'Special one-time chemistry seminar', instructor: instructors[4]._id, room: rooms[3]._id, recurrenceRule: { type: 'none', timeSlots: [{ startTime: '13:00', endTime: '17:00' }], startDate: getDate(7) }, color: '#ef4444', isActive: true },
    ];
    await ClassSchedule.insertMany(schedules);
    logger.info('Created ' + schedules.length + ' class schedules');
    logger.info('Seeding completed successfully!');
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    logger.error('Seeding failed: ' + error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

seed();
