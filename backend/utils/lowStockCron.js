const cron = require('node-cron');
const { checkAndNotifyLowStock } = require('./stockService');

let scheduledTask = null;
let isJobRunning = false;

/**
 * Starts the scheduled node-cron job to monitor inventory stock levels.
 * Defaults to every 15 minutes unless LOW_STOCK_CRON is provided.
 */
const startLowStockCronJob = () => {
  const cronExpression = process.env.LOW_STOCK_CRON || '*/15 * * * *';

  if (!cron.validate(cronExpression)) {
    console.error(`[Low-Stock Cron] Invalid cron expression "${cronExpression}". Job not started.`);
    return null;
  }

  if (scheduledTask) {
    return scheduledTask;
  }

  scheduledTask = cron.schedule(cronExpression, async () => {
    if (isJobRunning) {
      return;
    }

    isJobRunning = true;
    try {
      const result = await checkAndNotifyLowStock();
      if (result.alertedCount > 0) {
        console.log(
          `[Low-Stock Cron] Sent alert for ${result.alertedCount} low-stock item(s) to ${result.recipient}.`
        );
      }
    } catch (error) {
      console.error('[Low-Stock Cron] Error checking inventory:', error.message);
    } finally {
      isJobRunning = false;
    }
  });

  console.log(`[Low-Stock Cron] Scheduled with expression "${cronExpression}"`);
  return scheduledTask;
};

const stopLowStockCronJob = () => {
  if (scheduledTask) {
    scheduledTask.stop();
    scheduledTask = null;
  }
};

module.exports = {
  startLowStockCronJob,
  stopLowStockCronJob,
};
