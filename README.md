# ⚙️ GearCalc

**GearCalc** is a responsive, dual-tier engineering web application designed for shop floor machinists and CNC operators. It combines interactive mathematical calculation engines, real-time dynamic visualizations, and local database persistence to optimize and track machining operations.

---

## 🚀 Core Modules & Features

### 1. ⚙️ Change Gear Calculator (Lathe & Hobbing)
*Calculates driver/driven gear combinations from standard physical change gear sets to match target thread cutting pitches.*
* **Calculation Modes**:
  * **Metric Thread Cutting (Lathe)**: Ratio $=\frac{\text{Job Pitch}}{\text{Leadscrew Pitch}}$
  * **Imperial Thread Cutting (Lathe)**: Ratio $=\frac{\text{Leadscrew TPI}}{\text{Job TPI}}$
  * **Gear Hobbing / Shaping**: Ratio $=\frac{\text{Machine Constant}}{\text{Teeth to Cut}}$
* **Exhaustive 10ms Search**: Evaluates up to 279,841 combinations in client-side JS for simple ($A/B$) and compound ($(A/B) \times (C/D)$) setups.
* **Permutation Deduplication**: Groups equivalent physical gear arrangements using canonical keys to present only distinct choices.
* **Interactive Visual Diagrams**: Draws CSS-based circle gear-train flowcharts showing where Spindle Driver, Idlers, Stack intermediate sleeves, and Leadscrew gears belong.
* **Active Inventory Highlighting**: Visualizes the standard inventory set (`[20, 24, 25, ..., 120, 127]`) as badges that light up in neon green (`#10B981`) for the exact physical gears needed.

### 2. 🛞 Gear Geometry Engine
*Generates and checks spur and helical gear dimension parameters.*
* **Dynamic HTML5 Canvas Profiles**: Animates rotating gear teeth vectors based on inputted tooth count, pressure angle, helix angle, and modules.
* **Outputs**: Computes Pitch Circle Diameter ($d$), Diametral Pitch ($DP$), Circular Pitch ($p$), Base Pitch ($p_b$), Addendum, Dedendum, and Standard Center Distance.

### 3. 🖥️ CNC Speeds & Feeds Optimizer
*Recommends rotational and cutting parameter targets for milling and turning operations.*
* **Metric & Imperial Toggle**: Seamless switching between mm/min and IPM.
* **Calculations**: Outputs Spindle RPM, Feed Rate ($Vf$), Feed per Tooth, and Material Removal Rate ($MRR$).

### 4. ⚡ Grinding Setup Optimizer
*Calculates generating, form, and threaded-wheel grinding cycle times.*
* **Setup Safety Warnings**: Triggers thermal burn risks and wheel-speed rating alerts relative to workpiece velocity.

### 5. 🎯 Laser Cutting Guidelines
*Provides assist gas, cutting power, and target feed rates.*
* **Material Presets**: Tailored parameters for Mild Steel, Stainless Steel, and Aluminum across varying thickness dimensions.

---

## 🛠️ Architecture & Tech Stack

### Frontend
- **Framework**: Vite + React 19 + TypeScript
- **State Management**: Zustand (CORS client-side DB sync)
- **Styling**: Vanilla CSS (Slate borders, custom keyframe glow animations, glassmorphism)
- **Icons**: Lucide React

### Backend
- **Server**: Node.js + Express
- **Database**: local SQLite (`database.db`)
- **JSON REST API**: Exposes endpoints for saving, deleting, and loading job specifications.

---

## 🗄️ SQLite Database Schema

The database persists job metadata and nested parameters across tables using foreign keys with cascading deletions (`ON DELETE CASCADE`):

```mermaid
erDiagram
    JOBS ||--|| GEAR_INPUTS : contains
    JOBS ||--|| GEAR_RESULTS : contains
    JOBS ||--|| CNC_INPUTS : contains
    JOBS ||--|| CNC_RESULTS : contains
    JOBS ||--|| GRINDING_INPUTS : contains
    JOBS ||--|| GRINDING_RESULTS : contains
    JOBS ||--|| LASER_INPUTS : contains
    JOBS ||--|| LASER_RESULTS : contains
    JOBS ||--|| CHANGE_GEAR_INPUTS : contains
    JOBS ||--|| CHANGE_GEAR_RESULTS : contains

    JOBS {
        int id PK
        string job_number
        string customer_name
        string operator_name
        string machine_type
        string job_type
        datetime created_at
    }
    CHANGE_GEAR_INPUTS {
        int id PK
        int job_id FK
        string calc_type
        real job_value
        real leadscrew_value
    }
    CHANGE_GEAR_RESULTS {
        int id PK
        int job_id FK
        real ratio
        int simple_driver
        int simple_driven
        real simple_error
        int compound_driver1
        int compound_driven1
        int compound_driver2
        int compound_driven2
        real compound_error
    }
```

---

## ⚙️ Quick Start Guide

### Prerequisites
- [Node.js](https://nodejs.org/) (v16.0.0 or higher)

### 1. Start the SQLite Express Server
```bash
cd backend
npm install
npm run dev
```
*The API server will listen on `http://localhost:5000` and automatically initialize `database.db`.*

### 2. Start the Vite React Frontend
```bash
cd frontend
npm install
npm run dev
```
*The web interface will spin up on `http://localhost:5173`.*

---

## 🖨️ Shop Floor PDF Print Reports
An operator can click **"Print Report"** to generate a physical specification handout. The layout utilizes CSS media queries (`@media print`) to hide standard dashboard bars, buttons, and dark overlays, automatically formatting the page into a high-contrast, black-and-white, clean B2B engineering data sheet.
