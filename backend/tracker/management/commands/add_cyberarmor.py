"""
Management command: add_cyberarmor
Adds the CyberArmor project to the portfolio with full case study,
rich markdown content, tags, and interactive architecture diagram.

Source: https://github.com/akshay13127/CyberArmur
        Indiana Institute of Technology — Capstone Project

Usage:
    python manage.py add_cyberarmor
    python manage.py add_cyberarmor --replace   # delete existing & re-add
"""

from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from django.conf import settings
import uuid
from django.utils.text import slugify


class Command(BaseCommand):
    help = 'Add CyberArmor capstone project to the portfolio'

    def add_arguments(self, parser):
        parser.add_argument('--replace', action='store_true',
                            help='Delete existing CyberArmor entry and re-create it')

    def handle(self, *args, **kwargs):
        owner_username = settings.OWNER_GITHUB_USERNAME
        if not owner_username:
            self.stderr.write('Set OWNER_GITHUB_USERNAME in .env first.')
            return

        try:
            user = User.objects.get(username__iexact=owner_username)
        except User.DoesNotExist:
            self.stderr.write(
                f'User "{owner_username}" not found. '
                f'Log in with GitHub OAuth first, then run this command.'
            )
            return

        from projects.models import Project, Tag

        if kwargs['replace']:
            deleted, _ = Project.objects.filter(owner=user, title='CyberArmor').delete()
            if deleted:
                self.stdout.write(f'  🗑  Deleted existing CyberArmor entry')

        # ── Tags ──────────────────────────────────────────────────────────────
        TAG_DATA = [
            ('Python',        '#3776AB'),
            ('Django',        '#092E20'),
            ('React',         '#61DAFB'),
            ('TypeScript',    '#3178C6'),
            ('WebSocket',     '#FF6B6B'),
            ('Celery',        '#37814A'),
            ('Redis',         '#DC382D'),
            ('MySQL',         '#4479A1'),
            ('MongoDB',       '#47A248'),
            ('Elasticsearch', '#005571'),
            ('Docker',        '#2496ED'),
            ('Nginx',         '#009639'),
            ('Cybersecurity', '#FF2D20'),
            ('Real-time',     '#FFBE0B'),
            ('Tailwind CSS',  '#06B6D4'),
        ]
        tags = {}
        for name, color in TAG_DATA:
            tag, _ = Tag.objects.get_or_create(name=name, defaults={'color': color})
            tags[name] = tag

        # ── Architecture diagram nodes & edges ────────────────────────────────
        arch_nodes = [
            {"id": "n1",  "type": "client",  "label": "React Dashboard",    "x": 40,  "y": 160,
             "description": "React 18 + TypeScript + Recharts + Tailwind CSS\nReal-time threat feed via WebSocket\nZustand + TanStack Query for state"},
            {"id": "n2",  "type": "api",     "label": "Nginx (80/443)",      "x": 240, "y": 160,
             "description": "Reverse proxy + SSL termination\nRate limiting (prevent DDoS)\nRoutes /api → Django, /ws → Daphne, /static → files"},
            {"id": "n3",  "type": "api",     "label": "Django REST API",     "x": 460, "y": 80,
             "description": "Django 5 + DRF\nJWT auth (SimpleJWT)\n15+ REST endpoints\nGunicorn WSGI server"},
            {"id": "n4",  "type": "service", "label": "Daphne ASGI/WS",     "x": 460, "y": 240,
             "description": "Django Channels + Daphne\n3 WebSocket consumers:\n/ws/dashboard/  /ws/threats/  /ws/alerts/"},
            {"id": "n5",  "type": "db",      "label": "MySQL 8",             "x": 680, "y": 60,
             "description": "Primary relational store\nUsers, nodes, threats,\nalert rules, detection rules"},
            {"id": "n6",  "type": "db",      "label": "MongoDB 7",           "x": 680, "y": 160,
             "description": "Raw HTTP log storage\nHigh-volume, flexible schema\nBulk ingest via agent API"},
            {"id": "n7",  "type": "db",      "label": "Elasticsearch 8",     "x": 680, "y": 260,
             "description": "Full-text log search\nAnalytics aggregations\nKibana for log visualization"},
            {"id": "n8",  "type": "cache",   "label": "Redis 7",             "x": 460, "y": 360,
             "description": "Celery task broker\nAPI response cache\nWebSocket channel layer"},
            {"id": "n9",  "type": "service", "label": "Celery Workers",      "x": 240, "y": 360,
             "description": "4 scheduled tasks:\n• Threat detection (every 30s)\n• Log processing (every 60s)\n• Alert evaluation\n• Node health checks"},
            {"id": "n10", "type": "client",  "label": "Agent (Node)",        "x": 40,  "y": 360,
             "description": "Python agent on monitored servers\nSends logs via X-Node-Key header\nHeartbeat: CPU, RAM, disk, network\nSupports bulk log ingest"},
            {"id": "n11", "type": "auth",    "label": "JWT Auth",            "x": 240, "y": 60,
             "description": "SimpleJWT — stateless\nAccess + refresh tokens\nNode API key auth\nRole-based endpoints"},
        ]

        arch_edges = [
            {"id": "e1",  "from": "n1",  "to": "n2",  "label": "HTTP / WSS"},
            {"id": "e2",  "from": "n2",  "to": "n3",  "label": "/api/*"},
            {"id": "e3",  "from": "n2",  "to": "n4",  "label": "/ws/*"},
            {"id": "e4",  "from": "n3",  "to": "n5",  "label": "ORM (users/threats)"},
            {"id": "e5",  "from": "n3",  "to": "n6",  "label": "PyMongo (raw logs)"},
            {"id": "e6",  "from": "n3",  "to": "n7",  "label": "ES client (search)"},
            {"id": "e7",  "from": "n3",  "to": "n8",  "label": "Cache / publish"},
            {"id": "e8",  "from": "n8",  "to": "n9",  "label": "Task queue"},
            {"id": "e9",  "from": "n9",  "to": "n5",  "label": "Write threats"},
            {"id": "e10", "from": "n9",  "to": "n7",  "label": "Index logs"},
            {"id": "e11", "from": "n4",  "to": "n1",  "label": "Live push"},
            {"id": "e12", "from": "n4",  "to": "n8",  "label": "Channel layer"},
            {"id": "e13", "from": "n10", "to": "n2",  "label": "POST /api/v1/logs/ingest/"},
            {"id": "e14", "from": "n11", "to": "n3",  "label": "Bearer token"},
        ]

        # ── Rich markdown content ─────────────────────────────────────────────
        content = """## Overview

**CyberArmor** is a full-stack, real-time cybersecurity monitoring platform built as a capstone project at Indiana Institute of Technology. It monitors servers for malicious activity, detects threats automatically, and streams live alerts to a React dashboard.

Built with **Akshaya Kumar Wankhade**, Namit Gupta, and Anusha Ashok — three engineers designing a production-grade security tool from the ground up.

---

## The Problem

Small-to-medium engineering teams don't have dedicated security monitoring. They rely on:
- Manual log inspection (doesn't scale)
- Expensive SaaS tools like Datadog Security / Splunk ($$$)
- No alerting until a breach has already happened

**CyberArmor solves this** — an open-source, self-hosted threat detection platform you can spin up with one `docker compose up` command.

---

## What It Does

### 🔍 Threat Detection Engine
A **Celery worker runs every 30 seconds**, pulling raw HTTP logs from MongoDB and scanning them with regex-based detection rules. It identifies:

| Attack Type | Detection Signal |
|---|---|
| SQL Injection | `UNION SELECT`, `OR 1=1`, `DROP TABLE` patterns |
| XSS | `<script>`, `onerror=`, `alert(` in request body |
| Path Traversal | `../../etc/passwd`, `%2e%2e%2f` sequences |
| Brute Force | >20 failed auth attempts per IP in 5 minutes |
| Scanner Detection | Known scanner user-agents: `sqlmap`, `nikto`, `nmap` |
| Port Scanning | Rapid sequential port probes from same IP |

Each detected threat is stored with severity (LOW/MEDIUM/HIGH/CRITICAL), source IP, affected endpoint, and a detailed explanation.

### 📡 Real-time Dashboard
Three **WebSocket consumers** (Django Channels) push live data to the React frontend:
- `/ws/dashboard/` — live KPI stats (threats/min, active nodes, system health)
- `/ws/threats/` — streaming new threat events as they're detected
- `/ws/alerts/` — instant alert notifications

The dashboard uses **Recharts** for traffic visualization, threat timelines, and geographic IP distribution.

### 🖥️ Node Agent
A lightweight Python agent runs on monitored servers and sends data to CyberArmor via HTTP:

```python
# Heartbeat — every 60s
POST /api/v1/logs/heartbeat/
X-Node-Key: <api-key>
{ "cpu_usage": 45.2, "memory_usage": 67.8, "disk_usage": 23.1 }

# Log ingestion — from Nginx access logs
POST /api/v1/logs/ingest/
X-Node-Key: <api-key>
{ "remote_addr": "1.2.3.4", "method": "GET",
  "request_uri": "/?id=1 UNION SELECT", "status_code": 200 }
```

### 🔔 Alert System
Configurable alert rules with email notifications:
- Rule: `severity >= HIGH AND node = production-server`
- Email sent via Django + SMTP within seconds of detection
- Alert history with acknowledgement workflow

---

## Architecture Deep Dive

The system uses a **polyglot persistence** strategy — three databases for three different access patterns:

| Database | Why |
|---|---|
| **MySQL** | Structured relational data — users, nodes, threat records, alert rules. Foreign keys, transactions. |
| **MongoDB** | Raw HTTP logs — high-volume writes (1000s/sec), flexible schema, no migrations on format change. |
| **Elasticsearch** | Log search + analytics — full-text search, aggregation queries, Kibana integration. |

**Redis** serves dual purpose: Celery task broker (pub/sub for async jobs) and Django cache layer (reduces DB load on dashboard queries).

**Nginx** sits in front of everything — rate-limits inbound log ingest to prevent agent abuse, terminates SSL, and proxies WebSocket upgrades to Daphne.

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React 18 + TypeScript | SPA dashboard |
| Charts | Recharts + Tailwind CSS | Threat visualizations |
| State | Zustand + TanStack Query | Client + server state |
| Real-time | WebSocket (Django Channels) | Live threat feed |
| Backend | Django 5 + DRF | REST API |
| Auth | JWT (SimpleJWT) | Stateless auth + Node API keys |
| ASGI | Django Channels + Daphne | WebSocket server |
| Task Queue | Celery + Redis | Threat detection cron, alerts |
| Task Monitor | Flower | Celery visibility |
| Primary DB | MySQL 8 | Users, nodes, threats |
| Log Store | MongoDB 7 | Raw HTTP logs (high volume) |
| Search | Elasticsearch 8 | Full-text search, analytics |
| Cache/Broker | Redis 7 | Celery + API cache |
| Proxy | Nginx | Reverse proxy, rate limiting |
| Container | Docker + Compose | Full-stack orchestration |

---

## API Endpoints

```bash
# Authentication
POST /api/v1/auth/login/           # Get JWT tokens
GET  /api/v1/dashboard/summary/    # Live KPI stats
GET  /api/v1/dashboard/traffic/    # Traffic chart data

# Threat Management
GET  /api/v1/threats/              # List all threats (filterable)
GET  /api/v1/threats/summary/      # Aggregated stats
GET  /api/v1/threats/timeline/     # Hourly threat counts
POST /api/v1/threats/rules/        # Create custom detection rule

# Node Management
GET  /api/v1/nodes/                # List monitored nodes
POST /api/v1/nodes/create/         # Register new node

# Log Ingestion (Agent API)
POST /api/v1/logs/ingest/          # Single log entry
POST /api/v1/logs/ingest/bulk/     # Bulk ingest (batched)
POST /api/v1/logs/heartbeat/       # Agent heartbeat + metrics
GET  /api/v1/logs/query/           # Query raw logs

# Alerts
GET  /api/v1/alerts/               # Alert history
GET  /api/v1/alerts/rules/         # Alert rule management

# WebSocket
WS   /ws/dashboard/                # Live dashboard feed
WS   /ws/threats/                  # Live threat stream
WS   /ws/alerts/                   # Live alert notifications
```

---

## Deployment

Full Docker Compose setup — one command to launch all 8 services:

```bash
git clone https://github.com/akshay13127/CyberArmur
cd CyberArmur
cp .env.example .env   # fill in passwords
docker compose up --build -d
docker compose exec backend python manage.py migrate
docker compose exec backend python manage.py seed_demo_data
# → Dashboard at http://localhost
```

Production deployment on **AWS EC2** with Let's Encrypt SSL, managed RDS (MySQL), MongoDB Atlas, and AWS ElastiCache (Redis).

---

## Key Learnings

**On system design:** Designing a multi-database system forced real decisions about consistency vs. performance. MongoDB's write throughput for log ingestion is 10x faster than MySQL for unstructured data, but you lose transactions.

**On async architecture:** Celery's task isolation means the web server never blocks on threat detection. The 30-second polling window is a product decision — real-time streaming would require log tailing, which is much more complex.

**On WebSockets at scale:** Django Channels with Redis channel layer works well for <1000 concurrent connections. For higher scale, you'd need to horizontally scale Daphne instances and use a distributed cache.

**On security of a security tool:** The irony of building a security monitor that could itself be attacked. Nginx rate limiting on the log ingest endpoint prevents your own monitoring infrastructure from being used as a denial-of-service target.
"""

        # ── Create project ────────────────────────────────────────────────────
        base_slug = slugify('CyberArmor')
        slug = f"{base_slug}-{uuid.uuid4().hex[:5]}"

        project, created = Project.objects.get_or_create(
            owner=user,
            title='CyberArmor',
            defaults={
                'slug': slug,
                'short_desc': (
                    'Real-time cybersecurity monitoring platform — detects SQL injection, '
                    'XSS, brute force, and path traversal attacks across multiple servers '
                    'with live WebSocket alerts and a React dashboard.'
                ),
                'content': content,
                'demo_url': '',
                'github_url': 'https://github.com/akshay13127/CyberArmur',
                'status': 'live',
                'featured': True,
                'architecture_nodes': arch_nodes,
                'architecture_edges': arch_edges,
            }
        )

        if created:
            # Attach tags
            project.tags.set([
                tags['Python'], tags['Django'], tags['React'], tags['TypeScript'],
                tags['WebSocket'], tags['Celery'], tags['Redis'], tags['MySQL'],
                tags['MongoDB'], tags['Elasticsearch'], tags['Docker'],
                tags['Nginx'], tags['Cybersecurity'], tags['Real-time'], tags['Tailwind CSS'],
            ])
            self.stdout.write(self.style.SUCCESS(
                '\n✅  CyberArmor project created successfully!\n'
                f'    Slug: {project.slug}\n'
                f'    Tags: 15 attached\n'
                f'    Architecture: {len(arch_nodes)} nodes, {len(arch_edges)} edges\n'
                f'    GitHub: {project.github_url}\n'
                '    Status: Live ⭐ Featured\n'
                '\n    → Log in to /admin and set "Featured = True" to show on homepage'
            ))
        else:
            self.stdout.write(self.style.WARNING(
                '\n⚠️  CyberArmor project already exists. '
                'Run with --replace to overwrite it.'
            ))
