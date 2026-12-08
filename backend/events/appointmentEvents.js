const EventEmitter = require('events');

class AppointmentEventEmitter extends EventEmitter {}

// Export a single shared instance across the application
module.exports = new AppointmentEventEmitter();
