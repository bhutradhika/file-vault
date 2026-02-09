# File Vault Backend

Django-based backend for the File Vault application, providing a robust API for file management.

## 🚀 Technology Stack

- Python 3.9+
- Django 4.x
- Django REST Framework
- SQLite (Development database)
- Docker
- WhiteNoise for static file serving

## 📋 Prerequisites

- Python 3.9 or higher
- pip
- Docker (if using containerized setup)
- virtualenv or venv (recommended)

## 🛠️ Installation & Setup

### Local Development

1. **Create and activate virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

2. **Install Dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Create necessary directories**
   ```bash
   mkdir -p media staticfiles data
   ```

4. **Run migrations**
   ```bash
   python manage.py migrate
   ```
   Note: SQLite database will be automatically created at `data/db.sqlite3`

5. **Create admin user (optional)**
   ```bash
   python manage.py createsuperuser
   ```

6. **Start development server**
   ```bash
   python manage.py runserver
   ```
   Access the API at http://localhost:8000/api

### Docker Setup

```bash
# Build the image
docker build -t file-vault-backend .

# Run the container
docker run -p 8000:8000 file-vault-backend
```

## 📁 Project Structure

```
backend/
├── core/           # Project settings and main URLs
├── files/          # File management app
│   ├── models.py   # Data models
│   ├── views.py    # API views
│   ├── urls.py     # URL routing
│   ├── serializers.py # Data serializers
│   └── filters.py  # Query filters
├── data/           # Data directory
│   └── db.sqlite3  # SQLite database
├── media/          # Uploaded files
├── staticfiles/    # Collected static files
└── manage.py       # Django management script
```

## 🔌 API Endpoints

### Files API (`/api/files/`)

- `GET /api/files/`: List all files
  - Query Parameters:
    - `search`: Search files by name
    - `ordering`: Sort by uploaded_at, original_filename, or size

- `POST /api/files/`: Upload new file
  - Request: Multipart form data
  - Fields:
    - `file`: File to upload (supports multiple files)

- `GET /api/files/<uuid>/`: Get file details
- `DELETE /api/files/<uuid>/`: Delete file

## 🔒 Security Features

- UUID-based file identification
- WhiteNoise for secure static file serving
- CORS configuration for frontend integration
- Django's built-in security features:
  - CSRF protection
  - XSS prevention
  - SQL injection protection

## 🐛 Troubleshooting

1. **Database Issues**
   ```bash
   # Reset database
   rm data/db.sqlite3
   python manage.py migrate
   ```

2. **Static Files**
   ```bash
   python manage.py collectstatic
   ```

3. **Permission Issues**
   - Check file permissions in media directory
   - Ensure write permissions for SQLite database directory

## 📚 Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request
