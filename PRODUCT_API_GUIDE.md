# Product API - Form Data Guide

## Overview
The product endpoints now support **form-data** for creating and updating products with multiple image uploads.

## Endpoints

### 1. Create Product
**POST** `/api/v1/products`

#### Form-Data Fields:
- `productImages` - Multiple files (up to 10 images)
- `bodyData` - JSON string containing product details

#### Example (Postman/Thunder Client):
```
Type: form-data

Key: productImages | Type: File | Value: [Select multiple image files]
Key: bodyData | Type: Text | Value: {
  "productName": "Sample Product",
  "productCategory": "65abc123def456...",
  "productDescription": "Product description here",
  "productPrice": 99.99,
  "discountPrice": 79.99,
  "productStock": 50
}
```

#### cURL Example:
```bash
curl -X POST http://localhost:5000/api/v1/products \
  -F "productImages=@/path/to/image1.jpg" \
  -F "productImages=@/path/to/image2.jpg" \
  -F 'bodyData={"productName":"Sample Product","productCategory":"65abc123def456...","productDescription":"Great product","productPrice":99.99,"productStock":50}'
```

---

### 2. Update Product
**PATCH** `/api/v1/products/:id`

**Requires Admin Authentication**

#### Form-Data Fields:
- `productImages` - Multiple files (optional - will replace existing images if provided)
- `bodyData` - JSON string containing fields to update

#### Example (Postman/Thunder Client):
```
Type: form-data

Key: productImages | Type: File | Value: [Select new image files] (Optional)
Key: bodyData | Type: Text | Value: {
  "productName": "Updated Product Name",
  "productPrice": 89.99,
  "productStock": 75
}
```

#### cURL Example:
```bash
curl -X PATCH http://localhost:5000/api/v1/products/65abc123... \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "productImages=@/path/to/newimage.jpg" \
  -F 'bodyData={"productName":"Updated Name","productPrice":89.99}'
```

---

## Important Notes

### Data Types in bodyData JSON:
- Numbers can be sent as strings or numbers - they will be automatically converted
- Required fields for CREATE:
  - `productName` (string)
  - `productCategory` (string - ObjectId)
  - `productDescription` (string)
  - `productPrice` (number/string)
  - `productStock` (number/string - integer)
- Optional fields:
  - `discountPrice` (number/string)

### Image Upload Behavior:
- **CREATE**: All uploaded images are added to the product
- **UPDATE**: New images REPLACE existing images (not appended)
- Maximum 10 images per upload
- Images are uploaded to DigitalOcean Spaces
- Supported formats: JPG, PNG, WEBP, etc.

### Validation:
- `productPrice` must be positive
- `discountPrice` must be positive (if provided)
- `productStock` must be non-negative integer
- `productCategory` must exist in database

---

## Testing in Postman

1. **Set Request Type**: POST or PATCH
2. **Set URL**: `http://localhost:5000/api/v1/products` (or with ID for PATCH)
3. **Headers** (for UPDATE only):
   ```
   Authorization: Bearer YOUR_JWT_TOKEN
   ```
4. **Body Tab**: Select `form-data`
5. **Add Fields**:
   - Field 1: Key = `bodyData`, Type = Text, Value = JSON string
   - Field 2: Key = `productImages`, Type = File, click "Select Files" and choose multiple images

---

## Response Format

### Success Response:
```json
{
  "statusCode": 201,
  "success": true,
  "message": "Product created successfully",
  "data": {
    "id": "65abc123...",
    "productName": "Sample Product",
    "productCategory": "65abc456...",
    "productDescription": "Great product",
    "productPrice": 99.99,
    "discountPrice": 79.99,
    "productStock": 50,
    "productImages": [
      "https://your-space.digitaloceanspaces.com/uploads/123_image1.jpg",
      "https://your-space.digitaloceanspaces.com/uploads/124_image2.jpg"
    ],
    "rating": 0,
    "totalReviews": 0,
    "category": {
      "id": "65abc456...",
      "categoryName": "Electronics"
    },
    "createdAt": "2026-02-10T...",
    "updatedAt": "2026-02-10T..."
  }
}
```

---

## Common Errors

### Invalid JSON in bodyData:
```json
{
  "statusCode": 400,
  "success": false,
  "message": "Invalid JSON format in bodyData"
}
```

### Category Not Found:
```json
{
  "statusCode": 404,
  "success": false,
  "message": "Category not found"
}
```

### Validation Error:
```json
{
  "statusCode": 400,
  "success": false,
  "message": "Validation Error",
  "errorMessages": [
    {
      "path": "productPrice",
      "message": "Product price must be a positive number"
    }
  ]
}
```
