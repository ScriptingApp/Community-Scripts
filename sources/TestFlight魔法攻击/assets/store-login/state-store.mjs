export async function openAMDStateStore(name = 'tf-browser-amd') {
  const database = await new Promise((resolve, reject) => {
    const request = indexedDB.open(name, 1);
    request.onupgradeneeded = () => request.result.createObjectStore('states');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  function run(mode, operation) {
    return new Promise((resolve, reject) => {
      const transaction = database.transaction('states', mode);
      const request = operation(transaction.objectStore('states'));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error || new Error('State storage aborted'));
    });
  }
  return {
    load: guid => run('readonly', store => store.get(guid)),
    save: state => run('readwrite', store => store.put(state, state.guid)),
    close: () => database.close(),
  };
}
