"use strict";

// Temporary fixture for the handoff pull request label.
const QuoteHandoff = (() => {
  const databaseName = "automakequote";
  const storeName = "quote-files";
  const format = "quickscanx.quote-table";
  const lifetime = 24 * 60 * 60 * 1000;
  const maxFileSize = 5 * 1024 * 1024;
  const validId = /^[0-9a-f-]{36}$/i;

  function openDatabase() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(databaseName, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(storeName);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error("Hãy đóng tab cũ của AutoMakeQuote rồi thử lại."));
    });
  }

  async function useStore(mode, run) {
    const database = await openDatabase();
    try {
      return await new Promise((resolve, reject) => {
        const transaction = database.transaction(storeName, mode);
        const request = run(transaction.objectStore(storeName));
        transaction.oncomplete = () => resolve(request.result);
        transaction.onabort = () => reject(transaction.error ?? request.error);
      });
    } finally {
      database.close();
    }
  }

  function validate(payload) {
    const { columns, rows } = payload ?? {};
    const validCell = value => value === null || typeof value === "string" || Number.isFinite(value);
    if (payload?.format !== format || payload.version !== 1 ||
        typeof payload.title !== "string" || typeof payload.sourceName !== "string" ||
        !Array.isArray(columns) || !columns.length || columns.some(value => typeof value !== "string") ||
        !Array.isArray(rows) || !rows.length || rows.some(row =>
          !Array.isArray(row) || row.length !== columns.length || !row.every(validCell))) {
      throw new Error("File bàn giao QuickScanX không đúng định dạng.");
    }
    return payload;
  }

  async function create(result) {
    if (result.sample || !result.sourceName) throw new Error("Hãy bóc tách file bằng Gemini trước khi chuyển.");
    const payload = validate({
      format, version: 1,
      title: result.title, sourceName: result.sourceName,
      columns: result.columns, rows: result.rows,
    });
    const file = new File([JSON.stringify(payload)], "quickscanx-quote.json", { type: "application/json" });
    if (file.size > maxFileSize) throw new Error("File bàn giao vượt quá 5 MB. Hãy chia bảng thành các phần nhỏ.");
    const id = crypto.randomUUID();
    const now = Date.now();
    await useStore("readwrite", store => {
      const cursor = store.openCursor();
      cursor.onsuccess = () => {
        const entry = cursor.result;
        if (!entry) return;
        if (entry.key !== id && entry.value.expires <= now) entry.delete();
        entry.continue();
      };
      return store.add({ file, expires: now + lifetime }, id);
    });
    return id;
  }

  async function read(id) {
    if (!validId.test(id)) throw new Error("Mã file bàn giao không hợp lệ.");
    const entry = await useStore("readonly", store => store.get(id));
    if (!entry || entry.expires <= Date.now()) {
      throw new Error("File bàn giao đã được dùng, đã hết hạn hoặc nằm trong trình duyệt khác. Hãy chuyển lại từ QuickScanX.");
    }
    if (!(entry.file instanceof Blob) || entry.file.size > maxFileSize) {
      throw new Error("Không thể đọc file bàn giao QuickScanX.");
    }
    return validate(JSON.parse(await entry.file.text()));
  }

  async function remove(id) {
    await useStore("readwrite", store => store.delete(id));
  }

  return { create, read, remove };
})();
