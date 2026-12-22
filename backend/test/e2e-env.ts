// Runs before each e2e file: the app validates its config at import time.
import 'dotenv/config';
import { TEST_ENV } from '../src/testing/test-config.js';

const testDb = process.env.TEST_DATABASE_URL;
Object.assign(process.env, TEST_ENV);
if (testDb) process.env.DATABASE_URL = testDb;
