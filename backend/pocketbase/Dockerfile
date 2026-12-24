FROM alpine:3.21

ARG PB_VERSION=0.40.6
ARG TARGETARCH=amd64

RUN apk add --no-cache \
    ca-certificates \
    tzdata \
    unzip \
    wget

ENV TZ=America/Mexico_City

# Usuario sin privilegios (VUL-04: principio de mínimo privilegio)
RUN addgroup -g 1000 pocketbase \
    && adduser -D -u 1000 -G pocketbase pocketbase \
    && mkdir -p /pb/pb_data /pb/pb_migrations /pb/pb_hooks

RUN wget -qO /tmp/pb.zip "https://github.com/pocketbase/pocketbase/releases/download/v${PB_VERSION}/pocketbase_${PB_VERSION}_linux_${TARGETARCH}.zip" \
    && unzip /tmp/pb.zip -d /pb/ \
    && rm -f /tmp/pb.zip \
    && chmod +x /pb/pocketbase \
    && chown -R pocketbase:pocketbase /pb

WORKDIR /pb
USER pocketbase

EXPOSE 8090

CMD ["/pb/pocketbase", "serve", "--http=0.0.0.0:8090", "--origins=https://mexicanitos.mx", "--dir=/pb/pb_data", "--migrationsDir=/pb/pb_migrations", "--hooksDir=/pb/pb_hooks"]
