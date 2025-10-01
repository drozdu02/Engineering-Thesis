FROM node:20-alpine AS frontend_builder
WORKDIR /app
COPY ./frontend/package.json ./frontend/yarn.lock ./
RUN yarn install --frozen-lockfile
COPY ./frontend/ .
RUN yarn build

FROM python:3.12-slim AS backend_builder
ENV PYTHONUNBUFFERED=1
WORKDIR /backend

RUN apt-get update && \
    apt-get install -y gcc libpq-dev libjpeg-dev zlib1g-dev build-essential && \
    rm -rf /var/lib/apt/lists/*

COPY ./backend/requirements.txt /tmp/requirements.txt
RUN python -m venv /py && \
    /py/bin/pip install --upgrade pip && \
    /py/bin/pip install -r /tmp/requirements.txt

COPY ./backend/ ./root

FROM python:3.12-slim
ENV PYTHONUNBUFFERED=1
WORKDIR /app

COPY --from=backend_builder /py /py
COPY --from=backend_builder /backend/root /app

COPY --from=frontend_builder /app/.next /app/frontend/.next
COPY --from=frontend_builder /app/node_modules /app/frontend/node_modules
COPY --from=frontend_builder /app/package.json /app/frontend/package.json

ENV PATH="/py/bin:$PATH"

RUN adduser --disabled-password --no-create-home django-user && \
    mkdir -p /vol/web/media /vol/web/static && \
    chown -R django-user:django-user /vol && \
    chmod -R 755 /vol
USER django-user

EXPOSE 8000
CMD ["python3", "manage.py", "runserver", "0.0.0.0:8000"]
