# 🌑 Hyp7.0: Neural Delivery & Transit Mesh

A high-fidelity, **Cyber-Premium** orchestration prototype demonstrating a unified urban logistics ecosystem. This system features three synchronized mobile applications (User, Blinkit, and Rapido) powered by a **Neural Matching Engine** that identifies route overlaps to optimize urban efficiency.

---

## 🏗️ Architectural Block Diagram

```mermaid
graph TD
    subgraph "Clients (Frontend Views)"
        UA[User Application]
        BD[Blinkit Driver App]
        RD[Rapido Driver App]
    end

    subgraph "Core Infrastructure (lib/)"
        AS[AppStateContext - Central Hub]
        ME[Matching Engine - Logic]
        SD[Sample Data & Types]
    end

    subgraph "Neural Orchestration"
        TS[Neural Scan - 4s Window]
        DS[Dynamic Sequencing - Paths]
        PS[Movement Simulation]
    end

    subgraph "Persistence & Visuals"
        MAP[Neon Leaflet Map]
        SYNC[Sync API - /api/sync]
    end

    %% Flow Connections
    UA -- "Places Order/Ride" --> AS
    AS -- "Scans for Overlap" --> TS
    TS -- "Geospatial Analysis" --> ME
    ME -- "Calculates Best Sequence" --> DS
    DS -- "Pending Match Object" --> AS
    
    AS -- "Pushes Dual Match Notification" --> BD
    AS -- "Pushes Dual Match Notification" --> RD
    
    BD -- "Standard/Dual Accept" --> AS
    RD -- "Standard/Dual Accept" --> AS
    
    AS -- "State Change" --> SYNC
    SYNC -- "Broadcasts updates" --> UA
    
    AS -- "Real-time Telemetry" --> MAP
    PS -- "Interpolates GPS" --> MAP
    AS -- "Syncs Rider Coords" --> PS
```

---

## 📱 Ecosystem Overview

This prototype showcases three interconnected mobile applications running in a unified state:

1.  **User App (Center HUB)**: 
    *   **Payload Alpha**: Grocery/Food ordering.
    *   **Transit Beta**: Ride-hailing.
    *   **Live Order Tracking**: Dynamic SVG map demonstration of the optimal route for active orders.
    *   **Sustainable Mesh Protocol**: Opt-in for shared routes to earn high-value discounts.
2.  **Blinkit Driver Unit (Left)**: Specialized for logistics and fulfillment. Includes **Immersive Navigation Mode**.
3.  **Rapido Driver Unit (Right)**: Specialized for passenger transit. Includes **Immersive Navigation Mode**.

---

## 💎 Premium Cyber Aesthetics

The system has been meticulously designed with a high-end **Dark Mode** aesthetic:
*   **Glassmorphism**: UI components utilize translucency and backdrop blurs (12px) for a sophisticated feel.
*   **Immersive Navigation**: A dedicated, full-screen viewport for drivers that visualizes the "Shortest Path" with glowing neon trails, Waypoint markers, and real-time instructions.
*   **Neon Map Overrides**: Real-world Mapbox/CartoDB tiles are overlaid with neon-emerald paths and high-contrast telemetry markers.
*   **Real-time Telemetry**: Map markers feature movement interpolation (0.1% GPS shifts every second) for organic visual tracking.

---

## 🧠 Neural Matching Protocol

The matching engine (`lib/matchingEngine.ts`) performs complex geospatial vector comparisons:
1.  **Search Window**: A 4-second delay allows the system to aggregate local demand.
2.  **Sequence Optimization**: The system evaluates three permutations of pickup/drop points to find the shortest possible path.
3.  **Efficiency Threshold**: Matches are only authorized if the route overlap consumes significantly less fuel/time than two disparate tasks.
4.  **Carbon Credits**: Users and Drivers are rewarded with "Carbon Points" for facilitating shared urban transit.

---

## 🛠️ Technology Stack

*   **Core**: Next.js 14 (App Shell)
*   **State**: React Context API + Custom `useReducer`
*   **Mapping**: Leaflet + CartoDB Dark Matter (Neon Edition)
*   **Styling**: Tailwind CSS + Glassmorphism Utilities
*   **Sync**: Persistent Polling API for cross-device synchronization.

---

## 🎮 Operational Scenarios

Use the **Scenario Controller** at the top of the dashboard to trigger pre-configured neural matches:

*   **Scenario A (Ideal Match)**: High-overlap route (≥70%). Watch the map for combined paths.
*   **Scenario B (No Match)**: Disparate routes. System falls back to standard single-dispatch.
*   **Scenario C (Handshake Reject)**: Driver declines the dual-task, triggering an automatic system re-scan.

---

## 📁 Project Structure

```bash
unified-delivery-system/
├── components/
│   ├── Common/
│   │   ├── MapReal.tsx         # Leaflet Neon Map Engine
│   │   └── PhoneShell.tsx      # Cyber-themed mobile frame
│   ├── UserApp/                # Consumer logic & UI
│   ├── BlinkitDriver/          # Logistics Unit logic
│   └── RapidoDriver/           # Transit Unit logic
├── lib/
│   ├── matchingEngine.ts       # Neural Vector Matching
│   ├── AppStateContext.tsx     # Central Nervous System
│   └── sampleData.ts           # Geospatial seed data
├── pages/                      # Dashboard & Control Node
├── styles/                     # Neon & Glass design system
└── README.md
```

---

## 🚀 Deployment & Local Access

1.  **Install Neural Dependencies**:
    ```bash
    npm install
    ```
2.  **Activate Uplink (Dev Mode)**:
    ```bash
    npm run dev
    ```
3.  **Access Terminal**:
    Navigate to `http://localhost:3000` to access the master control dashboard.

---

Built with ❤️ for the **Trailblazers Hackathon**.  
© 2024 Hyp7.0 Architecture.
