from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from django.conf import settings
from tracker.models import DailyProject

PROJECTS = [
    (1,'backend','URL Shortener','Hashing, Redis caching, REST design',['Python','FastAPI','Redis']),
    (2,'frontend','Design Token System','Atomic design, CSS variables, theming',['React','Storybook']),
    (3,'devops','Docker Compose App','Containerization, multi-service orchestration',['Docker','Nginx']),
    (4,'ai','Sentiment API','Model serving, REST inference endpoint',['Python','HuggingFace','FastAPI']),
    (5,'backend','Rate Limiter','Token bucket & sliding window algorithms',['Node.js','Redis','Express']),
    (6,'frontend','Infinite Scroll Feed','Intersection Observer, lazy load',['React','TanStack Query']),
    (7,'devops','GitHub Actions CI','CI/CD, automated testing, linting',['GitHub Actions','pytest']),
    (8,'backend','Event-Driven Notifier','Pub/Sub pattern, async messaging',['Python','Kafka','FastAPI']),
    (9,'ai','PDF Q&A Bot','RAG, embeddings, vector search',['Python','LangChain','FAISS']),
    (10,'frontend','Real-time Dashboard','WebSockets, streaming charts',['React','Socket.io','Recharts']),
    (11,'devops','K8s Autoscaler','HPA, resource limits, rolling deploys',['Kubernetes','Prometheus']),
    (12,'backend','JWT Auth Service','OAuth2, refresh tokens, middleware chain',['Python','FastAPI','JWT']),
    (13,'frontend','Drag-and-Drop Kanban','State machines, optimistic UI',['React','Zustand']),
    (14,'ai','Image Caption API','Vision-language models, multimodal',['Python','CLIP','Gradio']),
    (15,'backend','Distributed Cache','Cache invalidation, TTL, write-through',['Python','Redis Cluster']),
    (16,'devops','Terraform AWS Infra','IaC, declarative provisioning',['Terraform','AWS','S3']),
    (17,'frontend','3D Portfolio Card','CSS 3D transforms, perspective',['React','Framer Motion','Three.js']),
    (18,'backend','GraphQL API','Schema-first design, resolvers, DataLoader',['Python','Strawberry','SQLAlchemy']),
    (19,'ai','Code Review Bot','LLM prompting, structured output',['Python','Claude API','GitHub']),
    (20,'devops','Log Aggregation Stack','Centralized logging, ELK basics',['Docker','Elasticsearch','Kibana']),
    (21,'frontend','Accessible Form Builder','a11y, ARIA roles, keyboard nav',['React','React Hook Form','Zod']),
    (22,'backend','CQRS Order System','Command/Query separation, event sourcing',['Python','FastAPI','PostgreSQL']),
    (23,'ai','Resume Screener','Structured extraction, JSON schema, scoring',['Python','Claude API','FastAPI']),
    (24,'devops','Zero-Downtime Deploy','Blue/green deployment, health checks',['Docker','Nginx','AWS']),
    (25,'frontend','Micro-Frontend Shell','Module federation, lazy loading',['React','Webpack 5','TypeScript']),
    (26,'backend','WebSocket Chat Server','Connection pooling, rooms, presence',['Python','FastAPI','WebSockets']),
    (27,'ai','Anomaly Detector','Isolation Forest, streaming data',['Python','scikit-learn','Kafka']),
    (28,'devops','Full Observability Stack','Metrics + traces + logs',['Prometheus','Grafana','Jaeger']),
]


class Command(BaseCommand):
    help = 'Seed 28 daily tracker projects for the owner user'

    def handle(self, *args, **kwargs):
        owner_username = settings.OWNER_GITHUB_USERNAME
        if not owner_username:
            self.stderr.write('Set OWNER_GITHUB_USERNAME in your .env first.')
            return

        try:
            user = User.objects.get(username=owner_username)
        except User.DoesNotExist:
            self.stderr.write(
                f'User "{owner_username}" not found. Log in with GitHub first, then run this command.'
            )
            return

        created_count = 0
        for day, domain, title, concept, stack in PROJECTS:
            _, created = DailyProject.objects.get_or_create(
                owner=user, day_number=day,
                defaults=dict(domain=domain, title=title, concept=concept, stack=stack),
            )
            if created:
                created_count += 1

        self.stdout.write(self.style.SUCCESS(
            f'Done. Created {created_count} new tracker entries for "{owner_username}".'
        ))
