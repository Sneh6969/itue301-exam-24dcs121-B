const appointmentEvents = require('../events/appointmentEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

appointmentEvents.on('appointment-booked', async (payload) => {
  try {
    const { appointmentNo, doctorName, date, timeSlot } = payload || {};
    const formattedDate = date ? new Date(date).toISOString().split('T')[0] : 'N/A';

    console.log(
      `[REMINDER] start ${new Date().toISOString()} | Appointment: ${appointmentNo} | Doctor: ${doctorName} | Slot: ${formattedDate} ${timeSlot}`
    );

    // Simulate a 2-second asynchronous SMS reminder dispatch
    await delay(2000);

    console.log(
      `[REMINDER] done ${new Date().toISOString()} | SMS reminder sent for ${appointmentNo}`
    );
  } catch (err) {
    console.error(`[REMINDER] error ${new Date().toISOString()} |`, err.message);
  }
});
