const appointmentEvents = require('../events/appointmentEvents');

appointmentEvents.on('appointment-booked', async (payload) => {
  try {
    const { appointmentNo, doctorName, date, timeSlot } = payload || {};
    console.log(
      `[REMINDER] start | ${new Date().toISOString()} | Appointment: ${appointmentNo} | Doctor: ${doctorName}`
    );

    // Simulate a 2-second SMS gateway delay
    await new Promise((resolve) => setTimeout(resolve, 2000));

    console.log(
      `[REMINDER] done  | ${new Date().toISOString()} | SMS sent for ${appointmentNo} (${date} at ${timeSlot})`
    );
  } catch (err) {
    console.error(`[REMINDER] error | ${new Date().toISOString()} |`, err.message);
  }
});
