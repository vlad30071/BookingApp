const errorHandler = (err, req, res, next) => {
  console.error(err.stack);
  
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Произошла ошибка на сервере';
  
  const errorResponse = {
    success: false,
    status: statusCode,
    message: message
  };
  
  if (process.env.NODE_ENV === 'development') {
    errorResponse.stack = err.stack;
    errorResponse.details = err.details;
  }
  
  if (err.name === 'SequelizeValidationError') {
    errorResponse.message = 'Ошибка валидации данных';
    errorResponse.errors = err.errors.map(e => ({
      field: e.path,
      message: e.message
    }));
  }
  
  if (err.name === 'SequelizeUniqueConstraintError') {
    errorResponse.message = 'Нарушение уникальности данных';
    errorResponse.errors = err.errors.map(e => ({
      field: e.path,
      message: e.message
    }));
  }
  
  res.status(statusCode).json(errorResponse);
};

module.exports = errorHandler;