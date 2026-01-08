console.log('Starting debug...');
try {
    await import('dotenv/config');
    console.log('dotenv loaded');
} catch (e) { console.error('dotenv failed', e); }

try {
    const express = await import('express');
    console.log('express loaded');
} catch (e) { console.error('express failed', e); }

try {
    const cors = await import('cors');
    console.log('cors loaded');
} catch (e) { console.error('cors failed', e); }

try {
    const PocketBase = await import('pocketbase');
    console.log('pocketbase loaded');
} catch (e) { console.error('pocketbase failed', e); }
