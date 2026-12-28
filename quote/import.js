"use strict";

function initQuoteImport({ alreadyAdded, addItems }) {
  const id = new URLSearchParams(location.search).get("import");
  if (!id) return;

  const dialog = document.querySelector("#import-review");
  const status = document.querySelector("#import-status");
  const reopen = document.querySelector("#review-import");
  const mapping = document.querySelector("#import-mapping");
  const body = document.querySelector("#import-rows");
  const message = document.querySelector("#import-message");
  const count = document.querySelector("#import-count");
  const selectAll = document.querySelector("#import-all");
  const confirmButton = document.querySelector("#import-confirm");
  const fields = [
    { key: "name", label: "Tên mặt hàng", headers: ["ten mat hang", "ten hang", "ten san pham", "mat hang", "san pham", "hang hoa", "ten hang hoa", "mo ta", "product", "item", "description"] },
    { key: "unit", label: "Đơn vị", headers: ["dvt", "don vi", "don vi tinh", "unit", "uom"] },
    { key: "qty", label: "Số lượng", headers: ["sl", "so luong", "qty", "quantity"] },
    { key: "price", label: "Đơn giá", headers: ["don gia", "don gia vnd", "don gia d", "gia", "gia ban", "unit price", "price"] },
  ];

  const fold = value => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/đ/g, "d").replace(/[^a-z0-9]+/g, " ").trim();

  function valid(field, value) {
    if (field === "name") return value.length > 0 && value.length <= 180;
    if (field === "unit") return value.length <= 24;
    if (field === "qty") return /^\d{1,9}([.,]\d{1,3})?$/.test(value) && Number(value.replace(",", ".")) > 0;
    return quotePrice(value) !== null;
  }

  function clearLink() {
    const url = new URL(location.href);
    url.searchParams.delete("import");
    history.replaceState(null, "", url);
    reopen.hidden = true;
  }

  async function setup() {
    if (alreadyAdded(id)) {
      clearLink();
      status.textContent = "Các mặt hàng từ file này đã được thêm.";
      return;
    }
    const { columns, rows, sourceName } = await QuoteHandoff.read(id);
    document.querySelector("#import-source").textContent = sourceName;
    const rowEntries = [];
    let saving = false;

    function updateSelection() {
      const selectedCount = rowEntries.filter(entry => entry.checkbox.checked).length;
      count.textContent = `${selectedCount}/${rows.length} dòng được chọn`;
      confirmButton.disabled = saving || selectedCount === 0;
      selectAll.checked = selectedCount === rows.length;
      selectAll.indeterminate = selectedCount > 0 && !selectAll.checked;
      message.textContent = "";
    }

    const selectors = fields.map(({ label, headers }, fieldIndex) => {
      const wrapper = document.createElement("label");
      const select = document.createElement("select");
      select.add(new Option("Không ghép cột", ""));
      columns.forEach((column, index) => select.add(new Option(column || `Cột ${index + 1}`, index)));
      const matches = columns.flatMap((column, index) => headers.includes(fold(column)) ? [index] : []);
      if (matches.length === 1) select.value = matches[0];
      select.addEventListener("change", () => {
        rowEntries.forEach((entry, index) => {
          const input = entry.inputs[fieldIndex];
          if (input.dataset.edited) return;
          setSourceValue(input, rows[index][select.value]);
          mark(input);
        });
        message.textContent = "";
      });
      wrapper.append(label, select);
      mapping.append(wrapper);
      return select;
    });

    function setSourceValue(input, value) {
      const field = input.dataset.field;
      const price = field === "price" ? quotePrice(value) : null;
      input.value = price === null ? String(value ?? "").trim() : String(price);
      input.toggleAttribute("data-invalid-source-price", field === "price" && typeof value === "number" && price === null);
      input.title = value == null ? "" : `Ô trong file: ${value}`;
      if (input.dataset.field === "qty" && typeof value === "string" && /^\d{1,3}[.,]\d{3}$/.test(value.trim())) {
        input.dataset.ambiguous = "true";
        input.title += " · Kiểm tra dấu phân cách và nhập lại số lượng.";
      } else {
        delete input.dataset.ambiguous;
      }
    }

    function mark(input) {
      const ok = !input.dataset.ambiguous && !input.hasAttribute("data-invalid-source-price") &&
        valid(input.dataset.field, input.value.trim());
      input.setAttribute("aria-invalid", String(!ok));
      return ok;
    }

    const evidence = columns.flatMap((column, index) =>
      ["ma hang", "ma san pham", "sku", "thanh tien", "tong tien", "line total"].includes(fold(column)) ? [index] : []);
    const fragment = document.createDocumentFragment();
    rows.forEach((row, index) => {
      const tr = document.createElement("tr");
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = true;
      checkbox.setAttribute("aria-label", `Chọn dòng ${index + 1}`);
      checkbox.addEventListener("change", updateSelection);
      const selectionCell = tr.insertCell();
      selectionCell.append(checkbox, ` ${index + 1}`);
      const inputs = fields.map(({ key, label }, fieldIndex) => {
        const input = document.createElement("input");
        input.dataset.field = key;
        setSourceValue(input, row[selectors[fieldIndex].value]);
        input.setAttribute("aria-label", `${label}, dòng ${index + 1}`);
        if (key === "qty" || key === "price") input.inputMode = key === "qty" ? "decimal" : "numeric";
        input.addEventListener("input", () => {
          input.dataset.edited = "true";
          delete input.dataset.ambiguous;
          input.removeAttribute("data-invalid-source-price");
          mark(input);
          message.textContent = "";
        });
        mark(input);
        tr.insertCell().append(input);
        return input;
      });
      const details = document.createElement("small");
      details.textContent = evidence.map(column => `${columns[column]}: ${row[column] ?? "—"}`).join(" · ");
      tr.insertCell().append(details);
      rowEntries.push({ checkbox, inputs });
      fragment.append(tr);
    });
    body.append(fragment);

    selectAll.addEventListener("change", () => {
      rowEntries.forEach(entry => { entry.checkbox.checked = selectAll.checked; });
      updateSelection();
    });
    reopen.addEventListener("click", () => dialog.showModal());
    document.querySelector("#import-later").addEventListener("click", () => dialog.close());

    confirmButton.addEventListener("click", async () => {
      if (saving) return;
      if (alreadyAdded(id)) {
        clearLink();
        dialog.close();
        status.textContent = "Các mặt hàng từ file này đã được thêm.";
        return;
      }
      const selectedRows = rowEntries.filter(entry => entry.checkbox.checked);
      if (!selectedRows.length) return;
      const invalid = selectedRows.flatMap(entry => entry.inputs).find(input => !mark(input));
      if (invalid) {
        message.textContent = invalid.dataset.ambiguous ? "Số lượng có dấu phân cách chưa rõ. Hãy đối chiếu nguồn và nhập lại." : "Hãy sửa ô được đánh dấu hoặc bỏ chọn dòng trước khi thêm.";
        invalid.focus();
        return;
      }
      const items = selectedRows.map(({ inputs }) => Object.fromEntries(inputs.map(input => [
        input.dataset.field, input.dataset.field === "price" ? String(quotePrice(input.value)) : input.value.trim(),
      ])));
      saving = true;
      confirmButton.disabled = true;
      const outcome = await addItems(items, id);
      if (outcome !== "saved") {
        saving = false;
        updateSelection();
        message.textContent = outcome === "conflict"
          ? "Bản nháp đã thay đổi ở tab khác. Chọn Duyệt sau, rồi Tải bản đã lưu để duyệt lại file."
          : "Chưa lưu được bản nháp. File vẫn có thể được duyệt lại.";
        return;
      }
      dialog.close();
      clearLink();
      status.textContent = `Đã thêm ${items.length} mặt hàng vào báo giá.`;
      try { await QuoteHandoff.remove(id); } catch { /* Rows and import ID are already saved. */ }
    });

    updateSelection();
    reopen.hidden = false;
    dialog.showModal();
  }

  setup().catch(error => { status.textContent = error.message || "Không thể mở file bàn giao."; });
}
