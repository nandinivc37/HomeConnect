import time
import pytest
import httpx

BASE_URL = "http://127.0.0.1:8000"

@pytest.fixture(scope="module")
def client():
    with httpx.Client(base_url=BASE_URL, timeout=10.0) as c:
        yield c

# Test state to pass data between tests
test_state = {}

def test_health_check(client):
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_auth_registration(client):
    timestamp = int(time.time())
    tenant_email = f"tenant_{timestamp}@test.com"
    landlord_email = f"landlord_{timestamp}@test.com"
    
    test_state["tenant_email"] = tenant_email
    test_state["landlord_email"] = landlord_email
    test_state["password"] = "password123"

    # 1. Register Tenant
    tenant_payload = {
        "name": "Integration Test Tenant",
        "email": tenant_email,
        "phone": "9876543210",
        "profileImage": "https://api.dicebear.com/7.x/adventurer/svg?seed=tenant",
        "role": "tenant",
        "password": "password123"
    }
    response = client.post("/api/auth/register", json=tenant_payload)
    assert response.status_code == 201
    assert response.json()["email"] == tenant_email
    assert response.json()["role"] == "tenant"
    assert response.json()["isVerified"] is True  # Tenants start verified
    
    # 2. Register Landlord (starts unverified)
    landlord_payload = {
        "name": "Integration Test Landlord",
        "email": landlord_email,
        "phone": "9876543211",
        "profileImage": "https://api.dicebear.com/7.x/adventurer/svg?seed=landlord",
        "role": "landlord",
        "password": "password123"
    }
    response = client.post("/api/auth/register", json=landlord_payload)
    assert response.status_code == 201
    assert response.json()["email"] == landlord_email
    assert response.json()["role"] == "landlord"
    assert response.json()["isVerified"] is False  # Landlords start unverified

def test_auth_login(client):
    # 1. Login Tenant
    response = client.post("/api/auth/login", json={
        "email": test_state["tenant_email"],
        "password": test_state["password"]
    })
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    test_state["tenant_token"] = data["access_token"]
    test_state["tenant_id"] = data["user"]["id"]

    # 2. Login Landlord
    response = client.post("/api/auth/login", json={
        "email": test_state["landlord_email"],
        "password": test_state["password"]
    })
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    test_state["landlord_token"] = data["access_token"]
    test_state["landlord_id"] = data["user"]["id"]

    # 3. Login Admin (using admin credentials seeded previously)
    response = client.post("/api/auth/login", json={
        "email": "admin@homeconnect.com",
        "password": "adminpassword"
    })
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    test_state["admin_token"] = data["access_token"]

    # 4. Fail login with bad password
    response = client.post("/api/auth/login", json={
        "email": test_state["tenant_email"],
        "password": "wrongpassword"
    })
    assert response.status_code == 401

def test_profile_management(client):
    headers = {"Authorization": f"Bearer {test_state['tenant_token']}"}
    
    # 1. Get Me
    response = client.get("/api/users/me", headers=headers)
    assert response.status_code == 200
    assert response.json()["email"] == test_state["tenant_email"]

    # 2. Update Profile (extended fields)
    update_payload = {
        "name": "Updated Tenant Name",
        "phone": "9876543212",
        "bio": "I am a software engineer looking for an apartment.",
        "preferredCity": "Pune",
        "budget": 20000.0
    }
    response = client.put("/api/users/me", json=update_payload, headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Updated Tenant Name"
    assert data["phone"] == "9876543212"
    assert data["bio"] == "I am a software engineer looking for an apartment."
    assert data["preferredCity"] == "Pune"
    assert data["budget"] == 20000.0

def test_change_password(client):
    headers = {"Authorization": f"Bearer {test_state['tenant_token']}"}
    
    # 1. Change password to new one
    change_payload = {
        "oldPassword": test_state["password"],
        "newPassword": "newpassword123"
    }
    response = client.put("/api/users/me/password", json=change_payload, headers=headers)
    assert response.status_code == 200

    # 2. Verify login with old password fails
    response = client.post("/api/auth/login", json={
        "email": test_state["tenant_email"],
        "password": test_state["password"]
    })
    assert response.status_code == 401

    # 3. Verify login with new password succeeds
    response = client.post("/api/auth/login", json={
        "email": test_state["tenant_email"],
        "password": "newpassword123"
    })
    assert response.status_code == 200
    # Store new token
    test_state["tenant_token"] = response.json()["access_token"]

def test_unverified_landlord_listing_gating(client):
    # Unverified landlord attempts to create listing
    headers = {"Authorization": f"Bearer {test_state['landlord_token']}"}
    
    property_payload = {
        "title": "Beautiful Garden Flat",
        "description": "Lovely 2BHK garden flat in Kalyani Nagar.",
        "rent": 25000.0,
        "deposit": 50000.0,
        "address": "Lane 5, Kalyani Nagar",
        "city": "Pune",
        "state": "Maharashtra",
        "pincode": "411006",
        "bedrooms": 2,
        "bathrooms": 2,
        "balcony": 1,
        "parking": True,
        "furnished": "semi-furnished",
        "petFriendly": True,
        "availableFrom": "2026-08-01",
        "propertyType": "apartment",
        "amenities": ["Gym", "Security", "Garden"],
        "images": ["https://images.unsplash.com/photo-1564013799919-ab600027ffc6"]
    }
    
    # In Phase 3, unverified landlords can CREATE property listings, but they will stay PAUSED
    response = client.post("/api/properties", json=property_payload, headers=headers)
    assert response.status_code == 201
    data = response.json()
    assert data["status"] == "paused"  # Must stay paused because owner is unverified
    test_state["property_id"] = data["id"]

def test_admin_landlord_verification(client):
    admin_headers = {"Authorization": f"Bearer {test_state['admin_token']}"}
    
    # 1. Check stats before verification
    response = client.get("/api/admin/stats", headers=admin_headers)
    assert response.status_code == 200
    assert response.json()["pendingLandlords"] >= 1

    # 2. Verify landlord via admin endpoint
    response = client.put(
        f"/api/admin/users/{test_state['landlord_id']}/verify", 
        params={"isVerified": True},
        headers=admin_headers
    )
    assert response.status_code == 200
    assert response.json()["isVerified"] is True

    # 3. Check stats after verification
    response = client.get("/api/admin/stats", headers=admin_headers)
    assert response.status_code == 200

def test_verified_landlord_listing_publishing(client):
    headers = {"Authorization": f"Bearer {test_state['landlord_token']}"}
    
    # Now that landlord is verified, they should be able to update/publish listing to active status
    response = client.put(
        f"/api/properties/{test_state['property_id']}", 
        json={"status": "active"}, 
        headers=headers
    )
    assert response.status_code == 200
    assert response.json()["status"] == "active"

def test_tenant_favorites(client):
    tenant_headers = {"Authorization": f"Bearer {test_state['tenant_token']}"}
    
    # 1. Save to favorites
    response = client.post(f"/api/favorites/{test_state['property_id']}", headers=tenant_headers)
    assert response.status_code in [200, 201]
    
    # 2. Retrieve favorites
    response = client.get("/api/favorites", headers=tenant_headers)
    assert response.status_code == 200
    assert len(response.json()) >= 1
    assert response.json()[0]["propertyId"] == test_state["property_id"]

def test_tenant_inquiries(client):
    tenant_headers = {"Authorization": f"Bearer {test_state['tenant_token']}"}
    landlord_headers = {"Authorization": f"Bearer {test_state['landlord_token']}"}
    
    # 1. Send contact inquiry
    inquiry_payload = {
        "propertyId": test_state["property_id"],
        "message": "Hi, I am interested in this flat. When can I visit?"
    }
    response = client.post("/api/contacts", json=inquiry_payload, headers=tenant_headers)
    assert response.status_code == 201

    # 2. Retrieve sent inquiries (Tenant view)
    response = client.get("/api/contacts/my-inquiries", headers=tenant_headers)
    assert response.status_code == 200
    assert len(response.json()) >= 1
    assert response.json()[0]["message"] == "Hi, I am interested in this flat. When can I visit?"

    # 3. Retrieve received inquiries (Landlord view)
    response = client.get("/api/contacts/my-inquiries", headers=landlord_headers)
    assert response.status_code == 200
    assert len(response.json()) >= 1
    assert response.json()[0]["message"] == "Hi, I am interested in this flat. When can I visit?"

def test_admin_user_suspension(client):
    admin_headers = {"Authorization": f"Bearer {test_state['admin_token']}"}
    
    # 1. Suspend tenant
    response = client.put(
        f"/api/admin/users/{test_state['tenant_id']}/suspend", 
        params={"isSuspended": True},
        headers=admin_headers
    )
    assert response.status_code == 200
    assert response.json()["isSuspended"] is True

    # 2. Verify suspended tenant login fails
    response = client.post("/api/auth/login", json={
        "email": test_state["tenant_email"],
        "password": "newpassword123"
    })
    assert response.status_code == 403
    assert "suspended" in response.json()["detail"].lower()

    # 3. Unsuspend tenant
    response = client.put(
        f"/api/admin/users/{test_state['tenant_id']}/suspend", 
        params={"isSuspended": False},
        headers=admin_headers
    )
    assert response.status_code == 200
    assert response.json()["isSuspended"] is False

    # 4. Verify login succeeds now
    response = client.post("/api/auth/login", json={
        "email": test_state["tenant_email"],
        "password": "newpassword123"
    })
    assert response.status_code == 200

def test_admin_listing_moderation_and_cleanup(client):
    admin_headers = {"Authorization": f"Bearer {test_state['admin_token']}"}
    
    # 1. Get properties via admin
    response = client.get("/api/admin/properties", headers=admin_headers)
    assert response.status_code == 200
    ids = [p["id"] for p in response.json()]
    assert test_state["property_id"] in ids

    # 2. Force delete property listing via admin
    response = client.delete(f"/api/admin/properties/{test_state['property_id']}", headers=admin_headers)
    assert response.status_code == 200

    # 3. Verify it is gone from database
    response = client.get(f"/api/properties/{test_state['property_id']}")
    assert response.status_code == 404
