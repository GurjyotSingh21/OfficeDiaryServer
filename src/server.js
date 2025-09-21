import dotenv from "dotenv";
import app from "./app.js";  // ✅ Import app.js, yahi pe routes mounted hain
import attendanceRoutes from './attendance/routes/attendance.routes.js';
import taskRoutes from './tasks/routes/task.routes.js';
import settingsRoutes from './settings/routes/settings.routes.js';
import userRoutes from './users/routes/user.routes.js';
import express from 'express';
import authRoutes from './auth/routes/auth.routes.js';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';


dotenv.config();
app.use(express.json());
const PORT = process.env.PORT || 5000;
const swaggerDocument = YAML.load('./swagger.yaml');

app.use('/api/attendance', attendanceRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/users', userRoutes);
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use('/api/auth', authRoutes);
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
// import express from 'express';
// import cors from 'cors';
// import authRoutes from './auth/routes/auth.routes.js';

// const app = express();
// app.use(cors());
// app.use(express.json());

// app.use('/api/auth', authRoutes);

// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => {
//   console.log(`🚀 Server running on port ${PORT}`);
// });
