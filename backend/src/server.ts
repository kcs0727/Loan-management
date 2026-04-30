import { createApp } from './app';
import { connectDb } from './config/db';
import { env } from './config/env';

async function bootstrap(): Promise<void> {
  await connectDb();
  const app = createApp();

  app.listen(env.port, () => {
    console.log(`Backend listening on http://localhost:${env.port}`);
  });
}

bootstrap().catch((error) => {
  console.error(error);
  process.exit(1);
});
