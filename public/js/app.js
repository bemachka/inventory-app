const API_URL = '/api/products';
let bootstrapModal;

document.addEventListener('DOMContentLoaded', () => {
    bootstrapModal = new bootstrap.Modal(document.getElementById('productModal'));
    loadProducts();
    document.getElementById('productForm').addEventListener('submit', handleFormSubmit);
});

async function loadProducts() {
    try {
        const response = await fetch(API_URL);
        const products = await response.json();
        const tableBody = document.getElementById('inventoryTableBody');
        tableBody.innerHTML = '';

        if (products.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-4">No products in inventory.</td></tr>`;
            return;
        }

        products.forEach(p => {
            const stockBadge = p.quantity === 0 ? '<span class="badge bg-danger">Out of Stock</span>' : p.quantity < 5 ? `<span class="badge bg-warning text-dark">Low Stock (${p.quantity})</span>` : `<span class="badge bg-success">${p.quantity}</span>`;
            tableBody.innerHTML += `<tr><td><strong>${p.sku}</strong></td><td>${p.name}</td><td>$${p.price.toFixed(2)}</td><td>${stockBadge}</td><td><button class="btn btn-sm btn-outline-secondary me-1" onclick="editProduct('${p.id}')">Edit</button><button class="btn btn-sm btn-outline-danger" onclick="deleteProduct('${p.id}')">Delete</button></td></tr>`;
        });
    } catch (error) { showAlert('danger', 'Failed to load inventory.'); }
}

function prepareAddForm() {
    document.getElementById('modalTitle').innerText = 'Add New Product';
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = '';
}

async function handleFormSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('productId').value;
    const productData = {
        name: document.getElementById('pName').value.trim(),
        sku: document.getElementById('pSku').value.trim(),
        price: parseFloat(document.getElementById('pPrice').value),
        quantity: parseInt(document.getElementById('pQty').value),
        description: document.getElementById('pDesc').value.trim()
    };

    if (!productData.name || productData.sku.length < 3 || isNaN(productData.price) || productData.price <= 0 || isNaN(productData.quantity) || productData.quantity < 0) {
        showAlert('danger', 'Invalid input data.');
        return;
    }

    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_URL}/${id}` : API_URL;

    try {
        const response = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(productData) });
        const result = await response.json();
        if (response.ok) {
            showAlert('success', 'Success!');
            bootstrapModal.hide();
            loadProducts();
        } else { showAlert('danger', result.message); }
    } catch (error) { showAlert('danger', 'Server error.'); }
}

async function editProduct(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        const p = await response.json();
        document.getElementById('modalTitle').innerText = 'Edit Product';
        document.getElementById('productId').value = p.id;
        document.getElementById('pName').value = p.name;
        document.getElementById('pSku').value = p.sku;
        document.getElementById('pPrice').value = p.price;
        document.getElementById('pQty').value = p.quantity;
        document.getElementById('pDesc').value = p.description;
        bootstrapModal.show();
    } catch (error) { showAlert('danger', 'Error loading product details.'); }
}

async function deleteProduct(id) {
    if (!confirm('Delete this product?')) return;
    try {
        const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        if (response.ok) { showAlert('success', 'Deleted.'); loadProducts(); }
    } catch (error) { showAlert('danger', 'Delete failed.'); }
}

function showAlert(type, message) {
    const container = document.getElementById('alertContainer');
    container.innerHTML = `<div class="alert alert-${type} alert-dismissible fade show">${message}<button type="button" class="btn-close" data-bs-dismiss="alert"></button></div>`;
}