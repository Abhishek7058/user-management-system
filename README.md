# User Management System

A full-stack user management application built with Spring Boot (backend) and React TypeScript (frontend), featuring advanced search, professional UI, and comprehensive security measures.

## 🚀 Features

### Core Functionality
- **Complete CRUD Operations**: Create, Read, Update, Delete users
- **Advanced Search & Filtering**: Search by name, email, phone, address with real-time results
- **Pagination**: Efficient data loading with customizable page sizes
- **Date Range Filtering**: Filter users by creation date
- **Multiple View Modes**: Switch between table and card views

### User Interface
- **Professional Dashboard**: Modern, intuitive user interface
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Real-time Notifications**: Success and error feedback
- **Loading States**: Smooth user experience with loading indicators
- **Dark/Light Theme Support**: Professional color scheme

### Security Features
- **Input Validation**: Comprehensive validation on both frontend and backend
- **Rate Limiting**: Protection against abuse (100 requests/minute per IP)
- **SQL Injection Protection**: Parameterized queries and input sanitization
- **XSS Prevention**: Input sanitization and secure headers
- **Error Handling**: Detailed error responses without exposing sensitive information

## 🛠️ Technology Stack

### Backend
- **Java 17+**
- **Spring Boot 3.2.0**
- **Spring Data JPA**
- **MySQL 8.0**
- **Maven**
- **Jakarta Validation**

### Frontend
- **React 18**
- **TypeScript**
- **Vite**
- **CSS3 with Grid & Flexbox**
- **Responsive Design**

### Database
- **MySQL 8.0**
- **HikariCP Connection Pooling**
- **Optimized Queries**

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Java 17 or higher**
- **Node.js 16 or higher**
- **MySQL 8.0**
- **Maven 3.6+** (or use included Maven wrapper)

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone <repository-url>
cd user-management-system
```

### 2. Database Setup
1. Install and start MySQL server
2. Create a database (optional - application will create it automatically):
```sql
CREATE DATABASE user_management_db;
```
3. Update database credentials in `backend/src/main/resources/application.properties` if needed

### 3. Backend Setup
```bash
cd backend

# Using Maven wrapper (recommended)
./mvnw spring-boot:run

# Or using installed Maven
mvn spring-boot:run
```

The backend will start on `http://localhost:8080`

### 4. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will start on `http://localhost:5173`

## 📁 Project Structure

```
user-management-system/
├── backend/
│   ├── src/main/java/com/example/crudbackend/
│   │   ├── controller/          # REST API controllers
│   │   ├── entity/             # JPA entities
│   │   ├── service/            # Business logic
│   │   ├── repository/         # Data access layer
│   │   ├── config/             # Security and configuration
│   │   └── exception/          # Global exception handling
│   ├── src/main/resources/
│   │   └── application.properties
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── components/         # Reusable components
│   │   ├── services/           # API services
│   │   ├── hooks/              # Custom React hooks
│   │   ├── context/            # React context
│   │   ├── App.tsx             # Main application component
│   │   └── App.css             # Styling
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

## 🔧 Configuration

### Backend Configuration
Key configuration options in `application.properties`:

```properties
# Database
spring.datasource.url=jdbc:mysql://localhost:3306/user_management_db
spring.datasource.username=root
spring.datasource.password=password

# Security
spring.datasource.hikari.maximum-pool-size=20
server.servlet.session.timeout=30m

# CORS
spring.web.cors.allowed-origins=http://localhost:5173
```

### Frontend Configuration
API endpoint configuration in `App.tsx`:
```typescript
const API_BASE_URL = 'http://localhost:8080/api/users';
```

## 🔍 API Endpoints

### User Management
- `GET /api/users` - Get all users
- `GET /api/users/{id}` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/{id}` - Update user
- `DELETE /api/users/{id}` - Delete user

### Advanced Features
- `GET /api/users/search` - Search users with filters
- `GET /api/users/paginated` - Get paginated users
- `GET /api/users/filter` - Filter users by date range
- `GET /api/users/stats` - Get user statistics
- `GET /api/users/health` - Health check

## 🛡️ Security Features

### Input Validation
- Email format validation
- Phone number pattern validation
- Name and address sanitization
- SQL injection prevention

### Rate Limiting
- 100 requests per minute per IP address
- Automatic blocking of excessive requests
- Configurable rate limits

### Database Security
- Connection pooling with HikariCP
- Prepared statements for SQL injection prevention
- Connection timeout and leak detection

## 🎨 UI Features

### Dashboard Components
- **Header**: Application title and navigation
- **Search Bar**: Real-time search with multiple filters
- **View Toggle**: Switch between table and card views
- **User Form**: Add/edit user with validation
- **Data Display**: Responsive table and card layouts
- **Pagination**: Navigate through large datasets

### Responsive Design
- Mobile-first approach
- Flexible grid layouts
- Touch-friendly interfaces
- Optimized for all screen sizes

## 🧪 Testing

### Backend Testing
```bash
cd backend
./mvnw test
```

### Frontend Testing
```bash
cd frontend
npm test
```

## 📦 Building for Production

### Backend
```bash
cd backend
./mvnw clean package
java -jar target/crud-backend-1.0.0.jar
```

### Frontend
```bash
cd frontend
npm run build
# Serve the dist/ folder with your preferred web server
```

## 🔧 Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Ensure MySQL is running
   - Check database credentials in `application.properties`
   - Verify database exists or enable auto-creation

2. **CORS Issues**
   - Verify frontend URL in backend CORS configuration
   - Check that both servers are running on correct ports

3. **Port Conflicts**
   - Backend default: 8080
   - Frontend default: 5173
   - Change ports in configuration if needed

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Authors

- **Your Name** - *Initial work* - [YourGitHub](https://github.com/yourusername)

## 🙏 Acknowledgments

- Spring Boot team for the excellent framework
- React team for the powerful frontend library
- MySQL team for the reliable database
- All contributors who helped improve this project

## 📞 Support

If you have any questions or need help with setup, please:

1. Check the troubleshooting section
2. Search existing issues
3. Create a new issue with detailed information

---

**Happy coding! 🚀**