const EventEmitter = require('events');

/**
 * Central event bus for real-time order updates.
 * Drives the built-in SSE status stream and can be bridged directly to Socket.io.
 */
class RealtimeOrderBus extends EventEmitter {}

const orderBus = new RealtimeOrderBus();
orderBus.setMaxListeners(100);

const ORDER_EVENTS = Object.freeze({
  CREATED: 'order:created',
  STATUS_UPDATED: 'order:statusUpdated',
});

const emitOrderCreated = (order) => {
  const payload = {
    orderId: order._id.toString(),
    orderNumber: order.orderNumber,
    userId: order.user.toString(),
    status: order.status,
    totalAmount: order.pricing?.totalAmount,
    createdAt: order.createdAt,
  };
  orderBus.emit(ORDER_EVENTS.CREATED, payload);
};

const emitOrderStatusUpdated = (order) => {
  const payload = {
    orderId: order._id.toString(),
    orderNumber: order.orderNumber,
    userId: order.user.toString(),
    status: order.status,
    statusHistory: order.statusHistory,
    paymentStatus: order.payment?.status,
    cancellationStatus: order.cancellation?.status,
    updatedAt: order.updatedAt,
  };
  orderBus.emit(ORDER_EVENTS.STATUS_UPDATED, payload);
};

/**
 * Optional helper if Socket.io is mounted onto the HTTP server later.
 * @param {import('socket.io').Server} io
 */
const attachSocketIO = (io) => {
  if (!io) return;

  orderBus.on(ORDER_EVENTS.CREATED, (payload) => {
    io.to('admins').emit(ORDER_EVENTS.CREATED, payload);
    io.to(`user:${payload.userId}`).emit(ORDER_EVENTS.CREATED, payload);
  });

  orderBus.on(ORDER_EVENTS.STATUS_UPDATED, (payload) => {
    io.to('admins').emit(ORDER_EVENTS.STATUS_UPDATED, payload);
    io.to(`user:${payload.userId}`).emit(ORDER_EVENTS.STATUS_UPDATED, payload);
    io.to(`order:${payload.orderId}`).emit(ORDER_EVENTS.STATUS_UPDATED, payload);
  });
};

module.exports = {
  orderBus,
  ORDER_EVENTS,
  emitOrderCreated,
  emitOrderStatusUpdated,
  attachSocketIO,
};
