const PocketBase = require('pocketbase');
const pb = new (PocketBase.default || PocketBase)('http://127.0.0.1:8090');

/**
 * Unified Setup Script for Exchange Application
 * Consolidates all previous fix and setup scripts.
 * 
 * This script:
 * 1. Authenticates as admin.
 * 2. Creates/Updates 'assets' and 'transactions' collections.
 * 3. Configures 'users' collection with proper rules and fields.
 */

async function setup() {
    try {
        const adminEmail = 'admin@exchange.local';
        const adminPassword = 'AdminPassword123!';

        console.log('Logging in as admin...');
        await pb.admins.authWithPassword(adminEmail, adminPassword);

        const collections = [
            {
                name: 'assets',
                type: 'base',
                fields: [
                    { name: 'user', type: 'relation', required: true, options: { collectionId: '_pb_users_auth_', maxSelect: 1 } },
                    { name: 'symbol', type: 'text', required: true },
                    { name: 'amount', type: 'number', required: true },
                ],
                listRule: 'user = @request.auth.id',
                viewRule: 'user = @request.auth.id',
                createRule: 'user = @request.auth.id',
                updateRule: 'user = @request.auth.id',
                deleteRule: 'user = @request.auth.id',
            },
            {
                name: 'transactions',
                type: 'base',
                fields: [
                    { name: 'user', type: 'relation', required: true, options: { collectionId: '_pb_users_auth_', maxSelect: 1 } },
                    { name: 'type', type: 'select', required: true, options: { values: ['buy', 'sell'] } },
                    { name: 'symbol', type: 'text', required: true },
                    { name: 'amount', type: 'number', required: true },
                    { name: 'rate', type: 'number', required: true },
                    { name: 'total', type: 'number', required: true },
                ],
                listRule: 'user = @request.auth.id',
                viewRule: 'user = @request.auth.id',
                createRule: 'user = @request.auth.id',
                updateRule: 'user = @request.auth.id',
                deleteRule: 'user = @request.auth.id',
            },
            {
                name: 'users',
                type: 'auth',
                fields: [
                    { name: 'name', type: 'text', required: false },
                    { name: 'avatar', type: 'file', options: { maxSelect: 1, maxSize: 5242880, mimeTypes: ['image/jpeg', 'image/png', 'image/svg+xml', 'image/gif', 'image/webp'] } },
                ],
                listRule: 'id = @request.auth.id',
                viewRule: 'id = @request.auth.id',
                createRule: '',
                updateRule: 'id = @request.auth.id',
                deleteRule: 'id = @request.auth.id',
            }
        ];

        for (const colData of collections) {
            try {
                console.log(`Checking collection '${colData.name}'...`);
                const col = await pb.collections.getOne(colData.name);
                console.log(`Updating collection '${colData.name}'...`);
                await pb.collections.update(col.id, colData);
                console.log(`✅ '${colData.name}' updated.`);
            } catch (err) {
                if (err.status === 404) {
                    console.log(`Creating collection '${colData.name}'...`);
                    await pb.collections.create(colData);
                    console.log(`✅ '${colData.name}' created.`);
                } else {
                    console.error(`❌ Error with '${colData.name}':`, err.message, err.data?.data);
                }
            }
        }

        console.log('\n🚀 Setup complete! Everything is configured correctly.');
    } catch (error) {
        console.error('❌ Root Error:', error.message);
        if (error.data) console.error('Details:', JSON.stringify(error.data, null, 2));
    }
}

setup();
