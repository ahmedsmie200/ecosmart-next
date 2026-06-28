# Energy Management System - API Documentation

## Authentication

### Login Endpoint

```http
POST /api_login.php
```

**Purpose:**
- User login and authentication
- Returns JWT Token for session management

**Connected UI Components:**
- Login Form

---

### Signup Endpoint

```http
POST /api_signup.php
```

**Purpose:**
- Create a new user account

**Connected UI Components:**
- Registration Form

---

## Dashboard - Main Overview

### Usage Overview Card

```http
GET /api_usage_overview.php
```

**Returns:**
- Total Usage
- Daily Usage
- Monthly Usage
- Cost Breakdown

**Connected UI Components:**
- Usage Statistics Cards
- Consumption Overview Widget

---

### Device Summary

```http
GET /api_devices_dashboard.php
```

**Returns:**
- Number of Devices
- Active Devices Count
- Device Statistics

**Connected UI Components:**
- Device Summary Widget
- Device Status Overview

---

### Alert Counts

```http
GET /api_alerts_counts.php
```

**Returns:**
- Total Alert Count
- Critical Alerts
- Warning Alerts

**Connected UI Components:**
- Notification Badge
- Alert Counter Widget

---

## Devices Management Page

### Devices List Table

```http
GET /api_devices_list.php
```

**Returns:**
- All Connected Devices
- Device Status (Active/Inactive)
- Device Location
- Current Consumption per Device

**Connected UI Components:**
- Devices Data Table
- Devices List View

---

### Device Categories Distribution

```http
GET /api_categories_counts.php
```

**Returns:**
- Climate Control Devices
- Kitchen Appliances
- Lighting Systems
- Security Devices
- Other Categories

**Connected UI Components:**
- Pie Chart Visualization
- Category Distribution Cards

---

## Energy Consumption Page

### Usage Trend Chart

```http
GET /api_usage_trend.php
```

**Returns:**
- Historical Usage Data
- Usage Trends
- Time Series Data for Visualization

**Connected UI Components:**
- Line Chart
- Bar Chart
- Area Chart

---

## Alerts & Notifications Page

### Alerts List Table

```http
GET /api_alerts_list.php
```

**Returns:**
- All Alerts Log
- Alert Details
- Alert Status and Timestamps

**Connected UI Components:**
- Alerts Data Table
- Alerts Page

---

### Alert Trends

```http
GET /api_alerts_trend.php
```

**Returns:**
- Alert History Trends
- Alert Pattern Analysis

**Connected UI Components:**
- Alert Trend Chart
- Historical Alert Visualization

---

### Acknowledge Alerts Action

```http
POST /api_alert_acknowledge_all.php
```

**Purpose:**
- Mark all alerts as acknowledged

**Connected UI Components:**
- Acknowledge All Button

---

## AI-Powered Features (Core Module)

### Unified AI Output Endpoint

```http
GET /api/ai/full-output
```

**Purpose:**
- Comprehensive AI insights and analytics
- Primary endpoint for all AI-driven features
- Reduces frontend complexity by providing unified data

**Returns:**
- Forecasts
- Recommendations
- Notifications
- Smart Alerts
- Appliance Analytics
- Chart Data
- Usage Targets

**Connected UI Components:**
- Dashboard AI Section
- Forecast Widget
- Recommendations Section
- Notifications Widget
- AI Alerts Widget
- Appliances Analysis
- Analytics Charts
- Targets Section

**Note:** Frontend developers should prioritize this endpoint as it consolidates most AI functionality into a single request.

---

### Forecast Predictions

```http
GET /api/ai/forecast
```

**Purpose:**
- Energy usage forecasting and predictions
- Trend analysis and projections

**Connected UI Components:**
- Forecast Chart
- Prediction Dashboard Page

---

### AI Recommendations & Summary

```http
GET /api/ai/summary
```

**Purpose:**
- Quick insights and recommendations
- Energy optimization suggestions
- Cost-saving opportunities

**Connected UI Components:**
- Quick Insights Card
- Summary Widget
- Recommendations Panel

---

### Appliance-Level Analytics

```http
GET /api/ai/appliances
```

**Purpose:**
- Breakdown of consumption by appliance
- Efficiency analysis per device
- Comparative appliance performance

**Connected UI Components:**
- Appliance Breakdown Chart
- Efficiency Analysis Section
- Per-Device Statistics

---

### Smart AI Alerts

```http
GET /api/ai/alerts
```

**Purpose:**
- AI-generated intelligent alerts
- Anomaly detection
- Predictive warnings

**Connected UI Components:**
- AI Alert Widget
- Smart Alerts Page
- Intelligent Notifications

---

### Notification Center

```http
GET /api/ai/notifications
```

**Purpose:**
- User notifications and updates
- Important events and alerts
- System messages

**Connected UI Components:**
- Notifications Dropdown
- Notification Center Page

---

### Analytics Chart Data

```http
GET /api/ai/chart-data
```

**Purpose:**
- Structured data for dashboard visualizations
- Multiple chart formats
- Analytics metrics

**Connected UI Components:**
- Analytics Charts
- Dashboard Graphs
- Data Visualizations

---

## Implementation Guide

### Main Dashboard Setup

For frontend developers getting started with the main dashboard, make the following initial API calls:

```http
GET /api/ai/full-output
GET /api_usage_overview.php
GET /api_devices_dashboard.php
GET /api_alerts_counts.php
```

**Why these four endpoints?**
- These endpoints provide approximately 70% of the main dashboard content
- Optimal coverage with minimal API calls
- Covers all major dashboard sections:
  - AI Insights and Recommendations
  - Energy Usage Overview
  - Connected Devices Summary
  - Alert Status and Notifications

### Recommended API Call Sequence

**Dashboard Load Priority:**

1. **Priority 1 (Critical):** `/api/ai/full-output` - Loads all AI features
2. **Priority 2 (High):** `/api_usage_overview.php` - Usage statistics
3. **Priority 3 (High):** `/api_devices_dashboard.php` - Device status
4. **Priority 4 (Medium):** `/api_alerts_counts.php` - Alert summaries

These can be called in parallel for optimal performance.

---

## Quick Reference

| Feature | Endpoint | Method | Purpose |
|---------|----------|--------|---------|
| Authentication | `/api_login.php` | POST | User login |
| Registration | `/api_signup.php` | POST | New account creation |
| Usage Overview | `/api_usage_overview.php` | GET | Energy consumption stats |
| Devices Summary | `/api_devices_dashboard.php` | GET | Active devices info |
| Alert Counts | `/api_alerts_counts.php` | GET | Alert summary |
| Devices List | `/api_devices_list.php` | GET | Full devices table |
| Categories | `/api_categories_counts.php` | GET | Device breakdown |
| Usage Trends | `/api_usage_trend.php` | GET | Consumption history |
| Alerts List | `/api_alerts_list.php` | GET | All alerts |
| Alert Trends | `/api_alerts_trend.php` | GET | Alert patterns |
| Acknowledge Alerts | `/api_alert_acknowledge_all.php` | POST | Clear alerts |
| **AI Full Output** | **`/api/ai/full-output`** | **GET** | **Unified AI endpoint** |
| Forecast | `/api/ai/forecast` | GET | Usage predictions |
| Summary | `/api/ai/summary` | GET | Recommendations |
| Appliances | `/api/ai/appliances` | GET | Device analytics |
| Smart Alerts | `/api/ai/alerts` | GET | AI-generated alerts |
| Notifications | `/api/ai/notifications` | GET | User notifications |
| Chart Data | `/api/ai/chart-data` | GET | Visualization data |

---

## Notes

- All API endpoints return JSON format
- JWT Token required for authenticated endpoints (obtain via `/api_login.php`)
- The `/api/ai/full-output` endpoint is the recommended starting point for comprehensive AI features
- Parallel API calls are supported for performance optimization
- Error handling should include proper HTTP status code checking
