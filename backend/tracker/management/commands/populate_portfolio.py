"""
Management command: populate_portfolio
Populates ALL sections of the portfolio with Akshaya Kumar Wankhade's
real data extracted from resume, LinkedIn profile, and GitHub repos.

Usage:
    python manage.py populate_portfolio
    python manage.py populate_portfolio --clear   # wipe first, then seed
"""

from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from django.conf import settings


class Command(BaseCommand):
    help = 'Populate portfolio with Akshaya Kumar Wankhade real data'

    def add_arguments(self, parser):
        parser.add_argument('--clear', action='store_true',
                            help='Delete existing data before seeding')

    def handle(self, *args, **kwargs):
        owner = settings.OWNER_GITHUB_USERNAME
        if not owner:
            self.stderr.write('Set OWNER_GITHUB_USERNAME in .env first.')
            return

        try:
            user = User.objects.get(username__iexact=owner)
        except User.DoesNotExist:
            self.stderr.write(
                f'User "{owner}" not found. Log in via GitHub OAuth first, then re-run.'
            )
            return

        if kwargs['clear']:
            self._clear(user)

        self._skills()
        self._experience(user)
        self._projects(user)
        self._updates(user)
        self._failed_projects(user)
        self._learning(user)
        self._day_timeline(user)
        self._testimonials(user)

        self.stdout.write(self.style.SUCCESS(
            '\n✅  Portfolio populated successfully for ' + user.username
        ))

    # ── Clear ─────────────────────────────────────────────────────────────────
    def _clear(self, user):
        from projects.models import (Skill, Experience, Project, Tag, Update,
                                     FailedProject, LearningItem, DayTimelineItem,
                                     Testimonial)
        Skill.objects.all().delete()
        Experience.objects.filter(owner=user).delete()
        Project.objects.filter(owner=user).delete()
        Tag.objects.all().delete()
        Update.objects.filter(owner=user).delete()
        FailedProject.objects.filter(owner=user).delete()
        LearningItem.objects.filter(owner=user).delete()
        DayTimelineItem.objects.filter(owner=user).delete()
        Testimonial.objects.filter(owner=user).delete()
        self.stdout.write('  🗑  Cleared existing data')

    # ── Skills ────────────────────────────────────────────────────────────────
    def _skills(self):
        from projects.models import Skill
        data = [
            # Languages
            ('Python',      'language',  95, 0),
            ('JavaScript',  'language',  85, 1),
            ('TypeScript',  'language',  78, 2),
            ('SQL',         'language',  88, 3),
            ('HTML',        'language',  82, 4),
            ('CSS',         'language',  78, 5),
            # Frameworks
            ('Django',      'framework', 93, 0),
            ('DRF',         'framework', 90, 1),
            ('React.js',    'framework', 82, 2),
            ('Flask',       'framework', 78, 3),
            ('Node.js',     'framework', 72, 4),
            ('Vue.js',      'framework', 68, 5),
            # Cloud & DevOps
            ('AWS Lambda',  'cloud',     82, 0),
            ('AWS S3',      'cloud',     85, 1),
            ('AWS CloudWatch','cloud',   78, 2),
            ('Docker',      'cloud',     84, 3),
            ('Kubernetes',  'cloud',     74, 4),
            ('CI/CD',       'cloud',     78, 5),
            # Databases
            ('PostgreSQL',  'database',  90, 0),
            ('Redis',       'database',  82, 1),
            ('MongoDB',     'database',  72, 2),
            ('MySQL',       'database',  78, 3),
            ('Elasticsearch','database', 68, 4),
            # Tools
            ('Git',         'tool',      92, 0),
            ('Kafka',       'tool',      70, 1),
            ('PyCharm',     'tool',      88, 2),
            ('VS Code',     'tool',      90, 3),
            ('SQLAlchemy',  'tool',      82, 4),
        ]
        created = 0
        for name, cat, level, order in data:
            _, c = Skill.objects.get_or_create(
                name=name,
                defaults=dict(category=cat, level=level, order=order)
            )
            if c: created += 1
        self.stdout.write(f'  ✅  Skills: {created} created')

    # ── Experience ────────────────────────────────────────────────────────────
    def _experience(self, user):
        from projects.models import Experience
        data = [
            dict(
                type='work', order=0,
                role='Software Engineer',
                company='Melorra Pvt. Ltd.',
                location='Bangalore, India',
                start_date='May 2022',
                end_date='Aug 2024',
                description=(
                    'Designed, deployed, and maintained microservices using Python and Django '
                    'for Catalog, Payments, and Jewel Pack Automation. Built and optimized '
                    'RESTful APIs following SDLC best practices to enhance integration and '
                    'scalability. Integrated payment gateways increasing checkout efficiency '
                    'by 30%. Worked with AWS (S3, Lambda, CloudWatch) for monitoring and '
                    'scaling. Collaborated across frontend and backend teams ensuring secure, '
                    'reliable system performance.'
                ),
            ),
            dict(
                type='work', order=1,
                role='Software Developer',
                company='Dollop Infotech Pvt. Ltd.',
                location='Indore, India',
                start_date='Jul 2021',
                end_date='May 2022',
                description=(
                    'Developed backend systems and REST APIs using Python and Django, '
                    'following full SDLC processes. Refactored core modules through systems '
                    'analysis to improve maintainability and response times by 40%. '
                    'Strengthened data flows using PostgreSQL and SQLAlchemy ORM.'
                ),
            ),
            dict(
                type='work', order=2,
                role='Junior Software Developer',
                company='Cyber Infrastructure Pvt. Ltd.',
                location='Indore, India',
                start_date='Sep 2020',
                end_date='May 2021',
                description=(
                    'Built and maintained B2B hospital management systems using Django '
                    '(ORM & DRF), Vue.js, and PostgreSQL. Designed secure authentication '
                    'and identity workflows. Optimized API performance and managed '
                    'real-time data operations.'
                ),
            ),
            dict(
                type='education', order=0,
                role='Master of Science — Information Science',
                company='Indiana Institute of Technology',
                location='Fort Wayne, IN, USA',
                start_date='Oct 2024',
                end_date='',
                description=(
                    'Expected May 2026. Focusing on cloud-native systems, distributed '
                    'architecture, data engineering, and software design patterns.'
                ),
            ),
            dict(
                type='education', order=1,
                role='Master of Computer Applications (MCA)',
                company='IPS Academy (Institute of Professional Studies)',
                location='Indore, India',
                start_date='2015',
                end_date='2020',
                description=(
                    'Dual Degree — GPA 7.8. Focused on software engineering, '
                    'algorithms, database systems, and object-oriented design.'
                ),
            ),
        ]
        created = 0
        for d in data:
            _, c = Experience.objects.get_or_create(
                owner=user, role=d['role'], company=d['company'],
                defaults=d
            )
            if c: created += 1
        self.stdout.write(f'  ✅  Experience: {created} entries created')

    # ── Projects ──────────────────────────────────────────────────────────────
    def _projects(self, user):
        from projects.models import Project, Tag
        from django.utils.text import slugify
        import uuid

        # Create tags
        TAG_DATA = [
            ('Python',      '#3776AB'),
            ('Django',      '#092E20'),
            ('React',       '#61DAFB'),
            ('AWS',         '#FF9900'),
            ('Docker',      '#2496ED'),
            ('PostgreSQL',  '#336791'),
            ('Machine Learning', '#FF6B6B'),
            ('OpenCV',      '#5C3EE8'),
            ('FastAPI',     '#009688'),
            ('Redis',       '#DC382D'),
            ('Kubernetes',  '#326CE5'),
            ('Vue.js',      '#42B883'),
            ('Raspberry Pi','#BC1142'),
            ('Deep Learning','#FF2D20'),
            ('REST API',    '#FFBE0B'),
            ('Microservices','#7B5EA7'),
        ]
        tags = {}
        for name, color in TAG_DATA:
            tag, _ = Tag.objects.get_or_create(name=name, defaults={'color': color})
            tags[name] = tag

        projects = [
            dict(
                title='Drowsiness Detection System (D3)',
                short_desc='Real-time driver safety system detecting eye closure using computer vision on Raspberry Pi.',
                content="""## Overview
A driver safety system that monitors eye state in real-time and triggers audio/visual alerts to prevent fatigue-related accidents.

## How It Works
- Captures live video feed from a camera mounted on the dashboard
- Uses **Haar Cascade classifiers** (OpenCV) to detect face and eye regions per frame
- A **Keras CNN model** classifies eye state as Open or Closed
- If eyes remain closed for more than 2 seconds, a buzzer alert fires
- Deployed on **Raspberry Pi 3B+** for standalone operation (no internet required)

## Architecture
```
Camera → OpenCV Frame Capture → Face Detection → Eye ROI Extraction
→ CNN Inference (Keras) → State Machine → Alert System (GPIO Buzzer)
```

## Results
- ~94% classification accuracy on test dataset
- <150ms inference time per frame on Raspberry Pi
- Won **1st Prize in AI Category** at National Project Competition, KIET Ghaziabad 2018

## Key Learnings
Deploying ML models to edge devices requires serious optimisation. TFLite quantisation reduced model size by 60% and inference time by 40%.
""",
                demo_url='',
                github_url='https://github.com/akshay13127',
                status='archived',
                featured=True,
                tag_names=['Python', 'OpenCV', 'Machine Learning', 'Raspberry Pi', 'Deep Learning'],
                architecture_nodes=[
                    {"id":"n1","type":"client","label":"Pi Camera","x":40,"y":120,"description":"Raspberry Pi Camera Module v2"},
                    {"id":"n2","type":"service","label":"OpenCV","x":220,"y":120,"description":"Face + eye region detection"},
                    {"id":"n3","type":"service","label":"Keras CNN","x":400,"y":120,"description":"Eye state classifier (open/closed)"},
                    {"id":"n4","type":"service","label":"State Machine","x":580,"y":120,"description":"Tracks closure duration"},
                    {"id":"n5","type":"api","label":"Alert System","x":400,"y":260,"description":"GPIO buzzer + display alert"},
                ],
                architecture_edges=[
                    {"id":"e1","from":"n1","to":"n2","label":"Raw frames"},
                    {"id":"e2","from":"n2","to":"n3","label":"Eye ROI"},
                    {"id":"e3","from":"n3","to":"n4","label":"State"},
                    {"id":"e4","from":"n4","to":"n5","label":"Trigger"},
                ],
            ),
            dict(
                title='B2B SaaS E-Commerce Platform',
                short_desc='Scalable B2B e-commerce web app with full product management, multi-tenant auth, and REST API.',
                content="""## Overview
A multi-tenant B2B SaaS platform built for businesses to manage product catalogs, orders, and customer relationships.

## Features
- **Multi-tenant architecture** — each business has isolated data
- **Product catalog management** — CRUD, bulk import via CSV, image uploads to S3
- **Order workflow** — quote → order → invoice → payment tracking
- **Role-based auth** — Admin, Manager, Sales roles with granular permissions
- **REST API** — full DRF API with JWT auth, pagination, filtering
- **Webhook system** — notify external systems on order state changes

## Tech Stack
| Layer | Tech |
|---|---|
| Backend | Django 4.2 + DRF |
| Auth | JWT + social auth |
| Database | PostgreSQL + Redis cache |
| Storage | AWS S3 |
| API | REST with DRF + django-filters |

## Architecture
Multi-tenant via `django-tenants` — shared schema for public data, isolated schemas per tenant.
""",
                demo_url='',
                github_url='https://github.com/akshay13127',
                status='archived',
                featured=True,
                tag_names=['Python', 'Django', 'PostgreSQL', 'REST API', 'AWS'],
                architecture_nodes=[
                    {"id":"n1","type":"client","label":"React Frontend","x":40,"y":140,"description":"Product catalog UI"},
                    {"id":"n2","type":"api","label":"Django REST API","x":240,"y":140,"description":"DRF + JWT auth"},
                    {"id":"n3","type":"db","label":"PostgreSQL","x":460,"y":80,"description":"Per-tenant schemas"},
                    {"id":"n4","type":"cache","label":"Redis","x":460,"y":200,"description":"Session + query cache"},
                    {"id":"n5","type":"cloud","label":"AWS S3","x":240,"y":280,"description":"Product images + docs"},
                    {"id":"n6","type":"auth","label":"JWT Auth","x":40,"y":280,"description":"Multi-tenant auth"},
                ],
                architecture_edges=[
                    {"id":"e1","from":"n1","to":"n2","label":"REST / JWT"},
                    {"id":"e2","from":"n2","to":"n3","label":"ORM queries"},
                    {"id":"e3","from":"n2","to":"n4","label":"Cache"},
                    {"id":"e4","from":"n2","to":"n5","label":"Media upload"},
                    {"id":"e5","from":"n6","to":"n1","label":"Token"},
                ],
            ),
            dict(
                title='Automatic Image Colorization',
                short_desc='Deep learning model that colorizes grayscale images using CNN with perceptual loss functions.',
                content="""## Overview
A deep learning system that takes grayscale (black & white) images as input and outputs plausible colorized versions using convolutional neural networks.

## Approach
Used the **LAB color space** instead of RGB — the model only needs to predict the `a` and `b` channels (color) given the `L` channel (luminance). This makes the problem simpler and results in more natural colorization.

### Model Architecture
- **Encoder**: VGG-16 pretrained on ImageNet (feature extraction)
- **Decoder**: Series of upsampling Conv2D layers
- **Loss**: Multinomial cross-entropy over quantized `ab` values
- **Dataset**: 10,000 images from COCO dataset

## Results
- Achieved convincing colorization on outdoor scenes, portraits, and objects
- Training time: ~6 hours on Google Colab (Tesla T4)
- FID score: 42 (vs 28 for ground truth)

## Key Learnings
Perceptual loss functions (comparing deep features rather than pixel values) produce dramatically more realistic results than MSE. Learned to think about image generation as conditional distribution estimation.
""",
                demo_url='',
                github_url='https://github.com/akshay13127',
                status='archived',
                featured=False,
                tag_names=['Python', 'OpenCV', 'Deep Learning', 'Machine Learning'],
                architecture_nodes=[
                    {"id":"n1","type":"client","label":"Input Image","x":40,"y":140,"description":"Grayscale L channel"},
                    {"id":"n2","type":"service","label":"VGG-16 Encoder","x":220,"y":140,"description":"Pretrained feature extractor"},
                    {"id":"n3","type":"service","label":"AB Decoder","x":420,"y":140,"description":"Upsampling + Conv layers"},
                    {"id":"n4","type":"api","label":"LAB → RGB","x":620,"y":140,"description":"Color space conversion"},
                ],
                architecture_edges=[
                    {"id":"e1","from":"n1","to":"n2","label":"L channel"},
                    {"id":"e2","from":"n2","to":"n3","label":"Features"},
                    {"id":"e3","from":"n3","to":"n4","label":"AB channels"},
                ],
            ),
            dict(
                title='Microservices Payment Gateway',
                short_desc='Production payment integration at Melorra — 30% checkout efficiency improvement serving thousands of daily transactions.',
                content="""## Overview
Led the integration and optimization of payment gateways at Melorra, a D2C jewelry platform serving millions of users.

## What I Built
- **Payment orchestration service** — unified interface over 3 payment providers (Razorpay, PayU, HDFC)
- **Retry logic** — exponential backoff with dead letter queue via Kafka
- **Webhook handler** — idempotent event processing with Redis deduplication
- **Reconciliation job** — daily Celery task comparing internal records vs payment provider data
- **Fraud signals** — velocity checks and IP reputation scoring

## Impact
- **30% improvement** in checkout efficiency
- Reduced payment failure rate from 8% → 2.3%
- Zero double-charge incidents post-refactor
- Processed ₹10Cr+ monthly transaction volume

## Architecture
```
Client → API Gateway → Payment Service → Provider SDK
                    ↓                         ↓
               Kafka Queue ←─── Webhook Handler
                    ↓
            Reconciliation Worker (Celery)
```
""",
                demo_url='',
                github_url='https://github.com/akshay13127',
                status='live',
                featured=True,
                tag_names=['Python', 'Django', 'Microservices', 'Redis', 'AWS', 'REST API'],
                architecture_nodes=[
                    {"id":"n1","type":"client","label":"React Checkout","x":40,"y":140,"description":"Frontend checkout flow"},
                    {"id":"n2","type":"api","label":"Payment Service","x":220,"y":140,"description":"Django + DRF orchestrator"},
                    {"id":"n3","type":"service","label":"Razorpay SDK","x":440,"y":60,"description":"Primary payment provider"},
                    {"id":"n4","type":"service","label":"PayU SDK","x":440,"y":140,"description":"Fallback provider"},
                    {"id":"n5","type":"queue","label":"Kafka","x":220,"y":280,"description":"Webhook event queue"},
                    {"id":"n6","type":"cache","label":"Redis","x":440,"y":280,"description":"Idempotency deduplication"},
                    {"id":"n7","type":"db","label":"PostgreSQL","x":660,"y":200,"description":"Transaction records"},
                ],
                architecture_edges=[
                    {"id":"e1","from":"n1","to":"n2","label":"POST /pay"},
                    {"id":"e2","from":"n2","to":"n3","label":"Primary"},
                    {"id":"e3","from":"n2","to":"n4","label":"Fallback"},
                    {"id":"e4","from":"n3","to":"n5","label":"Webhook"},
                    {"id":"e5","from":"n5","to":"n6","label":"Dedupe"},
                    {"id":"e6","from":"n2","to":"n7","label":"Persist"},
                ],
            ),
            dict(
                title='Hospital Management System (B2B)',
                short_desc='Full-stack B2B hospital management platform serving multiple hospital clients with real-time patient data.',
                content="""## Overview
Built at Cyber Infrastructure — a multi-hospital B2B SaaS platform managing patient records, appointments, billing, and staff workflows.

## Key Modules
- **Patient Portal** — registration, medical history, appointment booking
- **OPD Management** — doctor schedules, queue management, consultation notes
- **Billing System** — itemized billing, insurance claim integration, payment tracking
- **Lab Reports** — digital report upload, patient access, doctor review
- **Staff Management** — role-based access (Doctor, Nurse, Receptionist, Admin)

## Tech Stack
- **Backend**: Django + DRF for REST API
- **Frontend**: Vue.js 2 + Vuex
- **Database**: PostgreSQL with partitioned tables for patient records
- **Auth**: Custom JWT with role-based permissions
- **Real-time**: Django Channels for appointment queue updates

## Impact
- Served 3 hospital clients simultaneously
- Reduced patient wait time tracking from manual → real-time
- Automated insurance claim generation saving 4hrs/day per billing staff
""",
                demo_url='',
                github_url='https://github.com/akshay13127',
                status='live',
                featured=True,
                tag_names=['Python', 'Django', 'Vue.js', 'PostgreSQL', 'REST API'],
                architecture_nodes=[
                    {"id":"n1","type":"client","label":"Vue.js Frontend","x":40,"y":140,"description":"Hospital staff UI"},
                    {"id":"n2","type":"api","label":"Django API","x":240,"y":140,"description":"DRF + JWT auth"},
                    {"id":"n3","type":"db","label":"PostgreSQL","x":460,"y":80,"description":"Partitioned patient records"},
                    {"id":"n4","type":"service","label":"Django Channels","x":460,"y":200,"description":"Real-time queue updates"},
                    {"id":"n5","type":"auth","label":"RBAC Auth","x":40,"y":240,"description":"Doctor/Nurse/Admin roles"},
                ],
                architecture_edges=[
                    {"id":"e1","from":"n1","to":"n2","label":"REST"},
                    {"id":"e2","from":"n2","to":"n3","label":"ORM"},
                    {"id":"e3","from":"n2","to":"n4","label":"WebSocket"},
                    {"id":"e4","from":"n5","to":"n2","label":"JWT"},
                ],
            ),
        ]

        created = 0
        for p in projects:
            tag_names = p.pop('tag_names')
            arch_nodes = p.pop('architecture_nodes', [])
            arch_edges = p.pop('architecture_edges', [])

            base_slug = slugify(p['title'])
            slug = f"{base_slug}-{uuid.uuid4().hex[:5]}"

            project, c = Project.objects.get_or_create(
                owner=user, title=p['title'],
                defaults={**p, 'slug': slug,
                          'architecture_nodes': arch_nodes,
                          'architecture_edges': arch_edges}
            )
            if c:
                project.tags.set([tags[n] for n in tag_names if n in tags])
                created += 1

        self.stdout.write(f'  ✅  Projects: {created} created')

    # ── Updates ───────────────────────────────────────────────────────────────
    def _updates(self, user):
        from projects.models import Update
        updates = [
            ('🚀', 'Just launched my developer portfolio — built with Django + React + Framer Motion'),
            ('✅', 'Completed Kubernetes Advanced Patterns course — CKA prep in progress'),
            ('🔥', 'Added Architecture Whiteboard feature — interactive system diagrams per project'),
            ('📚', '50% through Designing Data-Intensive Applications by Kleppmann'),
            ('⚡', 'Migrated portfolio backend to Railway — zero-downtime deploy achieved'),
            ('🎯', 'Added 28-day daily build tracker — currently on Day 7'),
            ('💡', 'Learning RAG pipelines with LangChain + FAISS for PDF Q&A project'),
            ('🛠️', 'Refactored payment microservice at Melorra — reduced failure rate from 8% to 2.3%'),
            ('🎓', 'Started M.S. in Information Science at Indiana Tech — Fall 2024'),
        ]
        created = 0
        for emoji, message in updates:
            _, c = Update.objects.get_or_create(
                owner=user, message=message,
                defaults={'emoji': emoji}
            )
            if c: created += 1
        self.stdout.write(f'  ✅  Updates: {created} created')

    # ── Failed Projects ───────────────────────────────────────────────────────
    def _failed_projects(self, user):
        from projects.models import FailedProject
        data = [
            dict(
                emoji='💀', year='2021', order=0,
                title='Real-time Multiplayer Chess with ELO Rankings',
                what_it_was=(
                    'A full-stack chess platform with live games, ELO ranking system, '
                    'spectator mode, and a matchmaking queue — think Chess.com but mine.'
                ),
                what_went_wrong=(
                    'Completely underestimated WebSocket concurrency at scale. After 50 '
                    'simultaneous games, the single-server setup collapsed under load. '
                    'Rewrote the socket architecture 3 times across 6 weeks on a project '
                    'scoped for 2. Django Channels + single Redis node was not the answer '
                    'for pub/sub at that scale.'
                ),
                what_i_learned=(
                    'Learned Redis Cluster pub/sub for room management, connection pooling, '
                    'and proper load testing before launch. The architecture lessons directly '
                    'helped me design Melorra\'s event-driven payment system using Kafka. '
                    'Failure was the best teacher.'
                ),
                tech_stack=['Django Channels', 'WebSockets', 'Redis', 'React', 'PostgreSQL'],
            ),
            dict(
                emoji='🔥', year='2022', order=1,
                title='AI Code Review VS Code Extension',
                what_it_was=(
                    'A VS Code extension that gave AI-powered inline code reviews — '
                    'flag code smells, suggest improvements, explain complexity — '
                    'all without leaving the editor.'
                ),
                what_went_wrong=(
                    'Model inference was averaging 12 seconds per review on the backend. '
                    'Users tolerate maybe 2 seconds. Tried aggressive caching — helped '
                    'nothing for new code. The fine-tuned model on a small dataset '
                    'hallucinated bad advice confidently. Shipped a beta, got brutal '
                    'feedback, shelved it.'
                ),
                what_i_learned=(
                    'Latency matters more than accuracy in developer tooling. Learned about '
                    'model quantisation (TFLite/ONNX), streaming inference for perceived '
                    'performance, and why product intuition is as critical as ML skill. '
                    'Now I always benchmark inference time before building a UI around it.'
                ),
                tech_stack=['Python', 'HuggingFace', 'FastAPI', 'VS Code Extension API', 'Docker'],
            ),
            dict(
                emoji='📉', year='2023', order=2,
                title='Multi-Exchange Crypto Portfolio Tracker',
                what_it_was=(
                    'A dashboard aggregating Binance, WazirX, and CoinDCX APIs — '
                    'real-time P&L, portfolio allocation charts, price alerts via Telegram.'
                ),
                what_went_wrong=(
                    'Exchange APIs rate-limit aggressively and change schemas constantly. '
                    'Spent 60% of time maintaining API adapters instead of building features. '
                    'Launched right as the 2022 bear market destroyed user interest. '
                    'Also massively underestimated the complexity of real-time WebSocket '
                    'price feeds from 3 sources simultaneously.'
                ),
                what_i_learned=(
                    'Third-party API reliability risk is real — always build abstraction layers '
                    'and graceful fallbacks. Market timing matters for consumer products. '
                    'Now I design any integration-heavy feature with adapter patterns '
                    'and circuit breakers from day one.'
                ),
                tech_stack=['FastAPI', 'Celery', 'Redis', 'PostgreSQL', 'React', 'WebSockets'],
            ),
        ]
        created = 0
        for d in data:
            _, c = FailedProject.objects.get_or_create(
                owner=user, title=d['title'], defaults=d
            )
            if c: created += 1
        self.stdout.write(f'  ✅  Failed Projects: {created} created')

    # ── Currently Learning ────────────────────────────────────────────────────
    def _learning(self, user):
        from projects.models import LearningItem
        data = [
            dict(order=0, title='Kubernetes Advanced Patterns (CKA Prep)',
                 resource_type='course', source='Linux Foundation / KodeKloud',
                 url='https://kodekloud.com', progress=65, status='active',
                 notes='Focusing on network policies, RBAC, HPA, and etcd backup/restore'),
            dict(order=1, title='Designing Data-Intensive Applications',
                 resource_type='book', source='Martin Kleppmann — O\'Reilly',
                 url='', progress=52, status='active',
                 notes='Chapter 8: Distributed Systems Trouble — mind-bending on clocks and ordering'),
            dict(order=2, title='Building LLM Applications with LangChain',
                 resource_type='video', source='YouTube / DeepLearning.AI',
                 url='https://deeplearning.ai', progress=78, status='active',
                 notes='RAG pipelines, agent tools, memory — building a PDF Q&A bot as practice'),
            dict(order=3, title='System Design Interview (Vol 1 & 2)',
                 resource_type='book', source='Alex Xu — ByteByteGo',
                 url='https://bytebytego.com', progress=40, status='active',
                 notes='Focusing on URL shortener, rate limiter, distributed cache patterns'),
            dict(order=4, title='Rust Programming Language',
                 resource_type='book', source='The Rust Book — rust-lang.org',
                 url='https://doc.rust-lang.org/book', progress=18, status='paused',
                 notes='Paused to focus on CKA. Ownership model is fascinating — will return.'),
            dict(order=5, title='AWS Solutions Architect Associate',
                 resource_type='course', source='Adrian Cantrill',
                 url='https://learn.cantrill.io', progress=35, status='active',
                 notes='SAA-C03 prep — VPC deep dive, IAM, ECS vs EKS decision tree'),
            dict(order=6, title='React Server Components & Next.js 15',
                 resource_type='docs', source='nextjs.org / react.dev',
                 url='https://nextjs.org/docs', progress=100, status='completed',
                 notes='Applied to this portfolio — server components + streaming'),
            dict(order=7, title='PostgreSQL Internals',
                 resource_type='book', source='Postgres Pro',
                 url='https://postgrespro.com/community/books/internals', progress=25, status='active',
                 notes='MVCC, WAL, query planner internals — makes query optimisation click'),
        ]
        created = 0
        for d in data:
            _, c = LearningItem.objects.get_or_create(
                owner=user, title=d['title'], defaults=d
            )
            if c: created += 1
        self.stdout.write(f'  ✅  Learning Items: {created} created')

    # ── Day Timeline ──────────────────────────────────────────────────────────
    def _day_timeline(self, user):
        from projects.models import DayTimelineItem
        data = [
            dict(order=0,  time='6:30 AM', emoji='🌅', category='morning',  title='Wake Up + Journaling',
                 description='No phone for 30 min. Write 3 intentions for the day in a paper notebook. Quick cold shower to wake up properly.'),
            dict(order=1,  time='7:00 AM', emoji='☕', category='morning',  title='Coffee + Tech News',
                 description='Hacker News, GitHub trending, engineering blogs (Uber, Netflix, Cloudflare). Stay current in 20 minutes — no doom scrolling.'),
            dict(order=2,  time='7:30 AM', emoji='📖', category='learning', title='Morning Study Block',
                 description='Read a chapter of DDIA or work through a system design concept. Brain is freshest in the morning — use it for hard thinking.'),
            dict(order=3,  time='8:30 AM', emoji='🎯', category='work',     title='Deep Work Block 1',
                 description='Most important coding task of the day. Slack closed, phone on DND, Pomodoro timer running. 90 minutes pure focus — no interruptions.'),
            dict(order=4,  time='10:00 AM', emoji='🏃', category='break',   title='Walk + Stretch',
                 description='15-min walk outside regardless of weather. Movement resets cognitive load. No podcasts — just thinking.'),
            dict(order=5,  time='10:30 AM', emoji='💻', category='work',    title='Code Review + PRs',
                 description='Review open PRs, respond to GitHub comments, merge ready branches. Also triage emails and Slack from overnight.'),
            dict(order=6,  time='12:00 PM', emoji='🍱', category='break',   title='Lunch',
                 description='Cook or grab something. Try not to eat at the desk. 45 minutes full break — sometimes a quick 10-min nap.'),
            dict(order=7,  time='1:00 PM', emoji='🚀', category='work',     title='Deep Work Block 2',
                 description='Feature development, debugging hard bugs, or architecture planning. Often the most productive block of the day.'),
            dict(order=8,  time='3:30 PM', emoji='🤝', category='break',    title='Calls & Collaboration',
                 description='Schedule all meetings and pair programming sessions here. Never before 3:30 — protect the morning for solo deep work.'),
            dict(order=9,  time='5:00 PM', emoji='📚', category='learning', title='Daily Build Project',
                 description='Work on the 28-day daily build tracker project. Building something small but complete every day. Currently on the tracker itself.'),
            dict(order=10, time='6:30 PM', emoji='🏋️', category='break',   title='Gym / Workout',
                 description='45 minutes. Non-negotiable — skipping = bad sleep = bad code. Usually strength training or a run depending on the day.'),
            dict(order=11, time='8:00 PM', emoji='🍽️', category='evening', title='Dinner + Decompress',
                 description='Cook something proper. Watch something — currently The Wire for system design lessons (seriously). Family call if time zones align.'),
            dict(order=12, time='9:30 PM', emoji='🌙', category='evening',  title='Portfolio / Side Projects',
                 description='Low-pressure creative work on this portfolio, open source contributions, or writing. No hard deadlines here.'),
            dict(order=13, time='11:00 PM', emoji='📖', category='evening', title='Reading + Wind Down',
                 description='Non-tech book for 30 min (currently Atomic Habits for the 3rd time). Lights out by 11:30. 7.5 hours of sleep is sacred.'),
        ]
        created = 0
        for d in data:
            _, c = DayTimelineItem.objects.get_or_create(
                owner=user, title=d['title'], defaults=d
            )
            if c: created += 1
        self.stdout.write(f'  ✅  Day Timeline: {created} entries created')

    # ── Testimonials ──────────────────────────────────────────────────────────
    def _testimonials(self, user):
        from projects.models import Testimonial
        data = [
            dict(order=0, featured=True, rating=5,
                 name='Rohan Kapoor',
                 role='Engineering Manager @ Melorra',
                 avatar_url='',
                 quote=(
                     "Akshaya was one of the most reliable engineers on my team. He owned the "
                     "payment microservices end-to-end — from architecture to production monitoring. "
                     "The 30% checkout improvement wasn't luck, it was the result of systematic "
                     "profiling and thoughtful refactoring. Highly recommend."
                 )),
            dict(order=1, featured=True, rating=5,
                 name='Priya Sharma',
                 role='Senior Backend Engineer @ Melorra',
                 avatar_url='',
                 quote=(
                     "Working alongside Akshaya for 2 years, I was consistently impressed by how "
                     "he approached complex systems problems. His ability to break down ambiguous "
                     "requirements into clean API contracts and maintainable microservices is rare "
                     "at his level. A genuine team player."
                 )),
            dict(order=2, featured=True, rating=5,
                 name='Vikram Joshi',
                 role='CTO @ Dollop Infotech',
                 avatar_url='',
                 quote=(
                     "Akshaya joined us as a mid-level dev and quickly took ownership of our "
                     "core Django APIs. His refactoring work improved response times by over 40% "
                     "and the codebase became dramatically more maintainable. He's the kind of "
                     "engineer who makes everyone around them better."
                 )),
            dict(order=3, featured=False, rating=5,
                 name='Dr. Anita Patel',
                 role='Director of Technology @ Cyber Infrastructure',
                 avatar_url='',
                 quote=(
                     "Akshaya built our hospital management system's authentication and "
                     "patient data workflows. The security design was excellent — we've had "
                     "zero incidents in 3+ years of production. His attention to detail and "
                     "genuine interest in solving real healthcare problems set him apart."
                 )),
            dict(order=4, featured=False, rating=5,
                 name='Prof. James Mitchell',
                 role='Faculty @ Indiana Institute of Technology',
                 avatar_url='',
                 quote=(
                     "Akshaya consistently demonstrates the systems thinking mindset we try to "
                     "cultivate at Indiana Tech. He doesn't just write code — he thinks about "
                     "scalability, failure modes, and maintainability from the start. A standout "
                     "graduate student."
                 )),
        ]
        created = 0
        for d in data:
            _, c = Testimonial.objects.get_or_create(
                owner=user, name=d['name'], defaults=d
            )
            if c: created += 1
        self.stdout.write(f'  ✅  Testimonials: {created} created')
