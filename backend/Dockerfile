	# Stage 1: Builder - install pinned Python dependencies into an isolated prefix
FROM python:3.12-alpine3.22 AS builder

WORKDIR /build

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

COPY requirements.txt .
RUN apk add --no-cache --virtual .build-deps \
      gcc=14.2.0-r6 \
      musl-dev=1.2.5-r13 \
      libffi-dev=3.8.2-r0 && \
    pip install --prefix=/install -r requirements.txt && \
    apk del .build-deps

# Stage 2: Runtime - minimal Alpine base running as non-root user
FROM python:3.12-alpine3.22 AS runtime

WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PATH="/install/bin:$PATH" \
    PYTHONPATH="/install/lib/python3.12/site-packages"

RUN apk upgrade --no-cache && \
    addgroup -g 10001 -S appgroup && \
    adduser -u 10001 -S appuser -G appgroup

COPY --from=builder --chown=appuser:appgroup /install /install
COPY --chown=appuser:appgroup main.py /app/main.py

USER 10001:10001

EXPOSE 8000

HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
  CMD ["python", "-c", "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/health', timeout=3).read()"]

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
