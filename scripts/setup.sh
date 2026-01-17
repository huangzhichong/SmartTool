#!/bin/bash

echo "Setting up Next.js Fullstack Project..."

# 创建必要的目录
mkdir -p docker/postgres

# 检查是否已安装Docker
if ! command -v docker &> /dev/null; then
    echo "Docker is not installed. Please install Docker first."
    exit 1
fi

# 检查是否已安装Docker Compose
if ! command -v docker-compose &> /dev/null; then
    echo "Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# 复制环境变量文件
if [ ! -f .env ]; then
    cp .env.example .env
    echo "Created .env file from example."
    echo "Please update .env with your actual configuration."
fi

# 创建PostgreSQL初始化脚本
cat > docker/postgres/init.sql << EOF
-- 创建扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
EOF

echo "Setup complete!"
echo ""
echo "To start the development environment:"
echo "  npm run docker:dev"
echo ""
echo "To start the production environment:"
echo "  npm run docker:prod"
echo ""
echo "To stop all containers:"
echo "  npm run docker:stop"
