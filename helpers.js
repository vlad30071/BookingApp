const formatDate = (date) => {
  if (!(date instanceof Date)) {
    date = new Date(date);
  }
  return date.toLocaleString('ru-RU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const validateBookingTime = (startTime, endTime) => {
  const now = new Date();
  const start = new Date(startTime);
  const end = new Date(endTime);

  if (start >= end) {
    throw new Error('Время окончания должно быть позже времени начала');
  }

  if (start < now) {
    throw new Error('Нельзя создавать бронирование в прошлом');
  }

  const durationHours = (end - start) / (1000 * 60 * 60);
  if (durationHours > 24) {
    throw new Error('Максимальная продолжительность бронирования - 24 часа');
  }
};

module.exports = {
  formatDate,
  validateBookingTime
};