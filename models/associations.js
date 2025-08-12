const User = require('./userModel');
const Resource = require('./resourceModel');
const Booking = require('./bookingModel');

User.hasMany(Booking, {
  foreignKey: 'userId',
  as: 'bookings' 
});

Booking.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user' 
});

Resource.hasMany(Booking, {
  foreignKey: 'resourceId',
  as: 'bookings' 
});

Booking.belongsTo(Resource, {
  foreignKey: 'resourceId',
  as: 'resource' 
});

module.exports = {
  User,
  Resource,
  Booking
};