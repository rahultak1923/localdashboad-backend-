const SeoTask = require('../models/SeoTask');

const getTodayStr = () => new Date().toISOString().slice(0, 10);

const normalizeReasons = (reasons) => {
  if (!Array.isArray(reasons)) return [];
  return reasons
    .filter((item) => item && String(item.text || '').trim())
    .slice(0, 5)
    .map((item) => ({
      text: String(item.text).trim(),
      addedBy: String(item.addedBy || '').trim(),
      addedAt: String(item.addedAt || '').trim(),
    }));
};

// Ensure daily recurring SEO tasks exist for today's date
const ensureDailyRecurringTasks = async () => {
  const today = getTodayStr();

  const recurringTasks = await SeoTask.find({ isRecurringDaily: true });
  if (!recurringTasks.length) return;

  // Group recurring tasks by recurringGroupId (or fallback title + assignedToEmail)
  const templateMap = new Map();

  for (const item of recurringTasks) {
    const groupKey =
      item.recurringGroupId ||
      `${String(item.title).trim().toLowerCase()}__${String(item.assignedToEmail || item.assignedToName).trim().toLowerCase()}`;

    if (!templateMap.has(groupKey)) {
      templateMap.set(groupKey, item);
    }
  }

  for (const [groupKey, tpl] of templateMap.entries()) {
    const existingForToday = await SeoTask.findOne({
      assignedDate: today,
      $or: [
        { recurringGroupId: groupKey },
        {
          title: tpl.title,
          assignedToEmail: tpl.assignedToEmail || '',
          assignedToName: tpl.assignedToName,
        },
      ],
    });

    if (!existingForToday) {
      await SeoTask.create({
        clientName: tpl.clientName || 'General Client',
        title: tpl.title,
        description: tpl.description || '',
        editReasons: normalizeReasons(tpl.editReasons),
        priority: tpl.priority || 'Medium',
        assignedDate: today,
        dueDate: '',
        status: 'assigned',
        isRecurringDaily: true,
        recurringGroupId: groupKey,
        assignedToName: tpl.assignedToName,
        assignedToEmail: tpl.assignedToEmail || '',
        assignedToDepartment: tpl.assignedToDepartment || 'SEO',
        createdByName: tpl.createdByName || 'System Recurring',
        createdByEmail: tpl.createdByEmail || '',
      });
    }
  }
};

// 1. Get All SEO Tasks (auto-generates today's recurring tasks first)
exports.getSeoTasks = async (req, res) => {
  try {
    await ensureDailyRecurringTasks();

    const query = {};
    const { date, client, employee, status } = req.query;

    if (date) {
      query.assignedDate = String(date).trim();
    }
    if (client && client !== 'ALL') {
      query.clientName = String(client).trim();
    }
    if (employee && employee !== 'ALL') {
      query.assignedToEmail = String(employee).trim().toLowerCase();
    }
    if (status && status !== 'ALL') {
      query.status = String(status).trim();
    }

    const tasks = await SeoTask.find(query).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 2. Get Single SEO Task
exports.getSeoTaskById = async (req, res) => {
  try {
    const task = await SeoTask.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'SEO task not found' });
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 3. Create SEO Task
exports.createSeoTask = async (req, res) => {
  try {
    const {
      clientName,
      title,
      description,
      editReasons,
      priority,
      assignedDate,
      dueDate,
      isRecurringDaily,
      assignedToName,
      assignedToEmail,
      assignedToDepartment,
      createdByName,
      createdByEmail,
    } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({ message: 'SEO task title is required' });
    }

    const actorName = createdByName || req.user?.name || 'User';
    const actorEmail = createdByEmail || req.user?.email || '';
    const finalAssignedToName = (assignedToName || '').trim() || actorName;
    const finalAssignedToEmail = (assignedToEmail || '').trim().toLowerCase();
    const recurringFlag = Boolean(isRecurringDaily);
    const groupKey = recurringFlag
      ? `${String(title).trim().toLowerCase()}__${(finalAssignedToEmail || finalAssignedToName).toLowerCase()}`
      : '';

    const task = new SeoTask({
      clientName: (clientName || '').trim() || 'General Client',
      title: String(title).trim(),
      description: (description || '').trim(),
      editReasons: normalizeReasons(editReasons),
      priority: priority || 'Medium',
      assignedDate: assignedDate || getTodayStr(),
      dueDate: dueDate || '',
      status: 'assigned',
      isRecurringDaily: recurringFlag,
      recurringGroupId: groupKey,
      assignedToName: finalAssignedToName,
      assignedToEmail: finalAssignedToEmail,
      assignedToDepartment: (assignedToDepartment || '').trim() || 'SEO',
      createdByName: actorName,
      createdByEmail: String(actorEmail).trim().toLowerCase(),
    });

    await task.save();
    res.status(201).json({ message: 'SEO task created successfully', task });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 4. Update SEO Task
exports.updateSeoTask = async (req, res) => {
  try {
    const task = await SeoTask.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'SEO task not found' });

    const {
      clientName,
      title,
      description,
      editReasons,
      priority,
      assignedDate,
      dueDate,
      status,
      isRecurringDaily,
      assignedToName,
      assignedToEmail,
      assignedToDepartment,
      movedByName,
      movedByEmail,
      movedByRole,
      movedAt,
    } = req.body;

    if (clientName !== undefined) task.clientName = String(clientName).trim() || 'General Client';
    if (title !== undefined) task.title = String(title).trim();
    if (description !== undefined) task.description = String(description).trim();
    if (editReasons !== undefined) task.editReasons = normalizeReasons(editReasons);
    if (priority !== undefined) task.priority = priority;
    if (assignedDate !== undefined) task.assignedDate = assignedDate;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (status !== undefined) task.status = status;
    if (assignedToName !== undefined) task.assignedToName = String(assignedToName).trim();
    if (assignedToEmail !== undefined) task.assignedToEmail = String(assignedToEmail).trim().toLowerCase();
    if (assignedToDepartment !== undefined) task.assignedToDepartment = String(assignedToDepartment).trim();

    if (isRecurringDaily !== undefined) {
      task.isRecurringDaily = Boolean(isRecurringDaily);
      task.recurringGroupId = task.isRecurringDaily
        ? `${String(task.title).trim().toLowerCase()}__${(task.assignedToEmail || task.assignedToName).toLowerCase()}`
        : '';
    }

    if (movedByName !== undefined) task.movedByName = movedByName;
    if (movedByEmail !== undefined) task.movedByEmail = movedByEmail;
    if (movedByRole !== undefined) task.movedByRole = movedByRole;
    if (movedAt !== undefined) task.movedAt = movedAt;

    await task.save();
    res.json({ message: 'SEO task updated successfully', task });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 5. Delete SEO Task
exports.deleteSeoTask = async (req, res) => {
  try {
    const task = await SeoTask.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'SEO task not found' });

    await SeoTask.findByIdAndDelete(req.params.id);
    res.json({ message: 'SEO task deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};