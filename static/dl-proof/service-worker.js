// Update existing proof registrations only. Let open proof tabs close before activation.
const scope = '/ez-chars/dl-proof/';
if (self.registration.scope === new URL(scope, self.location.origin).href) {
	self.addEventListener('activate', (event) => {
		event.waitUntil(retireProof());
	});
}

async function retireProof() {
	const prefix = 'ez-chars:' + scope;
	for (const name of await caches.keys()) {
		if (name === prefix + 'rules' || name.startsWith(prefix + 'app:')) {
			await caches.delete(name);
		}
	}
	await self.registration.unregister();
}
