const PocketBase = require('pocketbase');

// Initialize PocketBase client
// PocketBase server runs on http://127.0.0.1:8090 by default
const pb = new PocketBase('http://127.0.0.1:8090');

async function main() {
    try {
        // Example: Get system health
        const health = await pb.health.check();
        console.log('PocketBase server health:', health);

        // Example: List all collections
        const collections = await pb.collections.getFullList();
        console.log('Available collections:', collections.map(c => c.name));

        // Add your code here to interact with PocketBase
        
    } catch (error) {
        console.error('Error connecting to PocketBase:', error);
        console.log('\n⚠️  Make sure PocketBase server is running!');
        console.log('Start it with: .\\pocketbase.exe serve');
    }
}

// Run the main function
main();
