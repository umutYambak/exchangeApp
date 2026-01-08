import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import PocketBase from 'pocketbase';

console.log('Imports successful');
const app = express();
const pb = new PocketBase('http://127.0.0.1:8090');
console.log('Instances created');
