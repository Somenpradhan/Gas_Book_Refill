import app from './app.js';
import { env } from './config/env.js';

app.listen(env.port, () => {
  console.log(`VanguardLPG API running at http://localhost:${env.port}/api/v1`);
});