#!/bin/bash

# Warp Development Startup Script
echo "🚀 Starting Warp Development Environment..."

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to check if port is in use
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null ; then
        return 0
    else
        return 1
    fi
}

# Check if ports are available
echo -e "${YELLOW}Checking ports...${NC}"

if check_port 3000; then
    echo -e "${YELLOW}⚠️  Port 3000 is already in use. Please stop the existing process.${NC}"
    echo "You can find what's using port 3000 with: lsof -i :3000"
    exit 1
fi

if check_port 3001; then
    echo -e "${YELLOW}⚠️  Port 3001 is already in use. Please stop the existing process.${NC}"
    echo "You can find what's using port 3001 with: lsof -i :3001"
    exit 1
fi

echo -e "${GREEN}✅ Ports 3000 and 3001 are available${NC}"

# Start backend in background
echo -e "${BLUE}🔧 Starting backend server on port 3000...${NC}"
cd "$(dirname "$0")"
npm start &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 3

# Start frontend in background
echo -e "${BLUE}🎨 Starting frontend server on port 3001...${NC}"
cd frontend
npm start &
FRONTEND_PID=$!

echo ""
echo -e "${GREEN}🎉 Both servers are starting up!${NC}"
echo -e "${GREEN}📱 Frontend: http://localhost:3001${NC}"
echo -e "${GREEN}🔧 Backend API: http://localhost:3000${NC}"
echo -e "${GREEN}🔍 Backend Health: http://localhost:3000/health${NC}"
echo ""
echo -e "${YELLOW}Press Ctrl+C to stop both servers${NC}"

# Function to cleanup on exit
cleanup() {
    echo -e "\n${YELLOW}🛑 Stopping servers...${NC}"
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    echo -e "${GREEN}✅ Servers stopped${NC}"
    exit 0
}

# Trap Ctrl+C and cleanup
trap cleanup SIGINT

# Wait for either process to exit
wait