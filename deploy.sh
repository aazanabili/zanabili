#!/bin/bash
# ============================================
# deploy.sh - Zanabili Portfolio
# Handles first deploy AND updates
# ============================================
#
# Usage:
#   chmod +x deploy.sh      # make executable (first time only)
#   ./deploy.sh              # deploy / update
#   ./deploy.sh --rebuild    # force full rebuild (no cache)
#   ./deploy.sh --down       # stop everything
#   ./deploy.sh --logs       # show live logs
#   ./deploy.sh --status     # show container status
#   ./deploy.sh --backup     # backup database
#   ./deploy.sh --restore backup.gz  # restore database
#
# ============================================

set -e

# ---- Colors ----
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# ---- Helpers ----
info()    { echo -e "${CYAN}[INFO]${NC} $1"; }
success() { echo -e "${GREEN}[OK]${NC} $1"; }
warn()    { echo -e "${YELLOW}[WARN]${NC} $1"; }
error()   { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

# ---- Go to script directory ----
cd "$(dirname "$0")"
PROJECT_DIR=$(pwd)
info "Working directory: $PROJECT_DIR"

# ============================================
# Commands
# ============================================

# -- Stop everything --
if [ "$1" == "--down" ]; then
    info "Stopping all containers..."
    docker compose down
    success "All containers stopped."
    exit 0
fi

# -- Show logs --
if [ "$1" == "--logs" ]; then
    docker compose logs -f
    exit 0
fi

# -- Show status --
if [ "$1" == "--status" ]; then
    docker compose ps
    echo ""
    info "App logs (last 20 lines):"
    docker compose logs --tail 20 app
    exit 0
fi

# -- Backup database and files --
if [ "$1" == "--backup" ]; then
    BACKUP_TIME=$(date +%Y%m%d_%H%M%S)
    DB_DUMP="mongodb_dump_${BACKUP_TIME}.gz"
    FINAL_BACKUP="portfolio_backup_${BACKUP_TIME}.tar.gz"
    
    info "Starting full backup process..."

    # Read mongo credentials from .env
    MONGO_USER=$(grep -E '^MONGO_USERNAME=' .env | cut -d '=' -f2)
    MONGO_PASS=$(grep -E '^MONGO_PASSWORD=' .env | cut -d '=' -f2)

    # 1. Dump Database
    info "1/3 Backing up database..."
    docker exec portfolio-mongodb mongodump \
        --archive --gzip \
        -u "$MONGO_USER" -p "$MONGO_PASS" \
        --authenticationDatabase admin \
        > "$DB_DUMP"

    # 2. Create archive
    info "2/3 Bundling files into $FINAL_BACKUP..."
    tar -czf "$FINAL_BACKUP" \
        "$DB_DUMP" \
        uploads/ \
        .env \
        docker-compose.yml \
        deploy.sh 2>/dev/null || true

    # 3. Cleanup DB dump
    info "3/3 Cleaning up temporary files..."
    rm -f "$DB_DUMP"

    success "Full backup completed: $FINAL_BACKUP ($(du -h "$FINAL_BACKUP" | cut -f1))"
    exit 0
fi

# -- Restore database --
if [ "$1" == "--restore" ]; then
    [ -z "$2" ] && error "Usage: ./deploy.sh --restore <backup_file.gz>"
    [ ! -f "$2" ] && error "File not found: $2"

    warn "This will overwrite the current database!"
    read -p "Are you sure? (y/N): " confirm
    [ "$confirm" != "y" ] && [ "$confirm" != "Y" ] && { info "Cancelled."; exit 0; }

    info "Restoring database from $2..."

    MONGO_USER=$(grep -E '^MONGO_USERNAME=' .env | cut -d '=' -f2)
    MONGO_PASS=$(grep -E '^MONGO_PASSWORD=' .env | cut -d '=' -f2)

    docker exec -i portfolio-mongodb mongorestore \
        --archive --gzip --drop \
        -u "$MONGO_USER" -p "$MONGO_PASS" \
        --authenticationDatabase admin \
        < "$2"

    success "Database restored from $2"
    exit 0
fi

# ============================================
# Deploy / Update
# ============================================

echo ""
echo -e "${CYAN}========================================${NC}"
echo -e "${CYAN}  Zanabili Portfolio - Deploy${NC}"
echo -e "${CYAN}========================================${NC}"
echo ""

# ---- Step 1: Check Docker ----
if ! command -v docker &> /dev/null; then
    error "Docker is not installed. Install it first: https://docs.docker.com/get-docker/"
fi

if ! docker compose version &> /dev/null; then
    error "Docker Compose is not available. Install it first."
fi

success "Docker is ready."

# ---- Step 2: Check .env ----
if [ ! -f .env ]; then
    warn ".env file not found. Creating from template..."
    cp .env.example .env
    echo ""
    echo -e "${YELLOW}============================================${NC}"
    echo -e "${YELLOW}  IMPORTANT: Edit .env before continuing!${NC}"
    echo -e "${YELLOW}============================================${NC}"
    echo ""
    echo "  Open .env and set your values:"
    echo "    MONGO_PASSWORD   - Strong database password"
    echo "    ADMIN_SECRET     - Random 32+ char JWT secret"
    echo "    ADMIN_PASSWORD   - Your admin login password"
    echo "    ADMIN_EMAIL      - Your email"
    echo "    NEXT_PUBLIC_BASE_URL - Your domain (e.g. https://yourdomain.com)"
    echo ""
    echo "  Then run this script again:"
    echo "    ./deploy.sh"
    echo ""
    exit 0
fi

success ".env file found."

# ---- Step 3: Check for default/unsafe values ----
MONGO_PASS=$(grep -E '^MONGO_PASSWORD=' .env | cut -d '=' -f2)
ADMIN_SECRET=$(grep -E '^ADMIN_SECRET=' .env | cut -d '=' -f2)
ADMIN_PASSWORD=$(grep -E '^ADMIN_PASSWORD=' .env | cut -d '=' -f2)

if [ -z "$MONGO_PASS" ] || [ "$MONGO_PASS" == "changeme_strong_password_here" ] || [ "$MONGO_PASS" == "changeme" ]; then
    error "MONGO_PASSWORD is empty or still the default value. Edit .env first!"
fi

if [ -z "$ADMIN_SECRET" ] || [ "$ADMIN_SECRET" == "replace_with_random_string_at_least_32_chars" ] || [ "$ADMIN_SECRET" == "change_this_jwt_secret" ]; then
    error "ADMIN_SECRET is empty or still the default value. Edit .env first!"
fi

if [ ${#ADMIN_SECRET} -lt 32 ]; then
    error "ADMIN_SECRET must be at least 32 characters. Generate one: openssl rand -base64 48"
fi

if [ -z "$ADMIN_PASSWORD" ] || [ "$ADMIN_PASSWORD" == "changeme" ] || [ "$ADMIN_PASSWORD" == "change_this_password" ]; then
    error "ADMIN_PASSWORD is empty or still the default value. Edit .env first!"
fi

success "Environment variables look good."

# ---- Step 4: Create uploads directory ----
mkdir -p uploads
success "Uploads directory ready."

# ---- Step 5: Pull latest code (if git repo) ----
if [ -d .git ]; then
    info "Git repository detected."
    CURRENT_BRANCH=$(git branch --show-current)
    info "Current branch: $CURRENT_BRANCH"

    # Check for uncommitted changes
    if ! git diff --quiet 2>/dev/null || ! git diff --cached --quiet 2>/dev/null; then
        warn "Uncommitted changes detected. Skipping git pull."
    else
        info "Pulling latest changes..."
        git pull origin "$CURRENT_BRANCH" 2>/dev/null && success "Code updated." || warn "Git pull failed. Continuing with current code."
    fi
fi

# ---- Step 6: Build and deploy ----
if [ "$1" == "--rebuild" ]; then
    info "Force rebuilding (no cache)..."
    docker compose build --no-cache app
else
    info "Building application..."
    docker compose build app
fi

info "Starting services..."
docker compose up -d

# ---- Step 7: Wait for health ----
info "Waiting for services to be ready..."
TRIES=0
MAX_TRIES=30

while [ $TRIES -lt $MAX_TRIES ]; do
    if docker compose ps | grep -q "healthy"; then
        break
    fi
    TRIES=$((TRIES + 1))
    sleep 2
done

# ---- Step 8: Verify ----
echo ""
echo -e "${CYAN}--- Container Status ---${NC}"
docker compose ps
echo ""

# Check if app is responding
BASE_URL=$(grep -E '^NEXT_PUBLIC_BASE_URL=' .env | cut -d '=' -f2)
APP_URL="${BASE_URL:-http://localhost}"

if curl -s -o /dev/null -w "%{http_code}" "$APP_URL" 2>/dev/null | grep -q "200\|301\|302"; then
    success "App is responding at $APP_URL"
else
    warn "App may still be starting. Check logs: ./deploy.sh --logs"
fi

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  Deployment complete!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo "  Website:  $APP_URL"
echo "  Admin:    $APP_URL/admin"
echo ""
echo "  Commands:"
echo "    ./deploy.sh --status   Check status"
echo "    ./deploy.sh --logs     View live logs"
echo "    ./deploy.sh --rebuild  Full rebuild (no cache)"
echo "    ./deploy.sh --down     Stop everything"
echo "    ./deploy.sh --backup   Backup database"
echo ""
