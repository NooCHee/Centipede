# TrustShield

## Overview

TrustShield is an AI-powered fraud prevention and digital identity
platform developed for a hackathon.

The system helps organizations detect: - Fake accounts - Identity
theft - SIM swap attacks - Suspicious financial transactions

TrustShield combines digital identity verification with fraud detection
to assign every user a dynamic Trust Score (0--100). Organizations can
use this score to decide whether to allow account creation, approve
transactions, or trigger additional verification steps.

## Problem Statement

Millions of users are affected by identity theft and fraudulent
transactions every year. Traditional systems often identify fraud after
the damage has already occurred.

TrustShield aims to prevent fraud before it happens.

## Solution

TrustShield analyzes multiple signals, including:

-   Phone number verification
-   SIM swap status
-   Device status
-   Device familiarity
-   Transaction amount
-   Geographic anomalies
-   User behavior patterns

Using these signals, the platform calculates a Trust Score and
classifies users as:

-   Safe
-   Suspicious
-   High Risk

## Features

1.  Digital Identity Verification
2.  Real-Time Trust Score
3.  Fake Account Detection
4.  Suspicious Transaction Monitoring
5.  Fraud Alerts
6.  Admin Dashboard
7.  AI-Based Risk Explanations

## Example Scenarios

### Scenario 1: Safe User

-   Phone verified
-   Known device
-   No recent SIM swap
-   Small local transaction

Result: - Trust Score: 96/100 - Status: SAFE

### Scenario 2: Fraud Attempt

-   SIM swapped 2 hours ago
-   New device detected
-   Transaction amount: \$5,000
-   Transaction initiated from another country

Result: - Trust Score: 14/100 - Status: FRAUD ALERT

## Technology Stack

### Frontend

-   HTML
-   CSS
-   JavaScript
-   Chart.js

### Backend

-   Python (Flask)

### Database

-   SQLite

### Optional

-   OpenAI API or local AI logic
-   Real telecom APIs (SIM Swap, Number Verification)

## System Workflow

1.  User logs in or creates an account.
2.  System verifies the phone number.
3.  System checks SIM swap status.
4.  System verifies device status.
5.  Trust Score is calculated.
6.  Transactions are analyzed.
7.  Fraud alerts are generated if necessary.

## Team Responsibilities

### Rose

-   UI/UX
-   Frontend development
-   Dashboard design
-   Presentation slides
-   Demo preparation

### Cousin

-   Backend development
-   API integration
-   Database management
-   Fraud detection logic

### Shared Responsibilities

-   Testing
-   Pitch preparation
-   Final demo

## Development Plan

### Phase 1 -- Planning (1--2 Hours)

-   Finalize features.
-   Sketch dashboard.
-   Create GitHub repository.
-   Assign tasks.

### Phase 2 -- Frontend (3--4 Hours)

Build: - Login page - Registration page - Dashboard - Trust Score page -
Fraud alert popup

### Phase 3 -- Backend (3--4 Hours)

Implement: - Flask server - SQLite database - API routes - User
authentication

### Phase 4 -- Fraud Logic (1--2 Hours)

Example scoring:

  Condition           Score
  ------------------- -------
  Verified phone      +30
  Known device        +20
  No SIM swap         +20
  Local transaction   +10
  Large transaction   -20
  New device          -20
  Recent SIM swap     -30

### Phase 5 -- Integration (1--2 Hours)

-   Connect frontend and backend.
-   Test all flows.
-   Fix bugs.

### Phase 6 -- Presentation (1 Hour)

Prepare: - Problem - Solution - Demo - Future improvements

## Future Improvements

-   Facial verification
-   Passport verification
-   Machine learning models
-   Cross-border fraud analysis
-   Banking integrations

## Hackathon Pitch

> TrustShield is an AI-powered fraud prevention platform that combines
> digital identity verification and transaction monitoring. By
> leveraging phone verification, SIM swap detection, and device
> intelligence, TrustShield assigns users a dynamic Trust Score and
> identifies suspicious activity before fraud occurs.

## License

Developed for educational and hackathon purposes.
