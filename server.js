const express = require('express');
const app = express();
app.use(express.json());

const PORT = 3000;

// Sample seats: 1 to 10
let seats = Array.from({ length: 10 }, (_, i) => ({ id: i + 1, booked: false, lockedBy: null }));

// Simple seat locks map
let seatLocks = {}; // seatId -> timeout object

// View all seats
app.get('/seats', (req, res) => {
  res.json(seats);
});

// Lock a seat for 5 seconds before booking
app.post('/lock/:id', (req, res) => {
  const seatId = parseInt(req.params.id);
  const seat = seats.find(s => s.id === seatId);
  if (!seat) return res.status(404).json({ message: 'Seat not found' });
  if (seat.booked) return res.status(400).json({ message: 'Seat already booked' });
  if (seat.lockedBy) return res.status(400).json({ message: 'Seat currently locked' });

  const user = req.body.user || 'anonymous';
  seat.lockedBy = user;

  // Auto-unlock after 5 seconds if not booked
  seatLocks[seatId] = setTimeout(() => {
    seat.lockedBy = null;
    delete seatLocks[seatId];
  }, 5000);

  res.json({ message: `Seat ${seatId} locked for user ${user}` });
});

// Book a seat
app.post('/book/:id', (req, res) => {
  const seatId = parseInt(req.params.id);
  const seat = seats.find(s => s.id === seatId);
  if (!seat) return res.status(404).json({ message: 'Seat not found' });
  if (seat.booked) return res.status(400).json({ message: 'Seat already booked' });
  const user = req.body.user || 'anonymous';
  if (seat.lockedBy && seat.lockedBy !== user) return res.status(400).json({ message: 'Seat locked by another user' });

  seat.booked = true;
  seat.lockedBy = null;
  if (seatLocks[seatId]) {
    clearTimeout(seatLocks[seatId]);
    delete seatLocks[seatId];
  }

  res.json({ message: `Seat ${seatId} successfully booked by ${user}` });
});

// Cancel a booking
app.post('/cancel/:id', (req, res) => {
  const seatId = parseInt(req.params.id);
  const seat = seats.find(s => s.id === seatId);
  if (!seat) return res.status(404).json({ message: 'Seat not found' });
  if (!seat.booked) return res.status(400).json({ message: 'Seat not booked' });

  seat.booked = false;
  res.json({ message: `Seat ${seatId} booking cancelled` });
});

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
