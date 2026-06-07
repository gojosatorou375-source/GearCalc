<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=blur&height=200&color=gradient&text=GearCalc&fontSize=90&fontAlignY=40&animation=fadeIn" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Status-Production%20Ready-success" />
  <img src="https://img.shields.io/badge/Frontend-React%2019-61DAFB" />
  <img src="https://img.shields.io/badge/Backend-Node.js-339933" />
  <img src="https://img.shields.io/badge/Database-SQLite-003B57" />
  <img src="https://img.shields.io/badge/Language-TypeScript-3178C6" />
  <img src="https://img.shields.io/badge/License-MIT-green" />
</p>

<p align="center">
  <img src="https://skillicons.dev/icons?i=react,typescript,nodejs,express,sqlite,vite,git,github,vscode" />
</p>

<h1 align="center">GearCalc</h1>

<p align="center">
  Engineering calculation and machining optimization platform for CNC operators, machinists, gear manufacturers, and production engineers.
</p>

<p align="center">
  Change Gear Calculations • Gear Geometry Analysis • CNC Speeds & Feeds Optimization • Grinding Calculations • Laser Cutting Recommendations
</p>

<p align="center">
  <a href="#overview">Overview</a> •
  <a href="#features">Features</a> •
  <a href="#architecture">Architecture</a> •
  <a href="#installation">Installation</a> •
  <a href="#roadmap">Roadmap</a>
</p>

---

## Overview

GearCalc is a dual-tier engineering application designed to assist machinists, CNC programmers, manufacturing engineers, and shop floor operators with complex machining calculations and production setup planning.

The platform combines:

* Engineering calculation engines
* Real-time visualizations
* Interactive gear train simulations
* Persistent job storage
* Manufacturing optimization workflows

into a single web-based application.

Built using React, TypeScript, Node.js, and SQLite, GearCalc provides fast calculation performance while maintaining local persistence for production environments.

---

## Features

### Change Gear Calculator

Calculate driver and driven gear combinations for:

* Metric Thread Cutting
* Imperial Thread Cutting
* Gear Hobbing
* Gear Shaping Operations

Capabilities include:

* Simple gear trains
* Compound gear trains
* Exhaustive combination search
* Ratio optimization
* Duplicate permutation elimination

---

### Interactive Gear Train Visualization

Generate visual gear-train layouts showing:

* Driver Gears
* Driven Gears
* Intermediate Gears
* Idler Assemblies
* Leadscrew Connections

Visualizations dynamically update as gear combinations change.

---

### Inventory-Aware Gear Selection

Built-in support for standard change gear inventories.

Features:

* Inventory highlighting
* Missing gear detection
* Active gear identification
* Shop floor setup assistance

---

### Gear Geometry Engine

Analyze and validate gear dimensions.

Calculated Parameters:

* Pitch Circle Diameter
* Diametral Pitch
* Circular Pitch
* Base Pitch
* Addendum
* Dedendum
* Center Distance

Supports:

* Spur Gears
* Helical Gears

---

### Dynamic Gear Visualization

HTML5 Canvas-based rendering engine capable of:

* Rotating gear animations
* Tooth profile visualization
* Helix angle representation
* Geometry validation previews

---

### CNC Speeds & Feeds Optimizer

Calculate machining parameters for turning and milling operations.

Outputs include:

* Spindle RPM
* Feed Rate
* Feed Per Tooth
* Material Removal Rate (MRR)

Supports:

* Metric Units
* Imperial Units

---

### Grinding Setup Optimizer

Generate setup recommendations for:

* Form Grinding
* Generating Grinding
* Thread Grinding

Includes:

* Cycle Time Estimation
* Thermal Burn Detection
* Wheel Speed Validation
* Process Safety Alerts

---

### Laser Cutting Guidelines

Generate cutting recommendations based on:

* Material Type
* Material Thickness
* Cutting Method

Supported Materials:

* Mild Steel
* Stainless Steel
* Aluminum

Outputs include:

* Laser Power
* Feed Rate
* Assist Gas Recommendations

---

### Job Persistence

Store and retrieve manufacturing jobs through a local SQLite database.

Capabilities:

* Save Jobs
* Edit Jobs
* Delete Jobs
* Historical Tracking
* Cascading Data Relationships

---

### Engineering Print Reports

Generate production-ready print reports.

Features:

* Print-friendly layouts
* Automatic formatting
* High-contrast output
* Shop floor documentation
* B2B engineering specification sheets

---

## Architecture

```text
                    ┌──────────────────┐
                    │   React Client   │
                    │  TypeScript UI   │
                    └─────────┬────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │ Engineering Core │
                    │ Calculation APIs │
                    └─────────┬────────┘
                              │
          ┌───────────────────┼───────────────────┐
          ▼                   ▼                   ▼

 Change Gear         Geometry Engine      CNC Optimizer

          ▼                   ▼                   ▼

 Grinding Engine      Laser Engine      Report Engine

          └───────────────────┬───────────────────┘
                              ▼

                      Express API Layer
                              │
                              ▼

                         SQLite DB
```

---

## Technology Stack

| Layer            | Technology   |
| ---------------- | ------------ |
| Frontend         | React 19     |
| Language         | TypeScript   |
| Build Tool       | Vite         |
| Styling          | Vanilla CSS  |
| State Management | Zustand      |
| Icons            | Lucide React |
| Backend          | Node.js      |
| API Layer        | Express      |
| Database         | SQLite       |
| Visualization    | HTML5 Canvas |

---

## Database

The application uses SQLite for local persistence.

Primary capabilities include:

* Job Storage
* Calculation History
* Parameter Persistence
* Cascading Relationships
* Offline Operation

Database file:

```text
database.db
```

---

## Installation

### Backend

```bash
cd backend

npm install

npm run dev
```

Server:

```text
http://localhost:5000
```

---

### Frontend

```bash
cd frontend

npm install

npm run dev
```

Application:

```text
http://localhost:5173
```

---

## Use Cases

### CNC Operators

Optimize machining parameters and reduce setup time.

### Machinists

Calculate change gears and validate gear trains.

### Manufacturing Engineers

Analyze cutting parameters and improve production efficiency.

### Gear Manufacturers

Validate gear geometry and production configurations.

### Technical Institutes

Use as a teaching and demonstration platform for gear mechanics and machining theory.

---

## Roadmap

* Bevel Gear Support
* Worm Gear Calculations
* Tool Library Management
* CAM Integration
* Export to PDF
* DXF Export
* Machine Profiles
* Cloud Synchronization
* Multi-User Collaboration
* Advanced Production Analytics

---

## License

MIT License

---

<p align="center">
Built for machinists, CNC programmers, manufacturing engineers, and industrial production teams.
</p>
