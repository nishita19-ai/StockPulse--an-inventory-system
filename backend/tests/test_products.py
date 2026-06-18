import uuid

def test_list_products_empty(client):
    response = client.get("/api/products")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["data"] == []

def test_create_product(client):
    payload = {
        "name": "Test Product",
        "sku": "PROD-001",
        "description": "A great test product",
        "price": 19.99,
        "category": "Electronics",
        "initial_quantity": 50,
        "low_stock_threshold": 10
    }
    response = client.post("/api/products", json=payload)
    assert response.status_code == 201
    res_data = response.json()
    assert res_data["success"] is True
    product = res_data["data"]
    assert product["name"] == "Test Product"
    assert product["sku"] == "PROD-001"
    assert float(product["price"]) == 19.99
    assert product["quantity"] == 50
    assert product["low_stock_threshold"] == 10
    assert product["is_low_stock"] is False

def test_create_product_duplicate_sku(client):
    payload = {
        "name": "Test Product 1",
        "sku": "PROD-DUP",
        "price": 10.00,
        "initial_quantity": 5
    }
    # Create first product
    response = client.post("/api/products", json=payload)
    assert response.status_code == 201
    
    # Attempt to create second product with same SKU
    payload["name"] = "Test Product 2"
    response2 = client.post("/api/products", json=payload)
    assert response2.status_code == 400
    assert response2.json()["success"] is False
    assert "already exists" in response2.json()["message"]

def test_get_product_by_id(client):
    payload = {
        "name": "Single Product",
        "sku": "PROD-002",
        "price": 99.99,
        "initial_quantity": 5
    }
    create_res = client.post("/api/products", json=payload).json()
    product_id = create_res["data"]["id"]
    
    # Get existing
    get_res = client.get(f"/api/products/{product_id}")
    assert get_res.status_code == 200
    assert get_res.json()["data"]["name"] == "Single Product"
    
    # Get non-existent UUID
    random_uuid = str(uuid.uuid4())
    get_res_404 = client.get(f"/api/products/{random_uuid}")
    assert get_res_404.status_code == 404

def test_update_product(client):
    payload = {
        "name": "Old Name",
        "sku": "PROD-003",
        "price": 5.00,
        "initial_quantity": 5
    }
    create_res = client.post("/api/products", json=payload).json()
    product_id = create_res["data"]["id"]
    
    # Update fields
    update_payload = {
        "name": "New Name",
        "price": 7.50
    }
    update_res = client.put(f"/api/products/{product_id}", json=update_payload)
    assert update_res.status_code == 200
    assert update_res.json()["data"]["name"] == "New Name"
    assert float(update_res.json()["data"]["price"]) == 7.50
    
    # Verify name updated in list
    list_res = client.get("/api/products").json()
    assert list_res["data"][0]["name"] == "New Name"

def test_delete_product(client):
    payload = {
        "name": "Delete Me",
        "sku": "PROD-DEL",
        "price": 1.00,
        "initial_quantity": 1
    }
    create_res = client.post("/api/products", json=payload).json()
    product_id = create_res["data"]["id"]
    
    # Delete
    del_res = client.delete(f"/api/products/{product_id}")
    assert del_res.status_code == 200
    
    # Get deleted product should be 404
    get_res = client.get(f"/api/products/{product_id}")
    assert get_res.status_code == 404
