const { Resource } = require('../models/associations');

exports.getAllResources = async (req, res) => {
  try {
    const resources = await Resource.findAll();
    res.render('resources', {
      resources,
      user: req.user,
      messages: {
        success: req.flash('success'),
        error: req.flash('error')
      }
    });
  } catch (error) {
    console.error('Ошибка при загрузке ресурсов:', error);
    req.flash('error', 'Ошибка при загрузке ресурсов');
    res.redirect('/');
  }
};

exports.showAddForm = (req, res) => {
  res.render('add-resource', {
    user: req.user,
    resourceTypes: [
      { value: 'conference_room', label: 'Конференц-зал' },
      { value: 'equipment', label: 'Оборудование' },
      { value: 'vehicle', label: 'Транспорт' },
      { value: 'other', label: 'Другое' }
    ]
  });
};

exports.createResource = async (req, res) => {
  try {
    const { name, type, description, capacity } = req.body;
    
    await Resource.create({
      name,
      type,
      description: description || null,
      capacity: capacity || null
    });

    req.flash('success', 'Ресурс успешно добавлен!');
    res.redirect('/resources');
  } catch (error) {
    console.error('Ошибка при создании ресурса:', error);
    req.flash('error', 'Ошибка при создании ресурса');
    res.redirect('/resources/add');
  }
};

exports.updateResource = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, type, capacity } = req.body;

    if (!name || !type) {
      req.flash('error', 'Название и тип обязательны');
      return res.redirect(`/resources/${id}/edit`);
    }

    const [updatedCount] = await Resource.update(
      {
        name,
        description: description || null,
        type,
        capacity: capacity || null
      },
      { 
        where: { id },
        returning: true 
      }
    );

    if (updatedCount === 0) {
      req.flash('error', 'Ресурс не найден');
      return res.redirect('/resources');
    }

    req.flash('success', 'Ресурс успешно обновлен');
    res.redirect('/resources');
  } catch (error) {
    console.error('Ошибка при обновлении ресурса:', error);
    req.flash('error', 'Ошибка сервера при обновлении');
    res.redirect(`/resources/${req.params.id}/edit`);
  }
};

exports.deleteResource = async (req, res) => {
  try {
    const { id } = req.params;
    
    const hasBookings = await Booking.count({ where: { resourceId: id } });
    
    if (hasBookings > 0) {
      req.flash('error', 'Нельзя удалить ресурс с активными бронированиями');
      return res.redirect('/resources');
    }

    const deletedCount = await Resource.destroy({ where: { id } });

    if (deletedCount === 0) {
      req.flash('error', 'Ресурс не найден');
    } else {
      req.flash('success', 'Ресурс удален');
    }
    
    res.redirect('/resources');
  } catch (error) {
    console.error('Ошибка при удалении ресурса:', error);
    req.flash('error', 'Ошибка сервера при удалении');
    res.redirect('/resources');
  }
};

exports.showEditForm = async (req, res) => {
  try {
    const resource = await Resource.findByPk(req.params.id);
    if (!resource) {
      req.flash('error', 'Ресурс не найден');
      return res.redirect('/resources');
    }
    
    res.render('edit-resource', { 
      resource,
      user: req.user,
      messages: {
        error: req.flash('error')
      }
    });
  } catch (error) {
    console.error('Ошибка при загрузке формы:', error);
    req.flash('error', 'Ошибка сервера');
    res.redirect('/resources');
  }
};