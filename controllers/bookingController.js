const { Booking, User, Resource } = require('../models/associations');
const { Op } = require('sequelize');
const { formatDate, validateBookingTime } = require('../helpers');

async function getAllBookings(req, res) {
  try {
    const bookings = await Booking.findAll({
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name']
        },
        {
          model: Resource,
          as: 'resource',
          attributes: ['id', 'name']
        }
      ],
      order: [['start_time', 'ASC']]
    });

    const resources = await Resource.findAll();
    
    res.render('bookings', { 
      bookings, 
      resources,
      user: req.user,
      formatDate
    });
  } catch (error) {
    console.error('Ошибка при получении бронирований:', error);
    res.status(500).render('error', {
      message: 'Ошибка при загрузке бронирований',
      error: process.env.NODE_ENV === 'development' ? error : {}
    });
  }
}

async function createBooking(req, res) {
  try {
    const { resourceId, startTime, endTime, purpose } = req.body;
    const userId = req.user.id;

    if (!resourceId || !startTime || !endTime) {
      return res.status(400).json({ 
        message: 'Необходимо указать ресурс, время начала и окончания' 
      });
    }

    validateBookingTime(startTime, endTime);

    const conflictingBooking = await Booking.findOne({
      where: {
        resourceId,
        [Op.or]: [
          {
            start_time: { [Op.lt]: new Date(endTime) },
            end_time: { [Op.gt]: new Date(startTime) }
          }
        ]
      }
    });

    if (conflictingBooking) {
      return res.status(400).json({ 
        message: 'Выбранное время уже занято',
        conflicting: {
          id: conflictingBooking.id,
          start: formatDate(conflictingBooking.start_time),
          end: formatDate(conflictingBooking.end_time)
        }
      });
    }

    const booking = await Booking.create({
      userId,
      resourceId,
      start_time: new Date(startTime),
      end_time: new Date(endTime),
      purpose: purpose || 'Без описания'
    });

    res.status(201).json({
      message: 'Бронирование создано',
      booking: {
        ...booking.get({ plain: true }),
        start_time: formatDate(booking.start_time),
        end_time: formatDate(booking.end_time)
      }
    });
  } catch (error) {
    console.error('Ошибка при создании бронирования:', error);
    res.status(400).json({ 
      message: error.message || 'Ошибка при создании бронирования',
      details: process.env.NODE_ENV === 'development' ? error : undefined
    });
  }
}

async function deleteBooking(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    const booking = await Booking.findOne({ 
      where: { id },
      include: [{
        model: User,
        as: 'user',
        attributes: ['id']
      }]
    });

    if (!booking) {
      return res.status(404).json({ message: 'Бронирование не найдено' });
    }

    if (booking.user.id !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Недостаточно прав' });
    }

    await booking.destroy();
    res.json({ message: 'Бронирование удалено' });
  } catch (error) {
    console.error('Ошибка при удалении бронирования:', error);
    res.status(500).json({ 
      message: 'Ошибка сервера',
      details: process.env.NODE_ENV === 'development' ? error : undefined
    });
  }
}

async function getAvailableSlots(req, res) {
  try {
    const { resourceId, date } = req.query;
    
    if (!resourceId || !date) {
      return res.status(400).json({ message: 'Необходимо указать ресурс и дату' });
    }

    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);
    
    const bookings = await Booking.findAll({
      where: {
        resourceId,
        start_time: { [Op.between]: [dayStart, dayEnd] }
      },
      order: [['start_time', 'ASC']]
    });
    
    res.json(bookings.map(booking => ({
      ...booking.get({ plain: true }),
      start_time: formatDate(booking.start_time),
      end_time: formatDate(booking.end_time)
    })));
  } catch (error) {
    console.error(error);
    res.status(500).json({ 
      message: 'Ошибка сервера',
      details: process.env.NODE_ENV === 'development' ? error : undefined
    });
  }
}

module.exports = {
  getAllBookings,
  createBooking,
  deleteBooking,
  getAvailableSlots
};