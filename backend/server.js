require('dotenv').config();
const connectDB = require('./config/database');
const app = require('./app');

const startServer = async () => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required. Set it in backend/.env.');
  }
  await connectDB();
  const port = Number(process.env.PORT || 5000);
  app.listen(port, () => console.log(`Server running on port ${port}`));
};

startServer().catch((error) => {
  console.error(`Server failed to start: ${error.message}`);
  process.exitCode = 1;
});
