import express from 'express';
import cors from 'cors';

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_request, response) => {
  response.json({
    ok: true,
    message: 'Backend is running',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api', (_request, response) => {
  response.json({ message: 'Stickerly API' });
});

app.listen(port, () => {
  console.log(`API server running on http://localhost:${port}`);
});
