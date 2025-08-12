require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');
const cookieParser = require('cookie-parser');
const xss = require('xss-clean');
const sequelize = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const resourceRoutes = require('./routes/resourceRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const flash = require('connect-flash');
const { User } = require('./models/associations');
const errorHandler = require('./middlewares/errorHandler');
const setupSwagger = require('./swagger');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(xss());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
app.use(limiter);

app.use(cookieParser());
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000
  }
}));

app.use(flash());

sequelize.authenticate()
  .then(() => console.log('Подключение к базе данных успешно'))
  .catch(err => console.error('Ошибка подключения к базе данных:', err));

sequelize.sync({ alter: true })
  .then(() => console.log('Модели синхронизированы'))
  .catch(err => console.error('Ошибка синхронизации моделей:', err));

app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.use((req, res, next) => {
  res.locals.user = req.user;
  res.locals.messages = {
    success: req.flash('success'),
    error: req.flash('error')
  };
  next();
});

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

setupSwagger(app);

app.use('/', authRoutes);
app.use('/resources', resourceRoutes);
app.use('/bookings', bookingRoutes);

app.get('/', (req, res) => {
  res.render('index');
});

app.use((req, res, next) => {
  const error = new Error('Не найдено');
  error.statusCode = 404;
  next(error);
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Сервер запущен на порту ${PORT}`);
});