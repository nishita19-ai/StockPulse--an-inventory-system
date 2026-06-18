import pytest
import uuid

def test_list_inventory(client):
    # Create product which creates inventory
    prod = client.post("/api/products", json={
        "name": "Widget A",
        "sku": "WID-A",
        "price": 10.00,
        "initial_quantity": 20,
        "low_stock_threshold": 5
    }).json()["data"]
    
    response = client.get("/api/inventory")
    assert response.status_code == 200
    data = response.json()["data"]
    assert len(data) == 1
    assert data[0]["product_id"] == prod["id"]
    assert data[0]["quantity"] == 20

def test_adjust_inventory_success(client):
    prod = client.post("/api/products", json={
        "name": "Widget A",
        "sku": "WID-A",
        "price": 10.00,
        "initial_quantity": 20,
        "low_stock_threshold": 5
    }).json()["data"]
    
    # Adjust stock to 8
    adjust_res = client.patch(f"/api/inventory/{prod['id']}", json={"quantity": 8})
    assert adjust_res.status_code == 200
    assert adjust_res.json()["data"]["quantity"] == 8
    
    # Confirm updated quantity
    get_res = client.get(f"/api/products/{prod['id']}").json()["data"]
    assert get_res["quantity"] == 8

def test_adjust_inventory_nonexistent(client):
    response = client.patch(f"/api/inventory/{uuid.uuid4()}", json={"quantity": 10})
    assert response.status_code == 404

def test_list_low_stock(client):
    # Create low stock product (qty 2 <= threshold 5)
    client.post("/api/products", json={
        "name": "Low Stock Widget",
        "sku": "WID-LOW",
        "price": 5.00,
        "initial_quantity": 2,
        "low_stock_threshold": 5
    })
    
    # Create high stock product (qty 50 > threshold 5)
    client.post("/api/products", json={
        "name": "High Stock Widget",
        "sku": "WID-HIGH",
        "price": 5.00,
        "initial_quantity": 50,
        "low_stock_threshold": 5
    })
    
    response = client.get("/api/inventory/low-stock")
    assert response.status_code == 200
    data = response.json()["data"]
    assert len(data) == 1
    assert data[0]["sku"] == "WID-LOW"
