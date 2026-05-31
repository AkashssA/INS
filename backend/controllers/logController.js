const DocumentLog = require('../models/DocumentLog');

exports.getHistory = async (req, res) => {
  try {
    const logs = await DocumentLog.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.clearHistory = async (req, res) => {
  try {
    await DocumentLog.deleteMany({ userId: req.user.id });
    res.json({ message: 'History cleared successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error while clearing history' });
  }
};

exports.deleteLogEntry = async (req, res) => {
  try {
    const deletedLog = await DocumentLog.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!deletedLog) {
      return res.status(404).json({ message: 'Log entry not found' });
    }
    res.json({ message: 'Log entry deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error while deleting log entry' });
  }
};

exports.getPerformance = async (req, res) => {
  try {
    const logs = await DocumentLog.find({ userId: req.user.id });
    
    let signTime = 0, signCount = 0;
    let verifyTime = 0, verifyCount = 0;
    
    // For chart data we could also return individual events
    const chartData = logs.filter(l => l.executionTimeMs != null).map((log, index) => ({
      name: `Op ${index + 1}`,
      action: log.action,
      time: log.executionTimeMs
    }));

    logs.forEach(log => {
      if (log.action === 'SIGNED' && log.executionTimeMs != null) {
        signTime += log.executionTimeMs;
        signCount++;
      } else if (log.action === 'VERIFIED' && log.executionTimeMs != null) {
        verifyTime += log.executionTimeMs;
        verifyCount++;
      }
    });

    res.json({
      averageSignTimeMs: signCount ? signTime / signCount : 0,
      averageVerifyTimeMs: verifyCount ? verifyTime / verifyCount : 0,
      totalLogs: logs.length,
      chartData
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
