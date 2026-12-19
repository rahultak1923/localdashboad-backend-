const Task = require('../models/Task');

// 1. Get All Tasks (Optional query filters: ?date=YYYY-MM-DD&client=...&status=...&postingStage=...)
exports.getTasks = async (req, res) => {
  try {
    const query = {};
    const { date, client, status, postingStage } = req.query;

    if (date) {
      query.createdDate = String(date).trim();
    }
    if (client && client !== 'ALL') {
      query.clientName = String(client).trim();
    }
    if (status && status !== 'ALL') {
      query.status = String(status).trim();
    }
    if (postingStage && postingStage !== 'ALL') {
      query.postingStage = String(postingStage).trim();
    }

    const tasks = await Task.find(query).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 2. Get Single Task by ID
exports.getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 3. Create Task (Admin & Employee dono)
exports.createTask = async (req, res) => {
  try {
    const {
      clientName,
      title,
      description,
      priority,
      dueDate,
      createdDate,
      assignedToName,
      assignedToEmail,
      assignedToRole,
      createdByName,
      createdByEmail,
    } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({ message: 'Task title is required' });
    }

    const actorName = createdByName || req.user?.name || 'User';
    const actorEmail = createdByEmail || req.user?.email || '';

    const task = new Task({
      clientName: (clientName || '').trim() || 'General Client',
      title: String(title).trim(),
      description: (description || '').trim(),
      priority: priority || 'Medium',
      dueDate: dueDate || '',
      createdDate: createdDate || new Date().toISOString().slice(0, 10),
      status: 'assigned',
      postingStage: 'assigned',
      assignedToName: (assignedToName || '').trim() || actorName,
      assignedToEmail: (assignedToEmail || '').trim().toLowerCase(),
      assignedToRole: (assignedToRole || '').trim() || 'Employee',
      createdByName: actorName,
      createdByEmail: String(actorEmail).trim().toLowerCase(),
    });
editReasons: Array.isArray(req.body.editReasons)
  ? req.body.editReasons.slice(0, 5)
  : [],
    await task.save();
    res.status(201).json({ message: 'Task created successfully', task });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 4. Update Task (Edit details, move status/postingStage, track mover/poster)
exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const {
      clientName,
      title,
      description,
      priority,
      dueDate,
      status,
      postingStage,
      assignedToName,
      assignedToEmail,
      assignedToRole,
      movedByName,
      movedByEmail,
      movedByRole,
      movedAt,
      postedByName,
      postedByEmail,
      postedByRole,
      postedAt,
    } = req.body;

    if (clientName !== undefined) task.clientName = String(clientName).trim() || 'General Client';
    if (title !== undefined) task.title = String(title).trim();
    if (description !== undefined) task.description = String(description).trim();
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (assignedToName !== undefined) task.assignedToName = String(assignedToName).trim();
    if (assignedToEmail !== undefined) task.assignedToEmail = String(assignedToEmail).trim().toLowerCase();
    if (assignedToRole !== undefined) task.assignedToRole = String(assignedToRole).trim();

    if (status !== undefined) {
      task.status = status;
      if (status === 'done' && postingStage === undefined && task.postingStage !== 'posting') {
        task.postingStage = 'received';
      } else if (status !== 'done' && postingStage === undefined) {
        task.postingStage = 'assigned';
      }
    }

    if (postingStage !== undefined) {
      task.postingStage = postingStage;
    }

    if (movedByName !== undefined) task.movedByName = movedByName;
    if (movedByEmail !== undefined) task.movedByEmail = movedByEmail;
    if (movedByRole !== undefined) task.movedByRole = movedByRole;
    if (movedAt !== undefined) task.movedAt = movedAt;

    if (postedByName !== undefined) task.postedByName = postedByName;
    if (postedByEmail !== undefined) task.postedByEmail = postedByEmail;
    if (postedByRole !== undefined) task.postedByRole = postedByRole;
    if (postedAt !== undefined) task.postedAt = postedAt;

    if (req.body.editReasons !== undefined) {
  task.editReasons = Array.isArray(req.body.editReasons)
    ? req.body.editReasons.slice(0, 5)
    : [];
}

    await task.save();
    res.json({ message: 'Task updated successfully', task });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 5. Delete Task
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};